#!/usr/bin/env python3
"""Stage and verify a half-size Pages MP4 from an archived web delivery."""
import argparse
from fractions import Fraction
from hashlib import sha256
import json
from pathlib import Path
import subprocess
import tempfile


def require(ok, message):
    if not ok:
        raise ValueError(message)


def probe(path, *args):
    return json.loads(subprocess.check_output([
        'ffprobe', '-v', 'error', '-of', 'json', *args, path]))


def light(path):
    frame = probe(path, '-select_streams', 'v', '-read_intervals', '%+#1',
                  '-show_frames')['frames'][0]
    return {side['side_data_type']: side for side in frame['side_data_list']
            if side['side_data_type'] in ('Mastering display metadata', 'Content light level metadata')}


def hdr_parameters(path):
    metadata = light(path)
    display = metadata['Mastering display metadata']
    levels = metadata['Content light level metadata']

    def units(key, scale):
        return int(Fraction(display[key]) * scale)

    master = ''.join(f"{key[0].upper() if key != 'white_point' else 'WP'}"
                     f"({units(key+'_x', 50000)},{units(key+'_y', 50000)})"
                     for key in ('green', 'blue', 'red', 'white_point'))
    master += f"L({units('max_luminance', 10000)},{units('min_luminance', 10000)})"
    # A seek just before an open GOP can drop the leading pictures in Chrome.
    # Use closed GOPs so the local copy can resume on the requested frame.
    return (f"log-level=error:open-gop=0:hdr10=1:hdr10-opt=1:master-display={master}:"
            f"max-cll={levels['max_content']},{levels['max_average']}")


def timeline(path, stream):
    entries = 'packet=pts,duration'
    if stream == 'a':
        # AAC tail padding can be expressed in the packet length or edit list.
        entries = 'packet=pts,data_hash,side_data_list'
    packets = probe(path, '-select_streams', stream, '-show_packets',
                    '-show_data_hash', 'sha256', '-show_entries', entries)['packets']
    return sorted(packets, key=lambda packet: packet['pts'])


def inspect(path):
    data = probe(path, '-show_streams', '-show_chapters')
    videos = [s for s in data['streams'] if s['codec_type'] == 'video']
    audio = [s for s in data['streams'] if s['codec_type'] == 'audio']
    require(len(videos) == 1 and len(audio) <= 1, 'Expected one picture and at most one audio track')
    markers = [(c['start_time'], c['end_time'], c.get('tags')) for c in data['chapters']]
    return videos[0], audio, markers


def pcm(path):
    return subprocess.check_output(['ffmpeg', '-nostdin', '-v', 'error', '-i', path,
                                    '-map', '0:a', '-c:a', 'pcm_f32le', '-f', 'hash', '-'])


def dimensions(video):
    # Round up odd halves for 4:2:0. scale adjusts sample aspect to keep the full frame.
    return tuple((video[k] + 3) // 4 * 2 for k in ('width', 'height'))


def verify(source, dest):
    original, audio, chapters = inspect(source)
    reduced, tracks, markers = inspect(dest)
    require(dimensions(original) == (reduced['width'], reduced['height']), 'Dimensions differ')
    for key in ('codec_name', 'codec_tag_string', 'pix_fmt', 'color_range', 'color_space',
                'color_transfer', 'color_primaries', 'chroma_location', 'time_base',
                'start_pts', 'duration_ts', 'nb_frames', 'avg_frame_rate'):
        require(original.get(key) == reduced.get(key), f'{key}: {original.get(key)} vs {reduced.get(key)}')
    def aspect(v):
        return Fraction(v['width'], v['height']) * Fraction(v.get('sample_aspect_ratio', '1:1').replace(':', '/'))
    require(aspect(original) == aspect(reduced), 'Display aspect differs')
    if original['codec_name'] == 'hevc':
        require(reduced['profile'] == 'Main 10' and light(source) == light(dest), 'HDR metadata differs')
    require(timeline(source, 'v') == timeline(dest, 'v'), 'Frame timestamps differ')
    require(len(audio) == len(tracks) and chapters == markers, 'Audio or chapters differ')
    if audio:
        for key in ('codec_name', 'sample_rate', 'channel_layout', 'time_base', 'duration_ts', 'start_pts'):
            require(audio[0][key] == tracks[0][key], f'Audio {key} differs')
        require(timeline(source, 'a') == timeline(dest, 'a'), 'Audio packets or timestamps differ')
        require(pcm(source) == pcm(dest), 'Decoded soundtrack differs')
    content = dest.read_bytes()
    require(0 < content.find(b'moov') < content.find(b'mdat'), 'Missing fast start')
    require(len(content) < source.stat().st_size, 'Fallback is larger than original')
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-i', dest,
                    '-f', 'null', '-'], check=True)
    print(dest.name, *dimensions(original), len(content), sha256(content).hexdigest(), flush=True)


def encode(source, dest, crf):
    v, _, _ = inspect(source)
    w, h = dimensions(v)
    hdr = v.get('color_transfer') == 'smpte2084'
    require((v['codec_tag_string'], v['pix_fmt']) == (
        ('hvc1', 'yuv420p10le') if hdr else ('avc1', 'yuv420p')), 'Unexpected web grade')
    codec = (['-c:v', 'libx265', '-tag:v', 'hvc1', '-x265-params', hdr_parameters(source)]
             if hdr else ['-c:v', 'libx264'])
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-i', source,
                    '-map', '0:v:0', '-map', '0:a?', '-map_chapters', '0', '-c:a', 'copy',
                    '-vf', f'scale={w}:{h}:flags=lanczos', *codec, '-preset', 'slow',
                    '-crf', str(crf or (25 if hdr else 23)), '-g', str(round(2 * Fraction(v['avg_frame_rate']))),
                    '-fps_mode', 'passthrough', '-enc_time_base', 'demux',
                    '-video_track_timescale', str(Fraction(v['time_base']).denominator),
                    '-movie_timescale', '1200000', '-movflags', '+faststart', dest], check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('output', type=Path, help='New staging file outside docs, or existing file to verify')
    parser.add_argument('--verify-only', action='store_true')
    parser.add_argument('--crf', type=int)
    args = parser.parse_args()
    source, dest = args.source.resolve(), args.output.resolve()
    docs = Path(__file__).resolve().parents[1] / 'docs'
    require(docs not in source.parents and source.name == dest.name, 'Use an original and matching filename')
    if args.verify_only:
        verify(source, dest)
        return
    require(docs not in dest.parents and not dest.exists(), 'Stage to a new path outside docs')
    dest.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=dest.parent) as temp:
        staged = Path(temp) / dest.name
        encode(source, staged, args.crf)
        verify(source, staged)
        staged.rename(dest)


if __name__ == '__main__':
    main()

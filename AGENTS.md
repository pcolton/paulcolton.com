# Posting videos on paulcolton.com

## Choose the player by release

- **Finished public films** use YouTube first and Bunny for native playback. Once Paul approves the specific YouTube release, upload the highest-quality HDR encode of the approved edit to YouTube. Keep independently graded HDR and SDR web versions on Bunny.
- **Explorations and technical studies** use Bunny first in the existing native player. Keep Auto, HDR and SDR for paired files, chapter controls, alternate cameras and loops where applicable. A study may also go to YouTube only when Paul selects it for public release and approves the upload. A public gallery listing alone does not make a study a finished release.
- A website update, Bunny upload or successful HDR test does not authorize another YouTube release. Preserve existing links and recovery paths. Leave unrelated films alone.

## Prepare the deliveries

- For an approved YouTube release, check the video ID, title, channel, visibility and embed playback. Verify HDR playback after processing and compare duration, final frames and soundtrack with the approved cut. If YouTube is unavailable, keep Bunny playback accessible and report the gap.
- Derive the two web grades independently from the same master. Match the edit, aspect ratio, frame rate, timestamps and audio across all deliveries and cameras. Use fast-start MP4 files, HEVC Main 10 with `hvc1`, BT.2020 and PQ for HDR10, and H.264 yuv420p for SDR. Preserve the correct color tags for each grade and AAC stereo when present. Keep older SDR-only films playable without a grade selector.
- Upload approved web files to the appropriate project folder with [bunny-upload](https://github.com/pcolton/bunny-upload). For [Warp](docs/3d/warp/index.html), follow the [Warp upload steps](README.md#publish-a-warp-film). Check the returned CDN URLs, checksums and byte-range seeking before changing the player.
- Keep existing web copies, direct MP4 URLs, deep links and no-script links working. Follow [Web deliveries](README.md#web-deliveries). Archive full-size web copies under `~/Development/paulcolton-media/originals/` with relative paths and SHA-256. Generate half-size site copies using `tools/fallback.py`. Never upload from Pages. Aim below 100 MB per site file. Keep masters, project files and test output outside `docs/`.
- Use the local poster, thumbnail, alt text and film notes. Check the link preview and duration. Keep the poster visible until Play or a chapter is selected. Avoid loading the iframe or downloading the fallback movie on page load.

## Wire up the player

- For [Warp studies](docs/_data/warp.yml), keep relative filenames. The archive supplies the Bunny base URL. Its [native source selection](docs/3d/native.js) handles grades, camera changes and site recovery. Warp cues are one-based frames, converted to seconds in the archive.
- For Manta, edit [collection.js](docs/3d/manta/collection.js). [Assembly 07](https://paulcolton.com/3d/manta/#assembly) illustrates the existing embed and two native fallbacks. Its `youtube` field is a bare video ID and `video` preserves the original MP4 path. For a new release, also wire the native player to the verified Bunny files for both grades. Manta uses the shared native player. Its current films are SDR-only. Add grade controls when publishing a paired release.

These are selected fields from the existing Manta entry.

```js
{
  id: 'assembly', title: 'Assembly 07', group: 'Films', type: 'Short film',
  duration: '01:16', youtube: 'olpRp9uiobI', video: 'assembly.mp4?v=2',
  image: 'assembly.webp?v=2', cover: 'assembly-thumb.webp', hero: 'assembly-hero.jpg'
}
```

- Supply the film's own notes, artwork and `cues`. In Manta each cue is `[seconds, label]`. Use the exact time from the first frame, e.g. `[(1607 - 1) / 24, 'Dispatch']`. Keep the site's detailed chapter list even when YouTube has fewer chapters. Both players share the same buttons and active highlight.
- [archive.js](docs/3d/manta/archive.js) selects the embed when both fields exist. Keep `video` even for a YouTube release. The archive uses it to distinguish films from stills. Update the no-script link and changed asset versions in [index.html](docs/3d/manta/index.html). If changing the lead film, sync the feature order, opening text, image and social preview.
- Native single and multi-film pages use [work.html](docs/_layouts/work.html), [films.html](docs/_includes/films.html), [films.js](docs/3d/films.js) and [gallery.js](docs/3d/gallery.js). A `youtube` field alone won't enable embeds there. When posting to those pages, reuse or adapt the Manta player logic for the relevant layout and each film selection. Preserve native-only entries and their existing controls.

## Preserve playback behavior

For YouTube releases, use the [YouTube IFrame Player API](https://developers.google.com/youtube/iframe_api_reference) with the privacy-enhanced embed host, inline playback and a descriptive frame title. Keep **Play without YouTube** accessible. On API or player failure, a stalled chapter jump or a manual switch, resume native Bunny playback at the requested time or last playback position.

On a CDN error or sustained stall, try the matching site copy where available. Keep the same grade, camera and playhead. If HDR cannot decode, use SDR. Preserve mute, volume and playback speed where supported. Respect pauses and browser autoplay restrictions. Destroy the previous player and stop timers on close or switch, including during loading.

In the first live Assembly 07 test, automated Chrome handed playback to the MP4 at about 42 seconds and finished all 76 seconds. A direct jump to Dispatch also needed the fallback. Trigger recovery on player errors or stalls. Never hard-code a cutover time.

## Verify the release

1. Build with Jekyll as described in the [README](README.md). Serve over HTTP. Test desktop and phone layouts, the feature, archive card, deep links, poster, notes and direct no-script link.
2. Play through the ending. Click every chapter, including a jump directly to the last one before it buffers. Verify the picture moves and the clock advances beyond each cue. A highlighted button or a reported seek time alone can hide a stalled iframe.
3. For YouTube releases, test the manual fallback, then block the iframe API in isolation. Confirm the same chapter plays from Bunny. For all releases, verify the actual media hostname, test both grades where available and block the CDN to exercise site recovery. Check camera switches and loops where applicable. Switch films and close while loading and playing. Check for stray audio, duplicate players and stale highlights.
4. After an authorized deployment, repeat playback checks on the live domain. Report which player handled the ending, any fallback or buffering, and whether mobile checks used a physical device or a simulated viewport.

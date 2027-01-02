# paulcolton.com

[3D](https://paulcolton.com/3d/) · [Apps](https://paulcolton.com/3d/apps/) · [Games](https://paulcolton.com/3d/games/) · [Rover](https://paulcolton.com/3d/rover/) · [Kyoto previews](https://paulcolton.com/3d/kyoto/preview/) · [Kyoto static](https://paulcolton.com/3d/kyoto/) · [Kyoto walkthrough](https://paulcolton.com/3d/kyoto/walkthrough/)

## Post a video

| Work | Primary player | Recovery |
| --- | --- | --- |
| Finished public film | YouTube with the highest-quality approved HDR encode | Native player with Bunny HDR and SDR, then matching site copies where available |
| Exploration or technical study | Native player with Bunny HDR and SDR | Matching site copies where available |

Grade HDR and SDR web files independently from the same master and verify both on Bunny. Keep existing site links and controls. Upload to YouTube only with Paul’s approval for that release. A study needs no YouTube upload unless selected for public release. See the [posting instructions](AGENTS.md) for player integration and checks.

## Web deliveries

Keep the full-quality web files outside Git, under `~/Development/paulcolton-media/originals/3d/PROJECT/` on this Mac. The directory mirrors the path on `media.paulcolton.com`. Keep masters separately. Only reduced emergency copies go into `docs/3d/PROJECT/`. Never use Pages, a Jekyll build or a fallback staging directory as the source for an upload. Use a new filename for a changed edit.

For a new approved SDR delivery, run the following from the website root. Substitute the actual project, filename and finished web file. The archive’s `SHA256SUMS` contains paths relative to `originals/`. Keep it with the original files. Use the [Warp steps](#publish-a-warp-film) for a paired study.

```sh
set -e
archive="$HOME/Development/paulcolton-media/originals"
path=3d/rover
film=new-cut.mp4
source="$archive/$path/$film"
mkdir -p "$archive/$path"
test ! -e "$source"
cp /path/to/approved/new-cut.mp4 "$source"
cmp /path/to/approved/new-cut.mp4 "$source"
chmod a-w "$source"
(cd "$archive" && shasum -a 256 "$path/$film" >> SHA256SUMS && shasum -a 256 -c SHA256SUMS)
bunny-upload "$source" --to "$path/" --dry-run
bunny-upload "$source" --to "$path/"
bunny-upload "$source" --to "$path/" --verify-only
stage=$(mktemp -d)
url="https://media.paulcolton.com/$path/$film"
code=$(curl -fsSL -r -32771 -o "$stage/tail" -w '%{http_code}' "$url")
test "$code" = 206
tail -c 32771 "$source" | cmp - "$stage/tail"
python3 tools/fallback.py "$source" "$stage/$film"
```

[The fallback tool](tools/fallback.py) needs Python 3 and FFmpeg with ffprobe, libx264 and 10-bit libx265. It stages one new file, copies AAC unchanged, checks frame timing, decoded sound, chapters, display aspect, color and HDR metadata, and decodes the result. It halves both dimensions, rounding an odd result up to even for 4:2:0 and adjusting pixel aspect. Rover is 1024 × 430 with display aspect 1024:429. Use `--crf N` to adjust compression after inspecting difficult shots. The migration used SDR 23 and HDR 25, except sand 21, whiteout-blade-hdr 24, assembly 26, leviathan and rover 25.

Review the staged movie. For each grade and camera, copy only the verified result to its matching site path, then check it again.

```sh
cp "$stage/$film" "docs/$path/$film"
python3 tools/fallback.py --verify-only "$source" "docs/$path/$film"
```

Keep filenames relative. [The native player](docs/3d/native.js) resolves them against the matching Bunny directory, then recovers to the site path. Check normal and blocked playback as described in [AGENTS.md](AGENTS.md) before publishing.

## Add a Water Studies entry

[Water Studies](https://paulcolton.com/3d/water-studies/) features the most recent study. Each film also has its own permanent page with field notes. [Creek](docs/3d/water-studies/creek/index.md) is the first example. The [layout](docs/_layouts/water.html) finds studies by their `water` layout and `number`, orders them by date and lists other studies when there are two or more.

1. Follow [Web deliveries](#web-deliveries) for both grades under `3d/water-studies/`. Keep the full-size `<file>.mp4` and `<file>-hdr.mp4` in the media archive. Put only their verified half-size copies in `docs/3d/water-studies/`. Creek uses CRF 20 for SDR and 22 for HDR. Closed HEVC GOPs preserve the first visible frame when jumping immediately before a keyframe.
2. Create `docs/3d/water-studies/<file>/index.md` with a unique, quoted study number, creation date, title, description, file stem and playback details. Use the actual HDR codec string for the native player's Auto check. Cue numbers start at frame 1 in the delivered edit. Omit `cues` for a study without jumps. Write field notes below the front matter.
3. Keep the poster, thumbnail, social image and full still in the study folder. For an optional comparison, supply matching `<file>-before.webp` and `<file>-after.webp` crops plus descriptive alt text in `comparison`. The two sides of Creek show the same camera and instant.
4. Update the date, artwork, alt text and description in the [section index](docs/3d/water-studies/index.html). Only the index sets `archive: true`. Check the gallery, study link, notes, Loop, both grades and each cue on both hosts. Check the no-script links too.
5. In Safari, play each grade to the end with Loop off. Turn Loop on, then click **Replay film**. Confirm that the opening frames move immediately, the media URL stays the same and the next loop starts on its own. Also check that resuming from a mid-film pause keeps the playhead in place.

## Add an app or game

Put its thumbnail in `docs/3d/apps/` or `docs/3d/games/`, and add a name, short label, website URL, image filename and alt text to [apps.yml](docs/_data/apps.yml) or [games.yml](docs/_data/games.yml). The [Apps](https://paulcolton.com/3d/apps/) and [Games](https://paulcolton.com/3d/games/) tabs show items in the order listed, and each thumbnail links directly to the item’s site. Use `position` to adjust the crop if needed. Set `app_store` to an App Store address to show Apple’s badge under the card, once the app is released. Set `coming_soon` to a store name, such as `Steam`, to show “Coming soon to Steam” beside it. Update the `description` in the section’s `index.html` too, since link previews use it. The homepage always opens on 3D.

## Add a 3D work

1. Copy the [template folder](template/) into `docs/3d/` and give the copy a short name such as `morning-mist`. This becomes the address `/3d/morning-mist/`.
2. Drop a web-ready image into the new folder. Use a simple filename like `cover.jpg`.
3. Edit [index.md](template/index.md) in the new folder. Keep the two lines of dashes. Enter the title, creation date, a short description, the image filename and a description of the image for screen readers. Use a quoted date in `YYYY-MM-DD` format. The gallery orders works by day, newest first, and displays the month and year.
4. Commit the new folder and push it to `main`. Pages generates the card and the preview page automatically. Only add files you want to make public.

A finished example for a single image would look like this.

```yaml
---
layout: work
title: "Morning Mist"
description: "Sunrise over a cedar forest after a cold night."
image: cover.jpg
alt: "Low clouds wind between dark cedar trees."
created: "2026-12-15"
---
```

The card uses a centered 3:2 crop. The preview keeps the full composition. Set `thumbnail_position` to adjust the crop, or supply a separate `thumbnail` to use a smaller file in the gallery.

## Optional fields

Remove the leading `#` from the fields you need in the template. Paths are relative to the work’s folder.

- `subtitle` adds italic text after the title. `label` changes the small heading above it.
- `format` and `resolution` add details to the preview page.
- `full_image` points to a larger image, used for high-density displays and the full-size link.
- For a film, follow the [player instructions for its release type](AGENTS.md). Keep the relative Pages filename in `video`. Single and multi-film work pages use the native player automatically. Set `video_width`, `video_height` and `duration` to match. The regular `image` becomes the poster, and **View still** opens `full_image` or the poster. See [Rover’s content file](docs/3d/rover/index.md).
- `films` adds more films to a work that already has a `video`. Each needs a unique `name`, a `video` and an `image` for its poster. It can also have its own `description`, `thumbnail`, `full_image`, `video_width`, `video_height`, `duration`, `format` and `resolution`. The main film comes first, named after `subtitle` unless you set `first_film`. Visitors switch films below the player, and `?film=name` links straight to one. The gallery card shows only the title.
- `viewer` points to an interactive document like `scene.html`. This changes **View full image** to **Open scene**. Set `viewer_label` to rename the button and `size_label` for the file size in the notes.
- `second_viewer` adds a second button directly below the first. Set `second_viewer_label` and `second_size_label` for its text and file size. The second link always opens its own viewer. Selecting a preview only changes the first link and the large image.
- `views` adds alternate images to the preview strip. Each needs a unique name and an image. Give each an `alt` description and optionally a smaller `thumb`. The main image appears first, labeled **Final** unless you set `first_view`. With a viewer, the selected pass is sent as a query parameter such as `?view=clay`.
- Write notes as Markdown below the closing `---` line to add a **Scene notes** button.

[Kyoto’s content file](docs/3d/kyoto/preview/index.md) shows a complete interactive work. Kyoto uses a nested preview folder to preserve the original viewer address.

## Update the [Manta archive](https://paulcolton.com/3d/manta/)

The archive uses its own [page](docs/3d/manta/index.html). Its `archive: true` flag includes it in the gallery and the gallery’s link preview. Keep the existing filenames to preserve direct links to videos and stills.

For a new public release, follow [AGENTS.md](AGENTS.md) to connect the YouTube embed to native Bunny playback and preserve the original `video` path. The four YouTube entries and the manual button recover to Bunny, then to the smaller site MP4. Other videos open directly on Bunny. Confirm the actual fallback host when integrating a new film. Keep site copies in `docs/3d/manta/` and the film entry in [collection.js](docs/3d/manta/collection.js). The array sets the grid order. Keep the ID stable for links like [Assembly 07](https://paulcolton.com/3d/manta/#assembly). Use a group from Films, Scenes, Animation, Takes or Stills. Chapter times are seconds from the first frame. The `features` array controls the carousel. If the opening feature changes, update the initial image and text in the HTML too.

## Publish a [Warp film](https://paulcolton.com/3d/warp/)

In [warp.yml](docs/_data/warp.yml), keep the existing `file` stem for the SDR MP4, thumbnail and still. Add an optional `hdr` filename only when the matching HDR10 web copy is available. The [Whiteout film](https://paulcolton.com/3d/warp/whiteout/) and its [blade camera](https://paulcolton.com/3d/warp/whiteout/#whiteout-blade) share one entry.

Each study has a permanent page at `/3d/warp/<id>/`. Copy the [Slipface page](docs/3d/warp/slipface/index.html) to the new directory, keep `layout: warp` and set `study` to the film ID in the data file. Only the [gallery](docs/3d/warp/index.html) sets `archive: true`. Keep existing IDs so old gallery links, clip links and camera selections still work.

Keep the short film description in `note`. For longer field notes, set `journal` to the name of a partial in [the Warp includes](docs/_includes/warp/) without its extension. Give each article a unique ID and set `field_note.anchor` and `field_note.label` for the link below the player. The [layout](docs/_layouts/warp.html) puts those articles at the bottom of the study page. Multiple studies can share a comparison. Use the full study path and `data-film` ID for links between films, including links inside comparisons. Test the direct page, legacy fragment link and gallery with JavaScript enabled and check direct links with it disabled.

```yaml
file: whiteout
hdr: whiteout-hdr.mp4
angle:
  id: whiteout-blade
  label: Blade
  file: whiteout-blade
  hdr: whiteout-blade-hdr.mp4
```

Warp studies use the native player with Bunny Storage and the Standard CDN. Preserve chapters, synchronized views and seamless loops where applicable. The `media` CNAME at Hover points to `paulcolton-media.b-cdn.net`. Bunny manages the certificate. Keep relative filenames and the reduced MP4s in `docs/3d/warp/` for existing links, playback without JavaScript and automatic recovery if the CDN fails.

Before publishing, upload the approved web copies to `3d/warp/` in `paulcolton-media`. Use the Warp project’s `warp-media` wrapper for each synced edit. For older SDR-only films, run [bunny-upload](https://github.com/pcolton/bunny-upload) from the archive directory. Both commands verify delivery. Use new filenames for changed cuts.

```sh
originals="$HOME/Development/paulcolton-media/originals/3d/warp"
warp-media --from "$originals" --dry-run whiteout whiteout-blade
warp-media --from "$originals" whiteout whiteout-blade
warp-media --from "$originals" --verify-only whiteout whiteout-blade
bunny-upload "$originals/flight.mp4" --to 3d/warp/ --verify-only
```

[The archive](docs/3d/warp/index.html) sets `video_cdn` for every view and grade. Use a trailing slash. Set `cdn: false` on an individual study in the film list to serve that study directly from the site, or set `video_cdn: false` to do so for the whole archive. Check seeking and playback on the published site and again with the CDN blocked.

For a single camera, omit `angle`. For a synchronized second view, give it a unique fragment ID, button label, matching MP4 and WebP poster stem, and its own HDR file. Both views use the same timeline and chapter marks. Test a camera switch during playback and on pause, then open the alternate link directly.

For separate edits of a study, follow [Slipface](https://paulcolton.com/3d/warp/slipface/). Nest the individual films under `clips` on the main entry. Each clip needs its own `id`, `file`, `title`, `duration`, images, notes, one-based cues and matching grade files. Use `short` for a shorter menu label. Clips inherit the parent’s CDN, frame rate, HDR codec, group and field note link unless overridden. Run `warp-media` separately for each edit. Check the full film, each clip link and the no-script list. The archive arrows still move between studies.

For each camera the two grades must have the same edit, timestamps, frame rate and audio. Keep the SDR copy H.264 and use a fast-start HEVC Main 10 MP4 with an hvc1 tag, BT.2020 primaries, PQ and HDR10 metadata. The default capability check assumes Main 10 level 5.1. Use `hdr_codec` for another codec string. Keep web copies under the host's file limit and store masters outside the site.

[Auto](docs/3d/native.js) checks display capability and codec support before choosing HDR. On a network error or prolonged buffering the player tries the same file on the site, keeping the current camera and time. If HDR cannot play, the player switches to SDR. Viewers can also choose either grade manually. The selection applies to paired films during the current page visit. The status shows the file being used, since a display can still tone-map HDR. SDR-only films keep the same native controls and hide the grade selector.

## Development

Pages builds `docs/` with Jekyll. For a local preview with Jekyll 3.10 installed, run `jekyll serve --source docs` from the repository root and visit [the local gallery](http://127.0.0.1:4000/3d/).

C++ generated the Kyoto models and Blender Cycles rendered the frame at 2048 × 1365. The WebGL 2 viewer draws about 699,000 visible triangles from a fixed camera. Scroll or pinch to zoom, drag to pan, use **1–4** to switch views, **0** to fit and **F** to toggle fullscreen where available.

### Refresh the Kyoto viewers

The website checkout is at `~/Development/paulcolton.com/`. The Kyoto project is at `~/Development/3D/Kyoto/`, and its two standalone HTML files are in `dropbox/final/` there, which is `3D/Projects/Scenes/Kyoto/final` in Dropbox. Both tools look there first, relative to the checkout. They also support the two earlier layouts: `3DModelling/Kyoto/` beside the checkout, and a `Kyoto/` folder beside it.

Run the command for the viewer you changed from the website root.

| Command | Source | Site output |
| --- | --- | --- |
| `node tools/prepare-viewer.mjs` | `Kyoto.html` | `docs/3d/kyoto/index.html` |
| `node tools/prepare-walkthrough.mjs` | `Kyoto-Walk.html` | `docs/3d/kyoto/walkthrough/` |

Both viewers link back to the preview page. The static viewer preserves the selected pass. The walkthrough downloads its binary assets only when opened. The Blender project, original maps and experimental `Kyoto-WebGL.html` remain outside the published site.

After refreshing either viewer, check these before publishing:

- **Phone widths down to 320 px.** Tap the whole card, each viewer button and the back link.
- **Static viewer.** Switch to Clay, go to the preview page and come back: Clay should still be selected.
- **Walkthrough controls.** Hovering turns the view immediately. Clicking, or starting to walk with WASD, takes pointer lock. Esc releases it and pauses, and clicking the scene resumes. Also test a full turn, an unlock started by the browser, a denied pointer capture, the thumbstick and touch drag.
- **Preview page.** Keep the walkthrough's assets off it, so they load only when the walkthrough is opened.

The [Rover](https://paulcolton.com/3d/rover/) page uses the 47-second film. The eight-second studio orbit, `rover.mp4` in the Rover project folder, is a different cut.

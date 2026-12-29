# Posting videos on paulcolton.com

Use **YouTube as the primary player and the site's MP4 as the native fallback** for new video posts. Follow [Assembly 07](https://paulcolton.com/3d/manta/#assembly) as the working example. Leave unrelated films alone.

## Prepare both versions

- Confirm the YouTube ID, title, channel, public visibility and embed playback. Check the final seconds, duration and soundtrack against the approved cut. If an upload is missing, keep native playback available and flag the missing YouTube version. A site update alone does not authorize publishing a new upload on Paul's channel.
- Keep a web-ready MP4 of the **same edit** in the work's public folder. Preserve existing file URLs and deep links. Use H.264, yuv420p, AAC stereo and fast start. Keep the original frame rate, aspect ratio and color tags. Aim below 100 MB per file here. Keep masters, project files and test output outside `docs/`.
- Use the local poster, thumbnail, alt text and film notes. Check the link preview and duration. Keep the poster visible until Play or a chapter is selected. Avoid loading the iframe or downloading the fallback movie on page load.

## Wire up the player

For Manta, edit [collection.js](docs/3d/manta/collection.js). Each film has one entry. Use a bare YouTube ID in `youtube` and the local MP4 path in `video`. These are selected fields from Assembly 07.

```js
{
  id: 'assembly', title: 'Assembly 07', group: 'Films', type: 'Short film',
  duration: '01:16', youtube: 'olpRp9uiobI', video: 'assembly.mp4?v=2',
  image: 'assembly.webp?v=2', cover: 'assembly-thumb.webp', hero: 'assembly-hero.jpg'
}
```

- Supply the film's own notes, artwork and `cues`. Each cue is `[seconds, label]`. Use the exact time from the first frame, e.g. `[(1607 - 1) / 24, 'Dispatch']`. Keep the site's detailed chapter list even when YouTube has fewer chapters. Both players share the same buttons and active highlight.
- [archive.js](docs/3d/manta/archive.js) selects the embed when both fields exist. Keep `video` even for a YouTube release. The archive uses it to distinguish films from stills. Update the no-script link and changed asset versions in [index.html](docs/3d/manta/index.html). If changing the lead film, sync the feature order, opening text, image and social preview.
- Other pages currently use [work.html](docs/_layouts/work.html), [films.html](docs/_includes/films.html), [films.js](docs/3d/films.js) and [gallery.js](docs/3d/gallery.js). A `youtube` field alone won't enable embeds there. When posting to those pages, reuse or adapt the Manta player logic for the relevant layout and each film selection. Preserve native-only entries and their existing controls.

## Preserve playback behavior

Use the [YouTube IFrame Player API](https://developers.google.com/youtube/iframe_api_reference) with the privacy-enhanced embed host, inline playback and a descriptive frame title. Keep **Play without YouTube** accessible. On API or player failure, or a stalled chapter jump, resume the site copy at the requested time or last playback position. Preserve mute and volume where supported. Respect pauses and browser autoplay restrictions. Destroy the previous player and stop timers on close or switch, including during loading.

In the first live Assembly 07 test, automated Chrome handed playback to the MP4 at about 42 seconds and finished all 76 seconds. A direct jump to Dispatch also needed the fallback. Trigger recovery on player errors or stalls. Never hard-code a cutover time.

## Verify the release

1. Build with Jekyll as described in the [README](README.md). Serve over HTTP. Test desktop and phone layouts, the feature, archive card, deep links, poster, notes and direct no-script link.
2. Play through the ending. Click every chapter, including a jump directly to the last one before it buffers. Verify the picture moves and the clock advances beyond each cue. A highlighted button or a reported seek time alone can hide a stalled iframe.
3. Test the manual fallback, then block the iframe API in an isolated test and confirm the same chapter plays through the native controls. Switch films and close while loading and playing. Check for stray audio, duplicate players and stale highlights.
4. After an authorized deployment, repeat playback checks on the live domain. Report which player handled the ending, any fallback or buffering, and whether mobile checks used a physical device or a simulated viewport.

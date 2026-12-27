# How the booth works

## One physical model, two views

[booth.blood](../engine/booth.blood) is the authoritative simulation. The shipping module has no imports, wall clock or randomness. One input mask enters the module per 1/120 second of game time.

| Bit | Control | Physical effect |
| --- | --- | --- |
| 1 | Bow | Shoulder compression with a soft upper stop |
| 2 | Curl | Counter-bend and rail contact |
| 4 | Tuck | Head rotation, from upside down to upright |
| 8 | Shutter | Cable tension and a release impulse |

Three damped springs drive the neck. Separate springs move the stool and shutter cable. A rising or falling edge can change the rail contacts. In the last position the cord has to unwind before the two rests can engage. On the ferry the wave affects vertical displacement, sideways drift and rotation. There is no penalty for waiting.

The cutaway sees a world-space endpoint. For the finder, Blood projects that point into camera space, including the extreme close-up when the muzzle reaches the glass. Ear tips are tested against an ellipse centred slightly above the nose bridge. The centre of the muzzle must stay within the four nose marks. The overlay, trail, ghost and saved pictures use these coordinates.

Releasing the bulb starts a 195-tick countdown. The exposure integrates 60 consecutive samples. Blood checks both ears, nose, roll and motion on every sample. The first failure is retained, with priority given to a loose ceiling tile. The score measures centring and steadiness. Only a clear sweep advances the seat. A bad frame returns the stool to the start and costs all progress on that strip.

The last two seats illustrate why a static key combination cannot win. The forward seat puts an uncurled nose against the glass. The final drop requires the player to release the curl, unwind, then brace at different depths. To learn the stops, start in the airport. Bow and tuck, release a partial curl at seat two, then fill the curl and release the bow at seat three. At seat four, free the loop. Feather the bow and curl separately, releasing each in its green band. Keep tuck down. Watch the wave marker when renewing a visa.

## ABI and saves

The [pinned build script](../tools/blood) calls Blood with the following arguments.

```sh
blood build booth --target wasm32-unknown-unknown --emit cdylib --opt 3 --release -o ../public/play/booth.wasm
```

The [package declaration](../engine/package.blood) exposes `boot`, `step` and `layout`. Blood supplies the allocator and exported memory. The game record uses a C layout with consecutive double-precision fields. [The generator](../tools/layout.mjs) fails the build if the field declarations drift from this contract. [The adapter](../public/play/machine.js) allocates once and exposes read-only field getters over WebAssembly memory.

[Session](../public/play/session.js) samples poses at the start, middle, first fault and end of an exposure. Each print is a short record of poses and verdicts. The photo renderer can therefore export an old strip at full resolution without storing a bitmap per shot.

[Book](../public/play/book.js) stores the unfinished machine record and shutter samples at milestones, on pause and when the tab leaves the foreground. On reload, the booth validates the saved layout, frame count, mode and phase. Settings, previous lines, counters and up to 24 completed strips are kept under `both-ears-visible:passport:1`. With local storage denied, those objects live in memory for the tab.

## Rehearsals and tests

- `npm test` runs three native Blood cases, 14 tests on the actual WebAssembly binary and four media and delivery checks. The tests call the exported functions directly, try every static bend chord, test the catch edges, rescue a countdown, lose the fourth frame to the ceiling and complete both routes with both catch settings.
- `npm run qa` drives the live HTML controls with Playwright. [The driver](../tests/driver.mjs) supplies a controllable display clock and a standard Gamepad API fixture. It never writes a verdict or advances a seat. Keyboard, mouse, touchscreen events and gamepad buttons each complete the airport and the ferry. It also checks a PNG export, album, menus, rejected strips, retries, settings, denied storage, the one-strip challenge and restoring a live exposure.
- The touch test holds back the reunion image until after a tap on Save. The print must download at 1536 × 1280 without shifting the button as the image loads.
- `npm run qa:live` uses the browser's own clock to reject a strip, retry and clear all four positions with keyboard and touch. It reacts to the visible bend indicators and the green light. The player deliberately overshoots the last bow, lets the spring unwind, checks that all three earlier photos are safe, and catches the rail again.
- `npm run qa:site` checks the hero, sunrise, spoken samples, gallery, practice lens, trailer playback and seeking, active captions, six viewport sizes, a cross-origin iframe with blocked storage and byte-range delivery. The module loaded by the frame must match the compiled file.
- `npm run verify` visits all non-hidden files from the public directory and checks their SHA-256 digests. Pass a base URL in `SITE` to test the deployment. The script also checks the WebAssembly MIME type and public cross-origin access to the trailer, captions and featured voice line.

The release was exercised in Chromium, Firefox and WebKit on Linux. Touchscreens and controller input were simulated through browser APIs. This does not cover physical hardware, mobile Safari itself, browser-specific gamepad pairing, individual platform audio policies or every combination of screen cutouts.

## Recreating the film

The build uses the checked-in illustrations and mastered sounds. No external audio service, model or private generation data is needed. The press and movie scripts use Playwright Chromium. The edit and mix require FFmpeg with AAC, libx264, zoompan and loudnorm. Allow about 2 GB of scratch space in `.local/negative/`.

```sh
npm run photos
npm run trailer
```

[The camera](../production/trailer/capture.mjs) takes 1,014 full 2560 × 1440 frames while the player performs ordinary inputs. It runs the 120 Hz simulation five ticks per movie frame, synchronising the CSS clock for slower capture machines. The silent booth setting leaves room for the trailer's own sound and caption mix. The first strip records scores of 100, 99 and 96 followed by a tile. The recovery scores 100, 99, 96 and 95. A separate title card fills the last 90 frames.

[The edit](../production/trailer/edit.mjs) lists the cuts and crops. [The mix](../production/trailer/mix.mjs) ducks the score around nine Mabel lines, places booth effects on the game events and loudness-normalises the mix. The 46-second release is 1920 × 1080 at 24 fps with stereo AAC at 48 kHz, approximately −16 LUFS integrated and −1.9 dBTP. The MP4 index precedes the media payload for progressive playback. The WebVTT file and descriptive transcript are edited text assets. Encoded bytes may vary across browser, graphics, font and FFmpeg versions.

## Static hosting and embedding

Serve [public](../public/) as the document root over HTTP or HTTPS. The game, script imports, fonts and media resolve relative to the site. The canonical and social tags refer to the published GitHub Pages location. Adjust those and the source links for a fork. Enable byte-range requests and serve WebAssembly as `application/wasm`, captions as `text/vtt` and the movie as `video/mp4`.

The project publishes just the public tree to the root of the `gh-pages` branch. From a committed checkout, a maintainer can use the following fast-forward push.

```sh
page_commit=$(git subtree split --prefix public HEAD)
git push origin "$page_commit:refs/heads/gh-pages"
```

The playable route supports standalone and embedded use. For cross-origin gamepads, delegate permission to the iframe. Leave downloads enabled for exported strips. A restrictive storage policy is supported.

```html
<iframe
  src="https://nearbycoder.github.io/both-ears-visible/play/"
  title="Both Ears Visible"
  allow="gamepad; autoplay"
  width="1280"
  height="800"
  style="width:100%;max-width:1280px;border:0"
></iframe>
```

Use the `crossorigin="anonymous"` attribute on an external video element when attaching the hosted VTT track to the trailer.

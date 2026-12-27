# Both Ears Visible

[![Bev peers into the passport camera](public/media/cover.jpg)](https://nearbycoder.github.io/both-ears-visible/)

**A giraffe has a flight to catch. The photo booth was built for humans.**

[Play in your browser](https://nearbycoder.github.io/both-ears-visible/play/) · [Visit the booth](https://nearbycoder.github.io/both-ears-visible/) · [46-second trailer](https://nearbycoder.github.io/both-ears-visible/media/trailer-720.mp4) · [1080p original](https://nearbycoder.github.io/both-ears-visible/media/trailer.mp4) · [Captions](https://nearbycoder.github.io/both-ears-visible/media/trailer.vtt) · [Transcript](https://nearbycoder.github.io/both-ears-visible/media/transcript.html)

Bev needs four sharp passport photos on one strip before she can fly home to Bell Island. The stool moves after every flash. The passport officer, Mabel, knows more about those ears than she lets on.

## Get into the picture

| Move | Keyboard | Standard controller | Touch or mouse |
| --- | --- | --- | --- |
| Bend from the shoulders | A | LB / L1 | Bow |
| Curl at the middle | S | X / west face | Curl |
| Turn upright | D | RB / R1 | Tuck |
| Squeeze, then release | Space | A / south face | Shutter |
| Pause | Esc or P | Start | Pause icon |
| How to play | H | Y / north face | Question mark |
| Photo album | G | Select / View | Album icon |
| Mute | M | Settings | Speaker icon |

Hold bends together on keys or controller. On the glass, tap once to hold a bend and again to release it. Try a deep bow, then tuck. When a green band appears, let go inside it to rest that bend on the rail. Keep both ear dots inside the oval and the nose dot between the four corners.

Release the shutter to begin three ticks. You can still rescue the shot during the countdown. Stay steady through the half-second sweep. One bad frame ejects the whole strip. Rejected photos stay next to good ones, and any unused spaces stay blank. You can start over immediately or take as long as you like.

Use arrows or Tab and Enter in menus. On a gamepad use the D-pad, south face button to choose and east face button to go back. Some browsers require a keyboard or pointer gesture before they allow audio. Captions are on by default.

![Bev braced on the rail, two beats from the third photograph](public/media/gameplay-1.jpg)

## After the flash

- **First strip or bust** is a fresh one-strip challenge at the ticket counter. Save the evidence if it goes wrong.
- **Ferry visa** opens after your first airport win. Release the bulb as the wave marker passes through green.
- **The album** keeps the last 24 strips on this device. Export a 900 × 3456 PNG from a result or from the album. You can also save the reunion photograph.
- **Settings** have independent music, effects and speech levels, mute, captions, reduced motion and flash, tap mode and wider catch bands. Wider catches take effect from the next strip.
- **The booth uses a drawn camera.** It never requests a webcam or microphone. Your unfinished strip, local album and settings use browser storage. If storage is blocked, the game still runs and you can save a PNG before leaving the tab.

## Run a local copy

The compiled WebAssembly module, fonts and media are checked in. With Node.js 22 or later, run `npm start` and open [the local site](http://127.0.0.1:8080/) or [the booth](http://127.0.0.1:8080/play/). Select a port with `PORT=8181 npm start`. Use an HTTP server for module and asset loading.

### Rebuild and verify

Install [Blood 0.0.24](https://github.com/anomalyco/blood/releases/tag/v0.0.24), Clang, LLD with `wasm-ld`, Node.js and FFmpeg with `ffprobe`. If Blood is already installed, `blood toolchain install 0.0.24` installs the pinned compiler alongside other versions. The build script uses `$HOME/.blood/toolchains/v0.0.24/blood` by default. To point it at a standalone copy, set `BLOOD_BIN` to the binary's absolute path. A separate compiler store and cache are selected per checkout.

```sh
npm ci
npm run build
npm run check
npm test
npm run verify
```

The build compiles [the Blood simulation](engine/booth.blood), derives its [JavaScript memory view](public/play/layout.js) from the record declaration and copies the pinned font files. Native Blood tests, direct WebAssembly replays, caption, recording and media checks run under `npm test`. The local verification command serves each static file and compares it with the expected bytes.

### Browser QA

```sh
npx playwright install chromium firefox webkit
npm run qa:all
ENGINE=firefox npm run qa:all
ENGINE=webkit npm run qa:all
npm run qa:live
```

Use Playwright's platform dependencies and H.264/AAC support for video playback. The game suite uses the shipping page and its ordinary keyboard, pointer and gamepad input paths. It controls the display clock from outside the page so it can exercise exact catch and shutter timings. The site suite uses a real clock, including for the embedded game test. Browser screenshots and downloads go to `.local/qa/` by default. Set `ARTIFACTS` to change that path.

The extra `qa:live` playthrough uses the browser's normal clock. It loses a strip, retries and clears the airport using the visible indicators, first on the keyboard and then with touch events. Run it without other heavy jobs on the same machine, as a stalled browser can miss a timed release.

The site plays the 720p trailer by default. Use the native video controls to pause, seek, adjust sound or toggle captions. **Download original (1080p)** saves the full film. Run `npm run qa:stream` to test the whole 46-second playback with an empty Chromium cache, 512 KiB/s bandwidth and 90 ms latency. Run `npm run trailer:web` to rebuild just the 720p edition from the checked-in original using FFmpeg.

Check deployed assets and gameplay in fresh browser contexts with a trailing slash on the site URL.

```sh
SITE=https://nearbycoder.github.io/both-ears-visible/ npm run verify
SITE=https://nearbycoder.github.io/both-ears-visible/ npm run qa:all
```

See the [engineering and QA notes](docs/engineering.md) for deterministic replays, the film edit and deployment.

## Credits and license

Published by [nearbycoder](https://github.com/nearbycoder). The game and website source use the [MIT license](LICENSE). Original media is offered under [CC BY 4.0 to the extent rights are held](LICENSE-ASSETS.md). The [credits and asset record](docs/provenance.md) includes OpenAI ImageGen and Sound production details and third-party notices.

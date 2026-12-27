# Credits and asset provenance

**Both Ears Visible** is an original single-player game published by [nearbycoder](https://github.com/nearbycoder). It began with a four-key game idea about a giraffe in a human passport booth. The game, writing, sound direction, site and film were developed with OpenAI Codex. Bev and Mabel are fictional characters.

## Reuse

The [code license](../LICENSE) is MIT. The [media grant](../LICENSE-ASSETS.md) offers the original art, writing, music, effects, voice recordings and trailer under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) to the extent the publisher holds licensable rights. Please retain the notices for third-party components.

## Pictures

The first image established the warm red curtain, mint camera, worried eyes and printed-paper texture. The other three illustrations used project artwork as visual reference. All four were made with the **built-in OpenAI ImageGen** tool. The original PNGs are preserved alongside smaller delivery encodings. Mabel uses a transparent background.

| What it shows | Original | Shipping file |
| --- | --- | --- |
| Bev in the booth | [1672 × 941 PNG](../art/source/booth.png) | [WebP](../public/art/booth.webp) |
| Officer Mabel | [1254 × 1254 PNG](../art/source/mabel.png) | [WebP](../public/art/mabel.webp) |
| The old passport | [1254 × 1254 PNG](../art/source/ears.png) | [WebP](../public/art/ears.webp) |
| Bell Island reunion | [1448 × 1086 PNG](../art/source/home.png) | [WebP](../public/art/home.webp) |

The moving character is drawn with Canvas paths in [bev.js](../public/play/bev.js). The neck is resampled along its arc to lay down spots. Separate drawings of the eyes, ears, lashes, brows, nostrils, lips, knees and shutter bulb respond to the pose. [booth.js](../public/play/booth.js) draws the two sets, moving stool, rail, cable, flight case and loose tile. [camera.js](../public/play/camera.js) develops genuine snapshots. The finder and the exported photos use the same projection. The brass eight-ray token, winged airline insignia, buttons and interface icons are drawn in HTML, SVG and CSS.

The [social image](../public/media/cover.jpg), [poster](../public/media/poster.jpg) and trailer title card were typeset with the site fonts over the original key art. [The press camera](../tools/photos.mjs) captures real runs, including the [rejected strip](../public/media/three-and-a-tile.png) produced by the Save strip button.

## Sound

OpenAI Sound generated all music, sound effects and speech for this project through the audiogen:generate-audio skill. Original direction and scripts were written for the game. Mabel's dry counter-clerk performance uses a synthetic cast voice selected by audition. She also narrates the trailer. There are no sampled third-party songs, voice imitations or recordings of a real officer.

| Cue | Production and use |
| --- | --- |
| [Counter](../public/sound/counter.mp3) | Clarinet, vibraphone and plucked bass. A 94-second airport lounge loop. |
| [Crossing](../public/sound/crossing.mp3) | Accordion, nylon guitar and brushes in three. A 75-second ferry loop. |
| [Booth mechanisms](../public/sound/fx/) | Eleven edited effects, including the rubber bulb, curtain, countdown, shutter, rail, stool, paper feed and falling tile. |
| [Mabel](../public/sound/mabel/) | 36 voice cues. Read the [exact captions and timings](../public/play/lines.js). |
| [Trailer](../public/media/trailer.mp4) | A 46-second original orchestral jazz cue, nine newly performed narration cues and the game's practical sounds. |

Final clips were trimmed, levelled and encoded for web playback. Both game scores have edited loop boundaries. The in-game mix has separate music, effects and voice gains with ducking under Mabel's lines. The repository includes the approved assets required to build the film. It excludes private generation state, auditions and discarded takes.

## Film

The [camera](../production/trailer/capture.mjs) records the unmodified browser game at five simulation steps per movie frame. A near miss and a full recovery are performed through keyboard input. The second strip is condensed between shots. The [edit](../production/trailer/edit.mjs) sets the cuts and reframes the camera negative. [The mix](../production/trailer/mix.mjs) places the voice, music and effects. The English [captions](../public/media/trailer.vtt) and [descriptive transcript](../public/media/transcript.html) are available separately.

The [720p web edition](../public/media/trailer-720.mp4) is a two-pass [FFmpeg transcode](../production/trailer/stream.mjs) of the released 1080p trailer. It uses the same cut, AAC audio and WebVTT captions.

## Third-party notices

- [Blood](https://blood-lang.org/) 0.0.24 compiled the simulation. Its WebAssembly runtime carries the [Anomaly MIT notice](../public/licenses/Blood-MIT.txt).
- The local Latin WOFF2 fonts are distributed by [Fontsource](https://fontsource.org/) under the SIL Open Font License 1.1. Each link points to its copyright and license text. [Lilita One](../public/fonts/lilita-one-OFL.txt) is by Juan Montoreano, [Barlow Condensed](../public/fonts/barlow-condensed-OFL.txt) by the Barlow Project Authors, [DM Sans](../public/fonts/dm-sans-OFL.txt) by the DM Sans Project Authors and [Space Mono](../public/fonts/space-mono-OFL.txt) by the Space Mono Project Authors.
- Playwright, Prettier, Node.js, Clang, LLD, FFmpeg and browser binaries are development tools. The playable site ships as static assets. No third-party CDN, ad service, account or online model is needed to play.

## ImageGen prompts

The final prompts follow. Original generation instructions are quoted as production records. The last two reveal the ending.

### Booth illustration

> Use case: illustration-story
>
> Asset type: wide, full-bleed, landscape key art for an original premium indie game and its website. No lettering, no logos.
>
> A wonderfully absurd and tender midcentury airport passport photo booth story. On the RIGHT HALF of a horizontal frame: very close to us an expressive, adorable, lanky young adult golden ochre giraffe with dark chestnut organic spots, small chocolate ossicones with round fuzzy tips, a little dark spiky forelock between, enormous sideways leaf ears with dusty rose inner ears, a large peach cream pillowy muzzle with two dark oval nostrils and a tiny worried straight mouth, long eyelashes and big white oval eyes with black dot pupils glancing dubiously toward the camera. Its head is almost upside down, coming in diagonally from the TOP RIGHT on an impossibly curved spotted neck hooked into an S, against a ribbed warm vermilion velvet photobooth curtain. A cherry-red rubber shutter squeeze bulb dangles on a thin curled black wire near the chin. The very bottom right corner has just the edge of a turquoise metal camera with a large black glass lens pointing back at the animal. The LEFT 48% of the entire composition is clear, softly textured warm butter ivory paper wall with plenty of nearly uniform pale negative space reserved for future type, a narrow overlap of red curtain near center. Big bold graphic silhouette and strong crop. Charming hand-inked gouache and screenprint storybook illustration, 1950s European travel poster, sophisticated flat chunky shapes with real brayer ink grain and delightfully imperfect edges, confident deep dark plum line details and expressive deadpan comedic timing. Saturated warm tomato, oxblood, egg yolk, bone white, mint turquoise. Rich but restrained. No gradients, no 3D, no lettering, no border, no watermarks, no other characters. Landscape 16:9.

### Officer Mabel

> Use case: illustration-story
>
> Standalone transparent character illustration, paper cutout, for a vintage mid-century travel poster game. Match the warm grainy screen print rendering, hand-drawn dark plum linework, bold forms, misregistered ink edges and brayer speckle of the supplied illustration. A different character in the same world: Officer Mabel, a short, plump elderly blue-grey female PIGEON passport officer seen from the waist up. Three-quarter view facing the viewer's left. Her head has a crown of short dusty grey tufts, two keen white eyes with very tiny black dot pupils glancing up to the left over round black wire spectacles worn low, arched eyebrows, and a short pointed ochre beak. She wears a smart dark petrol-blue peaked cap with a little round gold star badge, a matching jacket with gold buttons, and a bright orange-red cravat. She has a gently amused deadpan expression. One blue feathered wing raised in a little wave, the other holding a wood-handled rubber stamp. Round, endearing and very precise. Large iconic simple shapes. The cutout is isolated, centered, all edges fully in picture, no other elements. Strictly transparent background. No giraffe, no counter, no text, no border, no shadow. Square.

### The old passport

> Use case: illustration-story
>
> The supplied illustration is strictly a character and art-style reference. Generate a new intimate, square, long-lost black and white passport photograph from 30 years earlier, a plot point in a tender original game. The portrait is of JUST the mother giraffe on the RIGHT of the reference in her younger years with the same cat-eye glasses, scarf with polka dots and soft forelock, round white eyes with black pupils open, gently glancing down and smiling. Her whole head and a little neck are centered, facing straight ahead in a formal photo-booth headshot against a simple pale grey fabric curtain. Joke: at the bottom edge a much smaller baby giraffe sits on her lap, totally cropped out of the picture except its TWO SMALL sideways ears sticking into the frame and just the fuzzy top of the baby's head and tiny ossicones, no eyes or face visible below. The baby is almost entirely out of the shot. This is an illustrated monochrome old passport photograph. Keep this same boldly stylized ink screen print style, graphic clean chunky shapes and grain, warm sepia silver gelatin ink, nostalgic and worn. No border, text, hands, photographer, other elements, no scene or passport booklet, just the image.

### Reunion

> Use case: illustration-story
>
> Use the supplied cover as a strict character and art style reference for an entirely new illustration. This is the precious reunion photograph in a story about Bev the golden giraffe. Make a horizontal 4:3 image, no border or typography. Two adult giraffes are snuggling their heads and long necks together on the quay of beautiful Bell Island. On the left is the very specific original golden young adult lady giraffe from the reference, same leaf-shaped pink ears, shaggy tufts, eyes, eyelashes, peach pillowy muzzle, dark red spots. She now has an ecstatic wide smile. To her right is her elderly mother, a slightly taller lanky giraffe with a lighter coat, a salt-and-pepper forelock, red cat-eye spectacles, a turquoise scarf with white polka dots tied around her neck, and eyes closed in a kind smile. The two giraffes' long interwoven necks form a subtle heart of negative space between them. They both have their entire heads and long necks visible, all four ears included in the frame, cheeks pressed together. Behind them, a brilliant pale turquoise sky with a tiny scarlet propeller plane and a few jaunty cream clouds, beautiful ultramarine sea, a distant simple red and white lighthouse, and a low warm orange sun. Deep dark plum ink details, confident flat limited palette and brayer grain. This feels like a real hand-pulled vintage lithograph. Tender and very funny, as if the giraffes have just been reunited after a long time. Keep composition clear and simple and large. No letters, camera, curtain, bulb or text.

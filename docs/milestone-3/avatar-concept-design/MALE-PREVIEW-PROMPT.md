# Male preview: M01 Rafael, the prompts

25 December 2026, version 1. **No image has been generated.** This environment has no image-generation tool, so, as the brief allows, this file gives the prompts for an external generator. No SVG or vector drawing stands in for the render.

Rafael's specification is in `CHARACTER-SPECIFICATIONS.md` (M01), and the rules are in `AVATAR-DESIGN-SYSTEM.md`. The style, lighting and backdrop blocks are word for word the same as Isabela's (`FEMALE-PREVIEW-PROMPT.md`), so the two previews come out as one set.

## What to make

| Image        | Shape | Size (minimum; preferred) | File name (`ASSET-NAMING-CONVENTION.md`)         |
| ------------ | ----- | ------------------------- | ------------------------------------------------ |
| A. Portrait  | 4:5   | 1080 × 1350; 2160 × 2700  | `mfg-av_m01-rafael_portrait_preview-cNN_v01.png` |
| B. Full body | 2:3   | 1024 × 1536; 1600 × 2400  | `mfg-av_m01-rafael_fullbody_preview-cNN_v01.png` |

The two chosen images become the **representative male preview**, put side by side on a presentation sheet in layout software. Frames, names and text are added there, not by the generator.

## Prompt A: portrait (4:5)

```text
Premium semi-realistic stylized 3D character render, high-end real-time character quality. Natural adult human proportions with subtly refined, clean sculpted forms. Physically based materials: realistic skin with gentle subsurface scattering and restrained pore detail, hair as defined sculpted locks with fine strand detail at the edges, realistic fabric drape and sheen. Polished, rich colour. Elegant, attractive, confident and mature.

Rafael, an invented 31-year-old Brazilian man of mixed heritage, clearly an adult, with an athletic build and natural proportions, not bulky. Square-oval face with a strong, defined jaw; dark-brown almond-shaped eyes, slightly deep-set; thick, straight dark eyebrows; a straight nose with a slight bump at the bridge; medium-full lips; a squared chin. A neatly trimmed short full beard, shaped cleanly at the cheek line. Medium warm morena skin: a medium warm tan. Short dark-brown, almost black hair: a textured, swept-up crop on top with a low skin fade at the sides. A warm, confident expression with a relaxed half-smile that creases slightly on the left side, looking directly at the camera.

He wears a black silk-blend shirt with the collar open by two buttons, a soft sheen on the fabric.

Head-and-shoulders portrait framed from mid-chest up, the body turned slightly toward the light, the face toward the camera, centred, the top of the hair a little below the top edge, the eyes about 40 percent down from the top. 85 mm lens look at eye level, sharp focus on the eyes, gentle depth of field. Vertical 4:5 image.

Consistent premium studio lighting: a large soft warm key light from the upper left (about 45 degrees to the side and 35 degrees above), a gentle neutral fill from the front right at about one third of the key's strength, and a subtle champagne-gold rim light from behind that separates the hair and shoulders from the dark background. Soft natural shadows, a clear catchlight in both eyes, rich but true colour, no coloured gels.

Seamless studio backdrop in a deep wine-to-black gradient (dark burgundy #2b0a12 fading to near-black #170509), clean and empty, no props, no frame, no text.
```

## Prompt B: full body (2:3)

```text
Premium semi-realistic stylized 3D character render, high-end real-time character quality. Natural adult human proportions with subtly refined, clean sculpted forms. Physically based materials: realistic skin with gentle subsurface scattering and restrained pore detail, hair as defined sculpted locks with fine strand detail at the edges, realistic fabric drape and sheen. Polished, rich colour. Elegant, attractive, confident and mature.

Rafael, an invented 31-year-old Brazilian man of mixed heritage, clearly an adult, 1.82 m tall with an athletic build and natural proportions, not bulky, about seven and three-quarter heads tall. Square-oval face with a strong, defined jaw; dark-brown almond-shaped eyes, slightly deep-set; thick, straight dark eyebrows; a straight nose with a slight bump at the bridge; medium-full lips; a squared chin. A neatly trimmed short full beard, shaped cleanly at the cheek line. Medium warm morena skin: a medium warm tan. Short dark-brown, almost black hair: a textured, swept-up crop on top with a low skin fade at the sides. A warm, confident expression with a relaxed half-smile, looking at the camera.

He wears a black silk-blend shirt with the collar open by two buttons, the sleeves down and cuffed; slim black tailored trousers; a black leather belt with a small gold buckle; black leather loafers; and a gold watch with a burgundy dial on his left wrist.

Full-body shot from the top of the head to the shoes, with a small margin above the head and below the feet, the figure filling about 90 percent of the image height, centred. Neutral standing pose: upright and relaxed, the weight very slightly on one leg, his right hand resting lightly in his trouser pocket, his left arm relaxed at his side with the watch visible, the head level, facing the camera. Camera at chest height, 50 mm lens look, no wide-angle distortion, a soft pool of warm light on the floor under his feet. Vertical 2:3 image.

Consistent premium studio lighting: a large soft warm key light from the upper left (about 45 degrees to the side and 35 degrees above), a gentle neutral fill from the front right at about one third of the key's strength, and a subtle champagne-gold rim light from behind that separates the hair and shoulders from the dark background. Soft natural shadows, a clear catchlight in both eyes, rich but true colour, no coloured gels.

Seamless studio backdrop in a deep wine-to-black gradient (dark burgundy #2b0a12 fading to near-black #170509), clean and empty, no props, no frame, no text.
```

## Negative prompt

Paste it into the tool's negative-prompt box, if it has one:

```text
child, teenager, young-looking, baby face, childlike proportions, enlarged eyes, oversized eyes, chibi, cartoon, anime, caricature, mascot, flat vector, low poly, photograph, photorealistic photo, plastic or waxy skin, heavy retouching, uncanny, distorted face, asymmetric eyes, mismatched eyes, wide toothy grin, smirk, extra fingers, missing fingers, deformed hands, extra limbs, cropped head, cropped feet, both hands in pockets, leaning, twisted pose, sexualized pose, bare chest, shirt open past two buttons, bodybuilder, exaggerated muscles, exaggerated body proportions, tie, blazer, celebrity likeness, real person, text, letters, name label, watermark, logo, signature, frame, border, ornament, busy background, props, other people
```

**If the tool has no negative-prompt box,** add this sentence to the end of the prompt:

> _Avoid: anything childlike or young-looking, enlarged eyes, cartoon or anime style, a photograph, plastic skin, a wide toothy grin, deformed hands, both hands in pockets, a bare chest or a shirt open past two buttons, exaggerated muscles, a tie or blazer, any text, frame, logo or watermark, props or other people._

## A shorter version, for tools with a short prompt limit

```text
Premium semi-realistic stylized 3D character render of Rafael, an invented 31-year-old Brazilian man, clearly adult, athletic not bulky: square-oval face, strong jaw, neatly trimmed short full beard, slightly deep-set dark-brown eyes, thick straight brows, slight bump on the nose bridge, medium warm tan skin, short textured dark crop with a low fade. Black silk-blend shirt open two buttons. Warm confident half-smile. [Portrait: head and shoulders, 4:5.] [Full body: slim black trousers, black loafers, gold watch with burgundy dial, neutral standing pose, right hand in pocket, 2:3.] Soft warm key light from upper left, champagne-gold rim light, deep wine-to-black studio backdrop, no text.
```

Keep only the bracket for the view you are making.

## How to make it consistent

The same procedure as Isabela's:

1. **Portrait first.** Make 4–8 candidates with Prompt A and pick one.
2. **Full body from that face.** Give the chosen portrait as a reference image if the tool allows it, keep the seed if it can be fixed, and make 4–8 candidates with Prompt B.
3. **Choose a matching pair.** Same face, beard, hair and skin tone in both.
4. **Record** the tool, model version, prompt version (`M01-v1`), seed, settings, date and candidates in the manifest.
5. **Check the licence** before any use beyond internal review.

**To make the two previews a set,** generate Isabela and Rafael with the same tool and model version and the same settings. Compare them side by side before choosing: the light, backdrop and level of stylization must match.

## Acceptance checks, Rafael's own

On top of the design system's checklist (section 14):

- [ ] **Face:** a strong square jaw under a short, neat full beard; slightly deep-set dark-brown eyes; the small bump on the nose bridge; the half-smile creasing on the left.
- [ ] **Hair:** a short textured crop swept up on top, a low fade at the sides. Not reference 03's tall lift.
- [ ] **Shirt:** black silk-blend, open by **two buttons at most**, no chest on show. No tie, no blazer: the all-black look the client chose in both references.
- [ ] **Full body:** slim black trousers, black belt with a small gold buckle, black loafers. The **gold watch with a burgundy dial** visible on his left wrist.
- [ ] **Pose:** neutral standing, **one** hand in a pocket (the right), the other relaxed. Not the references' two hands in pockets.
- [ ] **Build:** athletic but natural. Not bulky.
- [ ] **Expression:** a warm half-smile. Not reference 03's wide grin.
- [ ] **Reads as about 31,** clearly an adult.

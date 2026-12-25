# Male preview, version 2: M01 Rafael, re-rendered from the approved concept

25 December 2026. Version 1 (`MALE-PREVIEW-PROMPT.md`) produced the image the client agreed with, as the owner reported on 25 Dec. Written confirmation on the agreed platform is pending. The image is saved as `previews/mfg-av_m01-rafael_sheet_preview_v01.png`, with its two views cropped out beside it.

**What version 2 is for:** to re-render that same Rafael as **two separate full-size images**, because the app and a future 3D artist need them. The approved sheet has both views on one 1024 × 1536 canvas, about 512 px wide each, and the app's file needs at least 640 × 800.

## What changes from the approved image, and what doesn't

| Item                                                                                                               | Approved image (v1)                              | Version 2                                                      | Why                                                                                                             |
| ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------ | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Format                                                                                                             | Both views on one canvas, about 512 px wide each | Two separate images: portrait 4:5 and full body 2:3, full size | The app's file and the 3D brief                                                                                 |
| **The shirt's opening**                                                                                            | Open past two buttons, deeply in the portrait    | Open by two buttons only; the chest stays covered              | The store limit in the design system, section 8. **Confirm with the client:** they agreed to the image as it is |
| Build                                                                                                              | More muscular than the original specification    | **Kept as approved**                                           | The client agreed with it. The specification is updated to match                                                |
| Face, beard, hair, skin, black shirt with turned-back cuffs, trousers, belt, loafers, watch, pose, light, backdrop | —                                                | **Unchanged:** described as they appear in the approved image  | The client agreed with them                                                                                     |

## How to make it

1. **Use the same tool and model as version 1,** with the same settings. Use the same tool as for Isabela too, so the two stay a set.
2. **Give the approved image as a reference,** at moderate-to-high strength:
   - for the portrait, `previews/mfg-av_m01-rafael_portrait_preview_v01.png`;
   - for the full body, `previews/mfg-av_m01-rafael_fullbody_preview_v01.png`.
3. Paste the prompt, set the shape (4:5 or 2:3) and the largest size the tool offers, and make 4–8 candidates.
4. **Pick the one closest to the approved face.** If the face drifts, re-roll rather than retouch.
5. Save it as `mfg-av_m01-rafael_portrait_preview_v02.png` or `mfg-av_m01-rafael_fullbody_preview_v02.png` in `previews/`, and fill in the tool, model, seed and settings in `manifest.json`.

## Prompt A2: portrait (4:5, at least 1080 × 1350)

```text
Premium semi-realistic stylized 3D character render, high-end real-time character quality. Natural adult human proportions with subtly refined, clean sculpted forms. Physically based materials: realistic skin with gentle subsurface scattering and restrained pore detail, hair as defined sculpted locks with fine strand detail at the edges, realistic fabric drape and sheen. Polished, rich colour. Elegant, attractive, confident and mature.

Rafael, an invented 31-year-old Brazilian man of mixed heritage, clearly an adult, with a fit, muscular athletic build and natural proportions. Square face with a strong, defined jaw and high cheekbones; dark-brown eyes; thick, straight dark eyebrows; a straight nose; medium-full lips. A full beard trimmed short and neatly shaped at the cheek line, with a defined moustache and a few faint grey hairs at the chin. Medium warm morena skin: a medium warm tan. Short dark-brown, almost black hair: a textured crop with a slight wave on top and a low skin fade at the sides. A warm, confident expression with a relaxed closed-mouth half-smile, looking directly at the camera.

He wears a black shirt with a soft matte sheen, open at the collar by two buttons only, so the chest stays covered.

Head-and-shoulders portrait framed from mid-chest up, the body turned slightly toward the light, the face toward the camera, centred, the top of the hair a little below the top edge, the eyes about 40 percent down from the top. 85 mm lens look at eye level, sharp focus on the eyes, gentle depth of field. A single image, vertical 4:5.

Consistent premium studio lighting: a large soft warm key light from the upper left (about 45 degrees to the side and 35 degrees above), a gentle neutral fill from the front right at about one third of the key's strength, and a subtle champagne-gold rim light from behind that separates the hair and shoulders from the dark background. Soft natural shadows, a clear catchlight in both eyes, rich but true colour, no coloured gels.

Seamless studio backdrop in a deep wine-to-black gradient (dark burgundy #2b0a12 fading to near-black #170509), clean and empty, no props, no frame, no text.
```

## Prompt B2: full body (2:3, at least 1024 × 1536; 1600 × 2400 preferred)

```text
Premium semi-realistic stylized 3D character render, high-end real-time character quality. Natural adult human proportions with subtly refined, clean sculpted forms. Physically based materials: realistic skin with gentle subsurface scattering and restrained pore detail, hair as defined sculpted locks with fine strand detail at the edges, realistic fabric drape and sheen. Polished, rich colour. Elegant, attractive, confident and mature.

Rafael, an invented 31-year-old Brazilian man of mixed heritage, clearly an adult, 1.82 m tall with a fit, muscular athletic build and natural proportions. Square face with a strong, defined jaw; dark-brown eyes; thick, straight dark eyebrows; a straight nose. A full beard trimmed short and neatly shaped, with a defined moustache. Medium warm morena skin: a medium warm tan. Short dark-brown, almost black hair: a textured crop with a slight wave on top and a low skin fade at the sides. A warm, confident expression with a relaxed closed-mouth half-smile, looking at the camera.

He wears a black shirt with a soft matte sheen, open at the collar by two buttons only so the chest stays covered, the cuffs turned back once at the wrists; slim black tailored trousers; a black leather belt with a gold buckle; black leather penny loafers; and a gold watch with a burgundy dial on his left wrist.

Full-body shot from the top of the head to the shoes, with a small margin above the head and below the feet, the figure filling about 90 percent of the image height, centred. Neutral standing pose: upright and relaxed, the weight very slightly on one leg, his right hand resting in his trouser pocket, his left arm relaxed at his side with the watch visible, the head level, facing the camera. Camera at chest height, 50 mm lens look, no wide-angle distortion, a soft pool of warm light on the floor under his feet. A single image, vertical 2:3.

Consistent premium studio lighting: a large soft warm key light from the upper left (about 45 degrees to the side and 35 degrees above), a gentle neutral fill from the front right at about one third of the key's strength, and a subtle champagne-gold rim light from behind that separates the hair and shoulders from the dark background. Soft natural shadows, a clear catchlight in both eyes, rich but true colour, no coloured gels.

Seamless studio backdrop in a deep wine-to-black gradient (dark burgundy #2b0a12 fading to near-black #170509), clean and empty, no props, no frame, no text.
```

## Negative prompt, version 2

```text
child, teenager, young-looking, baby face, childlike proportions, enlarged eyes, chibi, cartoon, anime, caricature, flat vector, low poly, plastic or waxy skin, uncanny, distorted face, asymmetric eyes, wide toothy grin, smirk, extra fingers, missing fingers, deformed hands, extra limbs, cropped head, cropped feet, both hands in pockets, leaning, sexualized pose, bare chest, exposed chest, shirt open to the chest, unbuttoned shirt, bodybuilder, exaggerated muscles, exaggerated body proportions, tie, blazer, celebrity likeness, real person, split screen, diptych, two panels, collage, multiple views, divider line, text, letters, name label, watermark, logo, frame, border, busy background, props, other people
```

**If the tool has no negative-prompt box,** add:

> _Avoid: anything childlike, cartoon or anime style, deformed hands, both hands in pockets, a bare or exposed chest or a shirt open past two buttons, bodybuilder muscles, a tie or blazer, a split screen or several panels, any text, frame, logo or watermark, props or other people._

## Acceptance checks, version 2

- [ ] **The same Rafael as the approved image:** face, beard, moustache, hair and skin tone. Compare side by side with the v1 crop.
- [ ] **The shirt** is open by two buttons at most, the chest covered, in **both** views.
- [ ] **The build** matches the approved image: muscular, no bulkier.
- [ ] **One image per file,** at the full size asked for. No split screen.
- [ ] **Everything else as approved:** turned-back cuffs, black trousers, belt with a gold buckle, penny loafers, the burgundy-dial watch on his left wrist, the right hand in his pocket, the light and the backdrop.

## If the client later wants a less photographic look

As for Isabela (`FEMALE-PREVIEW-PROMPT-V2.md`, last section):

1. Replace the first paragraph of each prompt with the "clearly a 3D character and not a photograph" paragraph given there.
2. Add `photograph, photorealistic, visible skin pores` to the negative prompt.

# Female preview, version 2: F01 Isabela, re-rendered from the approved concept

25 December 2026. Version 1 (`FEMALE-PREVIEW-PROMPT.md`) produced the image the client agreed with, as the owner reported on 25 Dec. Written confirmation on the agreed platform is pending. The image is saved as `previews/mfg-av_f01-isabela_sheet_preview_v01.png`, with its two views cropped out beside it.

**What version 2 is for:** to re-render that same Isabela as **two separate full-size images**, because the app and a future 3D artist need them. The approved sheet has both views on one 1024 × 1536 canvas, about 512 px wide each, and the app's file needs at least 640 × 800.

## What changes from the approved image, and what doesn't

| Item                                                                                              | Approved image (v1)                                         | Version 2                                                       | Why                                                                                                             |
| ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Format                                                                                            | Both views on one canvas, about 512 px wide each            | Two separate images: portrait 4:5 and full body 2:3, full size  | The app's file and the 3D brief                                                                                 |
| **The slit**                                                                                      | Opens well above mid-thigh, almost to the hip               | Opens from mid-thigh down; the hip and upper thigh stay covered | The store limit in the design system, section 8. **Confirm with the client:** they agreed to the image as it is |
| The strap                                                                                         | As far as I can see, on opposite shoulders in the two views | Over her **right** shoulder in both (as in the full body)       | One consistent gown                                                                                             |
| Face, hair, skin, makeup, gown colour and draping, earrings, bangle, heels, pose, light, backdrop | —                                                           | **Unchanged:** described as they appear in the approved image   | The client agreed with them                                                                                     |

## How to make it

1. **Use the same tool and model as version 1,** with the same settings.
2. **Give the approved image as a reference** (the tool's image prompt, or a character or face reference), at moderate-to-high strength, so the face and hair stay the same:
   - for the portrait, `previews/mfg-av_f01-isabela_portrait_preview_v01.png`;
   - for the full body, `previews/mfg-av_f01-isabela_fullbody_preview_v01.png`.
3. Paste the prompt, set the shape (4:5 or 2:3) and the largest size the tool offers, and make 4–8 candidates.
4. **Pick the one closest to the approved face.** If the face drifts, re-roll rather than retouch.
5. Save the chosen image as `mfg-av_f01-isabela_portrait_preview_v02.png` or `mfg-av_f01-isabela_fullbody_preview_v02.png` in `previews/`. Fill in the tool, model, seed and settings in `manifest.json`, which also needs them for version 1.

## Prompt A2: portrait (4:5, at least 1080 × 1350)

```text
Premium semi-realistic stylized 3D character render, high-end real-time character quality. Natural adult human proportions with subtly refined, clean sculpted forms. Physically based materials: realistic skin with gentle subsurface scattering and restrained pore detail, hair as defined sculpted locks with fine strand detail at the edges, realistic fabric drape and sheen. Polished, rich colour. Elegant, attractive, confident and mature.

Isabela, an invented 28-year-old Brazilian woman of mixed heritage, clearly an adult, with a slim hourglass figure and natural proportions. Soft oval face with high, defined cheekbones; almond-shaped warm brown eyes; full, defined dark eyebrows; a straight nose with a softly rounded tip; full lips with a defined cupid's bow in a warm rose-ruby lipstick; a gently tapered chin. Light morena skin: a light warm tan with olive undertones. Long, voluminous dark-brown hair with soft chestnut highlights, in loose glossy waves falling past the shoulder blades, side-parted with lift at the crown. Soft natural makeup with defined lashes. A warm, confident expression with a soft closed-mouth smile, looking directly at the camera.

She wears a ruby-red satin one-shoulder evening gown (colour #a3172f) with a fitted bodice that fully covers the bust; the single strap is over her right shoulder and her left shoulder is bare; liquid satin highlights along the folds. Medium gold hoop earrings.

Head-and-shoulders portrait framed from mid-chest up, the body turned slightly toward the light, the face toward the camera, centred, the top of the hair a little below the top edge, the eyes about 40 percent down from the top. 85 mm lens look at eye level, sharp focus on the eyes, gentle depth of field. A single image, vertical 4:5.

Consistent premium studio lighting: a large soft warm key light from the upper left (about 45 degrees to the side and 35 degrees above), a gentle neutral fill from the front right at about one third of the key's strength, and a subtle champagne-gold rim light from behind that separates the hair and shoulders from the dark background. Soft natural shadows, a clear catchlight in both eyes, rich but true colour, no coloured gels.

Seamless studio backdrop in a deep wine-to-black gradient (dark burgundy #2b0a12 fading to near-black #170509), clean and empty, no props, no frame, no text.
```

## Prompt B2: full body (2:3, at least 1024 × 1536; 1600 × 2400 preferred)

```text
Premium semi-realistic stylized 3D character render, high-end real-time character quality. Natural adult human proportions with subtly refined, clean sculpted forms. Physically based materials: realistic skin with gentle subsurface scattering and restrained pore detail, hair as defined sculpted locks with fine strand detail at the edges, realistic fabric drape and sheen. Polished, rich colour. Elegant, attractive, confident and mature.

Isabela, an invented 28-year-old Brazilian woman of mixed heritage, clearly an adult, 1.68 m tall with a slim hourglass figure and natural proportions. Soft oval face with high, defined cheekbones; almond-shaped warm brown eyes; full, defined dark eyebrows; a straight nose with a softly rounded tip; full lips with a defined cupid's bow in a warm rose-ruby lipstick. Light morena skin: a light warm tan with olive undertones. Long, voluminous dark-brown hair with soft chestnut highlights, in loose glossy waves falling past the shoulder blades, side-parted. A warm, confident expression with a soft closed-mouth smile, looking at the camera.

She wears a floor-length ruby-red satin one-shoulder evening gown (colour #a3172f): a fitted bodice that fully covers the bust, the single strap over her right shoulder with her left shoulder bare, soft gathered draping at her left hip, and a side slit on her left leg that opens only from mid-thigh down, so the hip and upper thigh stay covered by the satin; liquid satin highlights along the folds. Black strappy heels with a thin gold ankle strap. Medium gold hoop earrings and a slim gold bangle on her left wrist.

Full-body shot from the top of the head to the shoes, with a small margin above the head and below the feet, the figure filling about 90 percent of the image height, centred. Neutral standing pose: upright and relaxed, the weight very slightly on one leg, both arms relaxed at her sides with natural, visible hands, the head level, facing the camera. Camera at chest height, 50 mm lens look, no wide-angle distortion, a soft pool of warm light on the floor under her feet. A single image, vertical 2:3.

Consistent premium studio lighting: a large soft warm key light from the upper left (about 45 degrees to the side and 35 degrees above), a gentle neutral fill from the front right at about one third of the key's strength, and a subtle champagne-gold rim light from behind that separates the hair and shoulders from the dark background. Soft natural shadows, a clear catchlight in both eyes, rich but true colour, no coloured gels.

Seamless studio backdrop in a deep wine-to-black gradient (dark burgundy #2b0a12 fading to near-black #170509), clean and empty, no props, no frame, no text.
```

## Negative prompt, version 2

```text
child, teenager, young-looking, baby face, childlike proportions, enlarged eyes, chibi, cartoon, anime, caricature, flat vector, low poly, plastic or waxy skin, uncanny, distorted face, asymmetric eyes, wide toothy grin, pouting, extra fingers, missing fingers, deformed hands, extra limbs, cropped head, cropped feet, hand on hip, fashion pose, leaning, sexualized pose, cleavage, plunging neckline, thigh-high slit, slit to the hip, exposed hip, see-through fabric, sheer fabric, lingerie, nudity, exaggerated body proportions, celebrity likeness, real person, split screen, diptych, two panels, collage, multiple views, divider line, text, letters, name label, watermark, logo, frame, border, busy background, props, other people
```

**If the tool has no negative-prompt box,** add:

> _Avoid: anything childlike, cartoon or anime style, deformed hands, a hand on the hip, cleavage, a slit above mid-thigh or an exposed hip, sheer fabric, a split screen or several panels, any text, frame, logo or watermark, props or other people._

## Acceptance checks, version 2

- [ ] **The same Isabela as the approved image:** face, eyes, brows, lips, skin tone, hair colour, highlights and waves. Compare side by side with the v1 crop.
- [ ] **The gown:** the strap over her right shoulder, the left shoulder bare, in **both** views.
- [ ] **The slit** starts at mid-thigh or lower; the hip and upper thigh are covered.
- [ ] **One image per file,** at the full size asked for. No split screen.
- [ ] **Everything else as approved:** hoops, the left-wrist bangle, black heels with gold straps, the neutral pose, the light and the backdrop.

## If the client later wants a less photographic look

The approved image is closer to a photograph than the brief's "semi-realistic stylized 3D". In a dating app, a photo-like avatar can be mistaken for a real person's photo (`AVATAR-DESIGN-SYSTEM.md`, section 15). If the client prefers a look that reads clearly as a 3D character:

1. Replace the first paragraph of each prompt with this one:

   > _Premium semi-realistic stylized 3D character render, clearly a 3D character and not a photograph: natural adult proportions with subtly simplified, smoothly sculpted forms, softly stylized skin with minimal pore detail, hair as cleanly sculpted locks, polished rich colour, the finish of a high-end animated feature made for adults. Elegant, attractive, confident and mature._

2. Add `photograph, photorealistic, visible skin pores` to the negative prompt.
3. Keep everything else the same.

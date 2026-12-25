# M04 Lucas: the prompts

25 December 2026, version 1, in the style the client approved ("implement these style for avatar concepts", relayed by the owner on 25 Dec). The specification is in `../CHARACTER-SPECIFICATIONS.md` (M04). How to make the images, and how to keep them matching Isabela and Rafael, is in `../CAST-PROMPTS.md`. Proposed app slot: `indie`.

**No image has been generated:** this environment has no image-generation tool.

| Image        | Shape | Size (minimum; preferred) | File name                                       |
| ------------ | ----- | ------------------------- | ----------------------------------------------- |
| A. Portrait  | 4:5   | 1080 × 1350; 2160 × 2700  | `mfg-av_m04-lucas_portrait_preview-cNN_v01.png` |
| B. Full body | 2:3   | 1024 × 1536; 1600 × 2400  | `mfg-av_m04-lucas_fullbody_preview-cNN_v01.png` |

## Prompt A: portrait (4:5)

```text
Premium semi-realistic stylized 3D character render, high-end real-time character quality. Natural adult human proportions with subtly refined, clean sculpted forms. Physically based materials: realistic skin with gentle subsurface scattering and restrained pore detail, hair as defined sculpted locks with fine strand detail at the edges, realistic fabric drape and sheen. Polished, rich colour. Elegant, attractive, confident and mature.

Lucas, an invented 33-year-old Brazilian man of Central European descent, clearly an adult, with an athletic build and natural proportions. An oval face with a strong brow ridge; blue-grey eyes; copper eyebrows; a straight, slightly broad nose; medium lips. Fair warm skin with faint freckles on the cheeks. Tousled auburn hair, medium length on top and shorter at the sides. A full copper-red beard trimmed to about one and a half centimetres. A warm, easygoing expression with a relaxed closed-mouth smile, looking directly at the camera.

He wears a burgundy wool overshirt (colour #6f1024) worn open like a light jacket over a black henley with the top button open.

Head-and-shoulders portrait framed from mid-chest up, the body turned slightly toward the light, the face toward the camera, centred, the top of the hair a little below the top edge, the eyes about 40 percent down from the top. 85 mm lens look at eye level, sharp focus on the eyes, gentle depth of field. A single image, vertical 4:5.

Consistent premium studio lighting: a large soft warm key light from the upper left (about 45 degrees to the side and 35 degrees above), a gentle neutral fill from the front right at about one third of the key's strength, and a subtle champagne-gold rim light from behind that separates the hair and shoulders from the dark background. Soft natural shadows, a clear catchlight in both eyes, rich but true colour, no coloured gels.

Seamless studio backdrop in a deep wine-to-black gradient (dark burgundy #2b0a12 fading to near-black #170509), clean and empty, no props, no frame, no text.
```

## Prompt B: full body (2:3)

```text
Premium semi-realistic stylized 3D character render, high-end real-time character quality. Natural adult human proportions with subtly refined, clean sculpted forms. Physically based materials: realistic skin with gentle subsurface scattering and restrained pore detail, hair as defined sculpted locks with fine strand detail at the edges, realistic fabric drape and sheen. Polished, rich colour. Elegant, attractive, confident and mature.

Lucas, an invented 33-year-old Brazilian man of Central European descent, clearly an adult, 1.84 m tall with an athletic build and natural proportions. An oval face with a strong brow ridge; blue-grey eyes; copper eyebrows; a straight, slightly broad nose; medium lips. Fair warm skin with faint freckles on the cheeks. Tousled auburn hair, medium length on top and shorter at the sides. A full copper-red beard trimmed to about one and a half centimetres. A warm, easygoing expression with a relaxed closed-mouth smile, looking at the camera.

He wears a burgundy wool overshirt (colour #6f1024) worn open like a light jacket over a black henley with the top button open; black slim tailored trousers; black Chelsea boots; a gold ring.

Full-body shot from the top of the head to the shoes, with a small margin above the head and below the feet, the figure filling about 90 percent of the image height, centred. Neutral standing pose: upright and relaxed, the weight very slightly on one leg, his left hand resting lightly in his trouser pocket, his right arm relaxed at his side, the head level, facing the camera. Camera at chest height, 50 mm lens look, no wide-angle distortion, a soft pool of warm light on the floor under his feet. A single image, vertical 2:3.

Consistent premium studio lighting: a large soft warm key light from the upper left (about 45 degrees to the side and 35 degrees above), a gentle neutral fill from the front right at about one third of the key's strength, and a subtle champagne-gold rim light from behind that separates the hair and shoulders from the dark background. Soft natural shadows, a clear catchlight in both eyes, rich but true colour, no coloured gels.

Seamless studio backdrop in a deep wine-to-black gradient (dark burgundy #2b0a12 fading to near-black #170509), clean and empty, no props, no frame, no text.
```

## Negative prompt

```text
child, teenager, young-looking, baby face, childlike proportions, enlarged eyes, chibi, cartoon, anime, caricature, flat vector, low poly, plastic or waxy skin, uncanny, distorted face, asymmetric eyes, wide toothy grin, pouting, extra fingers, missing fingers, deformed hands, extra limbs, cropped head, cropped feet, hand on hip, fashion pose, leaning, sexualized pose, see-through fabric, sheer fabric, lingerie, nudity, exaggerated body proportions, celebrity likeness, real person, split screen, diptych, two panels, collage, multiple views, divider line, text, letters, name label, watermark, logo, frame, border, busy background, props, other people, bare chest, exposed chest, shirt open to the chest, bodybuilder, exaggerated muscles, beanie, hat, plaid, flannel, lumberjack
```

If the tool has no negative-prompt box, end the prompt with: _"Avoid: anything childlike, cartoon or anime style, deformed hands, a fashion pose, a bare or exposed chest, sheer fabric, a split screen or several panels, any text, frame, logo or watermark, props or other people."_

## Lucas's own checks

On top of the design system's checklist (`../AVATAR-DESIGN-SYSTEM.md`, section 14) and the match with Isabela and Rafael (`../CAST-PROMPTS.md`):

- [ ] Tousled auburn hair; full copper-red beard
- [ ] Blue-grey eyes; strong brow ridge; faint freckles
- [ ] Burgundy wool overshirt open over a black henley, black trousers, Chelsea boots
- [ ] One hand in a pocket (the left)
- [ ] Looks like **no other character** in the cast, Isabela and Rafael included.

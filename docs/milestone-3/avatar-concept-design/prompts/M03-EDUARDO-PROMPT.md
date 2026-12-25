# M03 Eduardo: the prompts

25 December 2026, version 1, in the style the client approved ("implement these style for avatar concepts", relayed by the owner on 25 Dec). The specification is in `../CHARACTER-SPECIFICATIONS.md` (M03). How to make the images, and how to keep them matching Isabela and Rafael, is in `../CAST-PROMPTS.md`. Proposed app slot: `frost`.

**No image has been generated:** this environment has no image-generation tool.

| Image        | Shape | Size (minimum; preferred) | File name                                         |
| ------------ | ----- | ------------------------- | ------------------------------------------------- |
| A. Portrait  | 4:5   | 1080 × 1350; 2160 × 2700  | `mfg-av_m03-eduardo_portrait_preview-cNN_v01.png` |
| B. Full body | 2:3   | 1024 × 1536; 1600 × 2400  | `mfg-av_m03-eduardo_fullbody_preview-cNN_v01.png` |

## Prompt A: portrait (4:5)

```text
Premium semi-realistic stylized 3D character render, high-end real-time character quality. Natural adult human proportions with subtly refined, clean sculpted forms. Physically based materials: realistic skin with gentle subsurface scattering and restrained pore detail, hair as defined sculpted locks with fine strand detail at the edges, realistic fabric drape and sheen. Polished, rich colour. Elegant, attractive, confident and mature.

Eduardo, an invented 46-year-old Brazilian man of Iberian descent, clearly a mature adult, lean, with natural proportions. A long rectangular face; grey-green eyes with smile lines; salt-and-pepper eyebrows; a long, slightly aquiline nose; thin-to-medium lips; a defined chin; natural lines on the forehead and around the eyes. Light olive skin. Salt-and-pepper hair, medium-short, swept back with natural volume. A groomed salt-and-pepper moustache with light stubble. Thin round gold-rimmed glasses. A refined, quietly playful expression with a slight closed-mouth smile, looking directly at the camera.

He wears a charcoal-black double-breasted suit jacket with peak lapels over an ivory shirt with an open collar, and a burgundy silk pocket square.

Head-and-shoulders portrait framed from mid-chest up, the body turned slightly toward the light, the face toward the camera, centred, the top of the hair a little below the top edge, the eyes about 40 percent down from the top. 85 mm lens look at eye level, sharp focus on the eyes, gentle depth of field. A single image, vertical 4:5.

Consistent premium studio lighting: a large soft warm key light from the upper left (about 45 degrees to the side and 35 degrees above), a gentle neutral fill from the front right at about one third of the key's strength, and a subtle champagne-gold rim light from behind that separates the hair and shoulders from the dark background. Soft natural shadows, a clear catchlight in both eyes, rich but true colour, no coloured gels.

Seamless studio backdrop in a deep wine-to-black gradient (dark burgundy #2b0a12 fading to near-black #170509), clean and empty, no props, no frame, no text.
```

## Prompt B: full body (2:3)

```text
Premium semi-realistic stylized 3D character render, high-end real-time character quality. Natural adult human proportions with subtly refined, clean sculpted forms. Physically based materials: realistic skin with gentle subsurface scattering and restrained pore detail, hair as defined sculpted locks with fine strand detail at the edges, realistic fabric drape and sheen. Polished, rich colour. Elegant, attractive, confident and mature.

Eduardo, an invented 46-year-old Brazilian man of Iberian descent, clearly a mature adult, 1.79 m tall and lean, with natural proportions. A long rectangular face; grey-green eyes with smile lines; salt-and-pepper eyebrows; a long, slightly aquiline nose; thin-to-medium lips; a defined chin; natural lines on the forehead and around the eyes. Light olive skin. Salt-and-pepper hair, medium-short, swept back with natural volume. A groomed salt-and-pepper moustache with light stubble. Thin round gold-rimmed glasses. A refined, quietly playful expression with a slight closed-mouth smile, looking at the camera.

He wears a charcoal-black double-breasted suit with peak lapels over an ivory shirt with an open collar, a burgundy silk pocket square, gold cufflinks and black oxford shoes.

Full-body shot from the top of the head to the shoes, with a small margin above the head and below the feet, the figure filling about 90 percent of the image height, centred. Neutral standing pose: upright and relaxed, the weight very slightly on one leg, both arms relaxed at his sides with natural, visible hands, the head level, facing the camera. Camera at chest height, 50 mm lens look, no wide-angle distortion, a soft pool of warm light on the floor under his feet. A single image, vertical 2:3.

Consistent premium studio lighting: a large soft warm key light from the upper left (about 45 degrees to the side and 35 degrees above), a gentle neutral fill from the front right at about one third of the key's strength, and a subtle champagne-gold rim light from behind that separates the hair and shoulders from the dark background. Soft natural shadows, a clear catchlight in both eyes, rich but true colour, no coloured gels.

Seamless studio backdrop in a deep wine-to-black gradient (dark burgundy #2b0a12 fading to near-black #170509), clean and empty, no props, no frame, no text.
```

## Negative prompt

```text
child, teenager, young-looking, baby face, childlike proportions, enlarged eyes, chibi, cartoon, anime, caricature, flat vector, low poly, plastic or waxy skin, uncanny, distorted face, asymmetric eyes, wide toothy grin, pouting, extra fingers, missing fingers, deformed hands, extra limbs, cropped head, cropped feet, hand on hip, fashion pose, leaning, sexualized pose, see-through fabric, sheer fabric, lingerie, nudity, exaggerated body proportions, celebrity likeness, real person, split screen, diptych, two panels, collage, multiple views, divider line, text, letters, name label, watermark, logo, frame, border, busy background, props, other people, bare chest, exposed chest, shirt open to the chest, bodybuilder, exaggerated muscles, tie, bow tie, airbrushed wrinkle-free skin, looks younger than 40, full beard
```

If the tool has no negative-prompt box, end the prompt with: _"Avoid: anything childlike, cartoon or anime style, deformed hands, a fashion pose, a bare or exposed chest, sheer fabric, a split screen or several panels, any text, frame, logo or watermark, props or other people."_

## Eduardo's own checks

On top of the design system's checklist (`../AVATAR-DESIGN-SYSTEM.md`, section 14) and the match with Isabela and Rafael (`../CAST-PROMPTS.md`):

- [ ] Salt-and-pepper hair swept back; moustache with light stubble
- [ ] Thin round gold-rimmed glasses
- [ ] Natural lines; reads as about 46
- [ ] Double-breasted charcoal-black suit, ivory open-collar shirt, burgundy pocket square
- [ ] Looks like **no other character** in the cast, Isabela and Rafael included.

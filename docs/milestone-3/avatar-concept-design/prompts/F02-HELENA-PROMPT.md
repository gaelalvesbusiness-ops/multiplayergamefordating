# F02 Helena: the prompts

25 December 2026, version 1, in the style the client approved ("implement these style for avatar concepts", relayed by the owner on 25 Dec). The specification is in `../CHARACTER-SPECIFICATIONS.md` (F02). How to make the images, and how to keep them matching Isabela and Rafael, is in `../CAST-PROMPTS.md`. Proposed app slot: `amber`.

**No image has been generated:** this environment has no image-generation tool.

| Image        | Shape | Size (minimum; preferred) | File name                                        |
| ------------ | ----- | ------------------------- | ------------------------------------------------ |
| A. Portrait  | 4:5   | 1080 × 1350; 2160 × 2700  | `mfg-av_f02-helena_portrait_preview-cNN_v01.png` |
| B. Full body | 2:3   | 1024 × 1536; 1600 × 2400  | `mfg-av_f02-helena_fullbody_preview-cNN_v01.png` |

## Prompt A: portrait (4:5)

```text
Premium semi-realistic stylized 3D character render, high-end real-time character quality. Natural adult human proportions with subtly refined, clean sculpted forms. Physically based materials: realistic skin with gentle subsurface scattering and restrained pore detail, hair as defined sculpted locks with fine strand detail at the edges, realistic fabric drape and sheen. Polished, rich colour. Elegant, attractive, confident and mature.

Helena, an invented 34-year-old Brazilian woman of Southern European descent, clearly an adult, with a slim figure and natural proportions. A long oval face with a narrow, defined jaw; green eyes, deep-set with a slight hood; straight auburn eyebrows; a fine straight nose with a high bridge; medium lips in a muted berry lipstick; a softly pointed chin; light freckles across her nose and cheeks. Fair skin with cool-neutral undertones. Long copper-auburn hair in soft waves, centre-parted, falling to mid-back. A calm, confident expression with a soft closed-mouth smile, looking directly at the camera.

She wears a black velvet wrap dress with long sleeves and a modest V-neckline that stays well above the bust, with a burgundy satin sash at the waist; gold drop earrings with a small ruby stone.

Head-and-shoulders portrait framed from mid-chest up, the body turned slightly toward the light, the face toward the camera, centred, the top of the hair a little below the top edge, the eyes about 40 percent down from the top. 85 mm lens look at eye level, sharp focus on the eyes, gentle depth of field. A single image, vertical 4:5.

Consistent premium studio lighting: a large soft warm key light from the upper left (about 45 degrees to the side and 35 degrees above), a gentle neutral fill from the front right at about one third of the key's strength, and a subtle champagne-gold rim light from behind that separates the hair and shoulders from the dark background. Soft natural shadows, a clear catchlight in both eyes, rich but true colour, no coloured gels.

Seamless studio backdrop in a deep wine-to-black gradient (dark burgundy #2b0a12 fading to near-black #170509), clean and empty, no props, no frame, no text.
```

## Prompt B: full body (2:3)

```text
Premium semi-realistic stylized 3D character render, high-end real-time character quality. Natural adult human proportions with subtly refined, clean sculpted forms. Physically based materials: realistic skin with gentle subsurface scattering and restrained pore detail, hair as defined sculpted locks with fine strand detail at the edges, realistic fabric drape and sheen. Polished, rich colour. Elegant, attractive, confident and mature.

Helena, an invented 34-year-old Brazilian woman of Southern European descent, clearly an adult, 1.70 m tall with a slim figure and natural proportions. A long oval face with a narrow, defined jaw; green eyes, deep-set with a slight hood; straight auburn eyebrows; a fine straight nose with a high bridge; medium lips in a muted berry lipstick; a softly pointed chin; light freckles across her nose and cheeks. Fair skin with cool-neutral undertones. Long copper-auburn hair in soft waves, centre-parted, falling to mid-back. A calm, confident expression with a soft closed-mouth smile, looking at the camera.

She wears a black velvet wrap midi dress falling to mid-calf, with long sleeves and a modest V-neckline that stays well above the bust, a burgundy satin sash tied at the side of the waist with its ends falling; black pointed pumps; gold drop earrings with a small ruby stone.

Full-body shot from the top of the head to the shoes, with a small margin above the head and below the feet, the figure filling about 90 percent of the image height, centred. Neutral standing pose: upright and relaxed, the weight very slightly on one leg, both arms relaxed at her sides with natural, visible hands, the head level, facing the camera. Camera at chest height, 50 mm lens look, no wide-angle distortion, a soft pool of warm light on the floor under her feet. A single image, vertical 2:3.

Consistent premium studio lighting: a large soft warm key light from the upper left (about 45 degrees to the side and 35 degrees above), a gentle neutral fill from the front right at about one third of the key's strength, and a subtle champagne-gold rim light from behind that separates the hair and shoulders from the dark background. Soft natural shadows, a clear catchlight in both eyes, rich but true colour, no coloured gels.

Seamless studio backdrop in a deep wine-to-black gradient (dark burgundy #2b0a12 fading to near-black #170509), clean and empty, no props, no frame, no text.
```

## Negative prompt

```text
child, teenager, young-looking, baby face, childlike proportions, enlarged eyes, chibi, cartoon, anime, caricature, flat vector, low poly, plastic or waxy skin, uncanny, distorted face, asymmetric eyes, wide toothy grin, pouting, extra fingers, missing fingers, deformed hands, extra limbs, cropped head, cropped feet, hand on hip, fashion pose, leaning, sexualized pose, see-through fabric, sheer fabric, lingerie, nudity, exaggerated body proportions, celebrity likeness, real person, split screen, diptych, two panels, collage, multiple views, divider line, text, letters, name label, watermark, logo, frame, border, busy background, props, other people, cleavage, plunging neckline, thigh-high slit, exposed hip, deep V-neck, short dress, red lipstick
```

If the tool has no negative-prompt box, end the prompt with: _"Avoid: anything childlike, cartoon or anime style, deformed hands, a fashion pose, cleavage or a high slit, sheer fabric, a split screen or several panels, any text, frame, logo or watermark, props or other people."_

## Helena's own checks

On top of the design system's checklist (`../AVATAR-DESIGN-SYSTEM.md`, section 14) and the match with Isabela and Rafael (`../CAST-PROMPTS.md`):

- [ ] Copper-auburn waves, centre-parted
- [ ] Green eyes, freckles, high nose bridge
- [ ] Black velvet wrap dress, the V-neck well above the bust, burgundy sash
- [ ] Gold drop earrings with a small ruby stone
- [ ] Looks like **no other character** in the cast, Isabela and Rafael included.

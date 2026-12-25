# F06 Vera: the prompts

25 December 2026, version 1, in the style the client approved ("implement these style for avatar concepts", relayed by the owner on 25 Dec). The specification is in `../CHARACTER-SPECIFICATIONS.md` (F06). How to make the images, and how to keep them matching Isabela and Rafael, is in `../CAST-PROMPTS.md`. Proposed app slot: `luna`.

**No image has been generated:** this environment has no image-generation tool.

| Image        | Shape | Size (minimum; preferred) | File name                                      |
| ------------ | ----- | ------------------------- | ---------------------------------------------- |
| A. Portrait  | 4:5   | 1080 × 1350; 2160 × 2700  | `mfg-av_f06-vera_portrait_preview-cNN_v01.png` |
| B. Full body | 2:3   | 1024 × 1536; 1600 × 2400  | `mfg-av_f06-vera_fullbody_preview-cNN_v01.png` |

## Prompt A: portrait (4:5)

```text
Premium semi-realistic stylized 3D character render, high-end real-time character quality. Natural adult human proportions with subtly refined, clean sculpted forms. Physically based materials: realistic skin with gentle subsurface scattering and restrained pore detail, hair as defined sculpted locks with fine strand detail at the edges, realistic fabric drape and sheen. Polished, rich colour. Elegant, attractive, confident and mature.

Vera, an invented 44-year-old Brazilian woman of mixed heritage, clearly a mature adult, slim, with an upright, elegant posture and natural proportions. A square-oval face with strong cheekbones and natural fine lines at the eyes and mouth; warm hazel eyes with a slight hood; softly arched silver-grey eyebrows; a straight, slightly broad nose; medium lips in a ruby lipstick; a defined chin. Light warm brown skin. Silver hair in a sleek low chignon with a soft side sweep at the front. Ruby-red cat-eye glasses with thin gold temples. A warm, commanding expression with a gracious closed-mouth smile, looking directly at the camera.

She wears a black long-sleeved column dress with a boat neckline and a burgundy velvet stole draped over her shoulders; pearl stud earrings and a single short pearl strand.

Head-and-shoulders portrait framed from mid-chest up, the body turned slightly toward the light, the face toward the camera, centred, the top of the hair a little below the top edge, the eyes about 40 percent down from the top. 85 mm lens look at eye level, sharp focus on the eyes, gentle depth of field. A single image, vertical 4:5.

Consistent premium studio lighting: a large soft warm key light from the upper left (about 45 degrees to the side and 35 degrees above), a gentle neutral fill from the front right at about one third of the key's strength, and a subtle champagne-gold rim light from behind that separates the hair and shoulders from the dark background. Soft natural shadows, a clear catchlight in both eyes, rich but true colour, no coloured gels.

Seamless studio backdrop in a deep wine-to-black gradient (dark burgundy #2b0a12 fading to near-black #170509), clean and empty, no props, no frame, no text.
```

## Prompt B: full body (2:3)

```text
Premium semi-realistic stylized 3D character render, high-end real-time character quality. Natural adult human proportions with subtly refined, clean sculpted forms. Physically based materials: realistic skin with gentle subsurface scattering and restrained pore detail, hair as defined sculpted locks with fine strand detail at the edges, realistic fabric drape and sheen. Polished, rich colour. Elegant, attractive, confident and mature.

Vera, an invented 44-year-old Brazilian woman of mixed heritage, clearly a mature adult, 1.67 m tall, slim, with an upright, elegant posture and natural proportions. A square-oval face with strong cheekbones and natural fine lines at the eyes and mouth; warm hazel eyes with a slight hood; softly arched silver-grey eyebrows; a straight, slightly broad nose; medium lips in a ruby lipstick; a defined chin. Light warm brown skin. Silver hair in a sleek low chignon with a soft side sweep at the front. Ruby-red cat-eye glasses with thin gold temples. A warm, commanding expression with a gracious closed-mouth smile, looking at the camera.

She wears a black long-sleeved column dress with a boat neckline, falling to the ankle, and a burgundy velvet stole draped over her shoulders; black pumps; pearl stud earrings and a single short pearl strand.

Full-body shot from the top of the head to the shoes, with a small margin above the head and below the feet, the figure filling about 90 percent of the image height, centred. Neutral standing pose: upright and relaxed, the weight very slightly on one leg, both arms relaxed at her sides with natural, visible hands, the stole resting over her forearms, the head level, facing the camera. Camera at chest height, 50 mm lens look, no wide-angle distortion, a soft pool of warm light on the floor under her feet. A single image, vertical 2:3.

Consistent premium studio lighting: a large soft warm key light from the upper left (about 45 degrees to the side and 35 degrees above), a gentle neutral fill from the front right at about one third of the key's strength, and a subtle champagne-gold rim light from behind that separates the hair and shoulders from the dark background. Soft natural shadows, a clear catchlight in both eyes, rich but true colour, no coloured gels.

Seamless studio backdrop in a deep wine-to-black gradient (dark burgundy #2b0a12 fading to near-black #170509), clean and empty, no props, no frame, no text.
```

## Negative prompt

```text
child, teenager, young-looking, baby face, childlike proportions, enlarged eyes, chibi, cartoon, anime, caricature, flat vector, low poly, plastic or waxy skin, uncanny, distorted face, asymmetric eyes, wide toothy grin, pouting, extra fingers, missing fingers, deformed hands, extra limbs, cropped head, cropped feet, hand on hip, fashion pose, leaning, sexualized pose, see-through fabric, sheer fabric, lingerie, nudity, exaggerated body proportions, celebrity likeness, real person, split screen, diptych, two panels, collage, multiple views, divider line, text, letters, name label, watermark, logo, frame, border, busy background, props, other people, cleavage, plunging neckline, thigh-high slit, exposed hip, airbrushed wrinkle-free skin, looks younger than 40, dark hair, loose hair
```

If the tool has no negative-prompt box, end the prompt with: _"Avoid: anything childlike, cartoon or anime style, deformed hands, a fashion pose, cleavage or a high slit, sheer fabric, a split screen or several panels, any text, frame, logo or watermark, props or other people."_

## Vera's own checks

On top of the design system's checklist (`../AVATAR-DESIGN-SYSTEM.md`, section 14) and the match with Isabela and Rafael (`../CAST-PROMPTS.md`):

- [ ] Silver hair in a sleek low chignon
- [ ] Ruby cat-eye glasses with gold temples
- [ ] Natural fine lines; reads as about 44
- [ ] Black column dress, burgundy velvet stole, pearls
- [ ] Looks like **no other character** in the cast, Isabela and Rafael included.

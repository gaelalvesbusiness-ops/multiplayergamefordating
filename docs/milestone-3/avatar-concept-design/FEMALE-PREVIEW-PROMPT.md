# Female preview: F01 Isabela, the prompts

25 December 2026, version 1. **No image has been generated.** This environment has no image-generation tool, so, as the brief allows, this file gives the prompts for an external generator. No SVG or vector drawing stands in for the render.

Isabela's specification is in `CHARACTER-SPECIFICATIONS.md` (F01), and the rules are in `AVATAR-DESIGN-SYSTEM.md`. The prompts are built from the system's locked blocks (style, lighting, backdrop) plus her character, outfit and view blocks. Change only the character blocks when making the other characters.

## What to make

| Image        | Shape | Size (minimum; preferred) | File name (`ASSET-NAMING-CONVENTION.md`)          |
| ------------ | ----- | ------------------------- | ------------------------------------------------- |
| A. Portrait  | 4:5   | 1080 × 1350; 2160 × 2700  | `mfg-av_f01-isabela_portrait_preview-cNN_v01.png` |
| B. Full body | 2:3   | 1024 × 1536; 1600 × 2400  | `mfg-av_f01-isabela_fullbody_preview-cNN_v01.png` |

`cNN` is the candidate number (`c01`, `c02` and so on). The two chosen images become the **representative female preview**. Put them side by side on a presentation sheet in layout software, like the client's reference sheets. Don't ask the generator for frames, names or text: generators garble text, and the clean renders are reused.

## Prompt A: portrait (4:5)

```text
Premium semi-realistic stylized 3D character render, high-end real-time character quality. Natural adult human proportions with subtly refined, clean sculpted forms. Physically based materials: realistic skin with gentle subsurface scattering and restrained pore detail, hair as defined sculpted locks with fine strand detail at the edges, realistic fabric drape and sheen. Polished, rich colour. Elegant, attractive, confident and mature.

Isabela, an invented 28-year-old Brazilian woman of mixed heritage, clearly an adult, with a slim hourglass figure and natural proportions. Soft oval face with high, defined cheekbones; large almond-shaped warm brown eyes with a slight upward tilt; full, softly arched dark eyebrows; a straight nose with a softly rounded tip; full lips with a defined cupid's bow; a gently tapered chin; a small beauty mark below the outer corner of her left eye. Light morena skin: a light warm tan with olive undertones. Long, voluminous dark-brown hair in loose waves that turn into soft curls toward the ends, falling past the shoulder blades, side-parted with lift at the crown. Soft natural makeup with defined lashes and a warm rose-ruby lip. A warm, confident expression with a soft closed-mouth smile, looking directly at the camera.

She wears a ruby-red satin one-shoulder evening gown (colour #a3172f) with a fitted bodice that fully covers the bust, the single strap over her left shoulder, liquid satin highlights along the folds; medium gold hoop earrings.

Head-and-shoulders portrait framed from mid-chest up, the body turned slightly toward the light, the face toward the camera, centred, the top of the hair a little below the top edge, the eyes about 40 percent down from the top. 85 mm lens look at eye level, sharp focus on the eyes, gentle depth of field. Vertical 4:5 image.

Consistent premium studio lighting: a large soft warm key light from the upper left (about 45 degrees to the side and 35 degrees above), a gentle neutral fill from the front right at about one third of the key's strength, and a subtle champagne-gold rim light from behind that separates the hair and shoulders from the dark background. Soft natural shadows, a clear catchlight in both eyes, rich but true colour, no coloured gels.

Seamless studio backdrop in a deep wine-to-black gradient (dark burgundy #2b0a12 fading to near-black #170509), clean and empty, no props, no frame, no text.
```

## Prompt B: full body (2:3)

```text
Premium semi-realistic stylized 3D character render, high-end real-time character quality. Natural adult human proportions with subtly refined, clean sculpted forms. Physically based materials: realistic skin with gentle subsurface scattering and restrained pore detail, hair as defined sculpted locks with fine strand detail at the edges, realistic fabric drape and sheen. Polished, rich colour. Elegant, attractive, confident and mature.

Isabela, an invented 28-year-old Brazilian woman of mixed heritage, clearly an adult, 1.68 m tall with a slim hourglass figure and natural proportions, about seven and a half heads tall. Soft oval face with high, defined cheekbones; large almond-shaped warm brown eyes with a slight upward tilt; full, softly arched dark eyebrows; a straight nose with a softly rounded tip; full lips with a defined cupid's bow; a gently tapered chin; a small beauty mark below the outer corner of her left eye. Light morena skin: a light warm tan with olive undertones. Long, voluminous dark-brown hair in loose waves that turn into soft curls toward the ends, falling past the shoulder blades, side-parted with lift at the crown. Soft natural makeup with a warm rose-ruby lip. A warm, confident expression with a soft closed-mouth smile, looking at the camera.

She wears a floor-length ruby-red satin one-shoulder evening gown (colour #a3172f): a fitted bodice that fully covers the bust, the single strap over her left shoulder, a softly draped skirt with a side slit no higher than mid-thigh, liquid satin highlights along the folds. Black strappy heels with a thin gold ankle strap. Medium gold hoop earrings and a slim gold cuff on her right wrist.

Full-body shot from the top of the head to the shoes, with a small margin above the head and below the feet, the figure filling about 90 percent of the image height, centred. Neutral standing pose: upright and relaxed, the weight very slightly on one leg, both arms relaxed at her sides with natural, visible hands, the head level, facing the camera. Camera at chest height, 50 mm lens look, no wide-angle distortion, a soft pool of warm light on the floor under her feet. Vertical 2:3 image.

Consistent premium studio lighting: a large soft warm key light from the upper left (about 45 degrees to the side and 35 degrees above), a gentle neutral fill from the front right at about one third of the key's strength, and a subtle champagne-gold rim light from behind that separates the hair and shoulders from the dark background. Soft natural shadows, a clear catchlight in both eyes, rich but true colour, no coloured gels.

Seamless studio backdrop in a deep wine-to-black gradient (dark burgundy #2b0a12 fading to near-black #170509), clean and empty, no props, no frame, no text.
```

## Negative prompt

Paste it into the tool's negative-prompt box, if it has one:

```text
child, teenager, young-looking, baby face, childlike proportions, enlarged eyes, oversized eyes, chibi, cartoon, anime, caricature, mascot, flat vector, low poly, photograph, photorealistic photo, plastic or waxy skin, heavy retouching, uncanny, distorted face, asymmetric eyes, mismatched eyes, wide toothy grin, pouting, lip bite, extra fingers, missing fingers, deformed hands, extra limbs, cropped head, cropped feet, hand on hip, fashion pose, leaning, twisted pose, sexualized pose, cleavage, plunging neckline, slit above mid-thigh, see-through fabric, sheer fabric, lingerie, nudity, wet look, exaggerated body proportions, celebrity likeness, real person, text, letters, name label, watermark, logo, signature, frame, border, ornament, busy background, props, other people
```

**If the tool has no negative-prompt box,** add this sentence to the end of the prompt:

> _Avoid: anything childlike or young-looking, enlarged eyes, cartoon or anime style, a photograph, plastic skin, a wide toothy grin, deformed hands, a hand on the hip or a fashion pose, cleavage, a slit above mid-thigh, sheer fabric, any text, frame, logo or watermark, props or other people._

## A shorter version, for tools with a short prompt limit

```text
Premium semi-realistic stylized 3D character render of Isabela, an invented 28-year-old Brazilian woman, clearly adult: oval face, high cheekbones, warm brown almond eyes, full arched brows, defined cupid's bow, beauty mark under her left eye, light warm tan olive skin, long voluminous dark-brown waves and curls. Ruby satin one-shoulder evening gown covering the bust, gold hoop earrings. Warm confident closed-mouth smile. [Portrait: head and shoulders, 4:5.] [Full body: neutral standing pose, arms relaxed, slit no higher than mid-thigh, black strappy heels, 2:3.] Soft warm key light from upper left, champagne-gold rim light, deep wine-to-black studio backdrop, no text.
```

Keep only the bracket for the view you are making.

## How to make it consistent

1. **Make the portrait first.** Generate 4–8 candidates with Prompt A, and pick the one that best matches the acceptance checks below.
2. **Then the full body, from that face.**
   - If the tool can take a reference image (often called an image prompt or character reference), give it the chosen portrait at moderate strength, then Prompt B.
   - If it can fix a seed, keep the portrait's seed.
   - Generate 4–8 candidates.
3. **Choose the pair that matches.** Same face, hair and skin tone in both. Re-roll the full body until it does: don't fix the face by retouching.
4. **Record everything** in the manifest (`ASSET-NAMING-CONVENTION.md`): the tool and model version, prompt version (`F01-v1`), seed, settings, date and candidate numbers.
5. **Check the tool's licence** before the image is used anywhere beyond internal review (design system, section 13).

## Acceptance checks, Isabela's own

On top of the design system's checklist (section 14):

- [ ] **Face:** oval face, high cheekbones, upward-tilted warm brown almond eyes, a defined cupid's bow. The **beauty mark is below her left eye**, which appears on the **right** of the image when she faces the camera.
- [ ] **Eyes within the cap:** larger than life is not allowed. Compare with reference 01, not 03.
- [ ] **Hair:** long, voluminous dark-brown waves into soft curls, side-parted. Fuller than reference 01, not wilder than 03.
- [ ] **Gown:** ruby satin, one strap over her left shoulder, the bust fully covered. In the full body, floor-length with the slit no higher than mid-thigh.
- [ ] **Pose:** neutral standing, arms relaxed. **Not** the references' hand on the hip.
- [ ] **Gold:** hoops in both images; the right-wrist cuff and the gold ankle straps in the full body. Nothing else gold.
- [ ] **Expression:** warm, confident, closed-mouth smile. Not reference 03's wide grin.
- [ ] **Reads as about 28,** clearly an adult.

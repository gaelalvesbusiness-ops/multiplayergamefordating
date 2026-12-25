# Avatar design system

25 December 2026, version 1, for approval. These are the rules every one of the 12 avatars follows, in 2D now and as the brief for 3D later, so that the cast reads as one premium set. The reasoning behind them is in `REFERENCE-ANALYSIS.md`. The characters are in `CHARACTER-SPECIFICATIONS.md`.

## 1. The style in one sentence

> **Premium semi-realistic stylized 3D:** believable adult people with natural proportions, rendered with the clean shapes, polished colour and warm studio light of a high-end real-time character, elegant and mature, never cartoonish and never photographic.

**Weighting:** about **75% realism** (proportions, bone structure, skin, cloth behaviour) and **25% stylization** (cleaner shapes, slightly refined features, polished colour).

**The locked style block,** used word for word in every prompt:

> _Premium semi-realistic stylized 3D character render, high-end real-time character quality. Natural adult human proportions with subtly refined, clean sculpted forms. Physically based materials: realistic skin with gentle subsurface scattering and restrained pore detail, hair as defined sculpted locks with fine strand detail at the edges, realistic fabric drape and sheen. Polished, rich colour. Elegant, attractive, confident and mature._

## 2. Proportions

### Body

The future 3D plan uses two base bodies, female and male, on one skeleton, with height and build morphs. So every character's body must be reachable from its base body within these ranges.

| Measure                      | Female                                                         | Male                                         |
| ---------------------------- | -------------------------------------------------------------- | -------------------------------------------- |
| Height                       | 1.63–1.75 m                                                    | 1.75–1.88 m                                  |
| Head-to-height ratio         | 7.5 heads (slightly elegant; a realistic adult is about 7–7.5) | 7.75 heads                                   |
| Leg length (crotch to floor) | 49–51% of height                                               | 48–50% of height                             |
| Shoulder width               | about 1.75 head-heights                                        | about 2–2.2 head-heights                     |
| Hips                         | about the shoulders' width (±10%, by build)                    | 15–25% narrower than the shoulders           |
| Builds allowed               | slim, athletic, curvy, fuller-figured                          | slim, lean, athletic, broad                  |
| Never                        | exaggerated bust, waist or hips; doll-like limbs               | bodybuilder bulk; tiny heads on broad bodies |

Hands and feet stay at natural size: in stylized work, small hands are what reads as cartoon.

### Face

| Rule            | Value                                                                                                                           |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Vertical thirds | Hairline to brow, brow to nose base, nose base to chin: roughly equal; the lower third may be up to 10% longer in men           |
| Eye spacing     | About one eye-width between the eyes                                                                                            |
| **Eye size**    | Realistic, refined by **at most +8%**. Reference 03's enlarged eyes are excluded                                                |
| Nose width      | About the distance between the inner eye corners (wider or narrower by heritage and character)                                  |
| Mouth width     | About the distance between the pupils                                                                                           |
| Ears            | Between the brow line and the nose base                                                                                         |
| Age cues        | Defined cheekbones and jaw, adult nose bridge, subtle lines appropriate to age (smile lines at 30+, more at 40+). No baby faces |

**Identity, not recolouring.** Each character is specified by its own face shape, eye shape, brow, nose, lips and jaw, plus **three signature features** (for example a strong brow, a gap-free wide smile, freckles). Two characters may share a hair colour or a skin tone, but never the same face. The vector drafts' weakness was one face base with different colours; this rule removes it.

**Heritage, respectfully.** The cast reflects Brazil's diversity. Features are drawn from real variation within each heritage, never as caricature. Prompts describe features, not stereotypes.

## 3. Expression

- **The standard expression:** warm and confident. A soft closed-mouth smile or a slight smile showing at most the edge of the upper teeth. Eyes engaged with the camera, relaxed brows.
- **Not:** wide toothy grins (reference 03), pouting, a lip bite, "bedroom eyes", a blank stare.
- **Later, for 3D:** a set of expressions on the same face (neutral, smile, laugh, surprised, thinking). It is specified in the modelling phase, not now.

## 4. Palette

The app's own colours (`docs/design.md`), in sRGB:

| Role                    | Name                        | Hex                   | Use                                                  |
| ----------------------- | --------------------------- | --------------------- | ---------------------------------------------------- |
| Ruby                    | `crimson`                   | `#a3172f`             | The brand red: satin, velvet, accents                |
| Ruby highlight          | `scarlet`                   | `#c22434`             | Satin highlights only                                |
| Burgundy                | `wine`                      | `#6f1024`             | Deep garments, knitwear, velvet in shadow            |
| Deep burgundy           | `velvet-700` / `velvet-800` | `#561626` / `#3d0f1a` | Shadowed velvet, linings                             |
| Black                   | near-black                  | `#121012`             | Never pure `#000`: black fabric needs readable folds |
| Charcoal                | charcoal                    | `#2a2627`             | Suiting, trousers, contrast against black            |
| Champagne gold          | `champagne`                 | `#d6b77c`             | Jewellery, buttons, buckles, frames, the rim light   |
| Polished gold highlight | light gold                  | `#e9cf95`             | Specular highlights on gold only                     |
| Ivory                   | `ivory`                     | `#fffaf5`             | Shirts, pearls; small areas                          |
| Backdrop                | `velvet-900` → `velvet-950` | `#2b0a12` → `#170509` | Every render's background                            |

**The outfit rule:**

- Every outfit has a **dominant colour**, black or ruby/burgundy, a **secondary** from the palette, and **gold as an accent at 10% of the outfit or less**.
- Across the 12 characters, about half are black-dominant and half ruby/burgundy-dominant, so the set looks balanced side by side.
- Natural hair, skin and eye colours sit outside the rule.
- **Not used:** neon, pastels, other saturated hues, logos, visible brand marks, glitter, sequins.

## 5. Materials

Physically based, for both the 2D renders and future 3D. Roughness 0 is mirror-smooth and 1 is matte.

| Material                            | Look                                                                                                                              | PBR guidance (for 3D)                                                                      |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| **Skin**                            | Warm and alive, gentle subsurface glow at ears, nose and fingers, pores visible only up close, no plastic shine, no heavy retouch | Subsurface on; roughness 0.45–0.6, varied (oilier T-zone); a detail normal at low strength |
| **Eyes**                            | Clear wet layer, a soft catchlight from the key light, sclera off-white (never pure white)                                        | A separate cornea layer; iris depth                                                        |
| **Hair**                            | Sculpted locks with fine strands at the edges and a soft sheen band; no chaotic flyaways                                          | Anisotropic highlight; built for hair cards; roughness 0.35–0.5                            |
| **Satin** (ruby, burgundy)          | Liquid highlights along the folds, deep saturated shadows                                                                         | Roughness 0.25–0.35, anisotropic sheen                                                     |
| **Velvet**                          | Light catching at the edges and darkening face-on; rich and deep                                                                  | A sheen lobe; roughness 0.7–0.85                                                           |
| **Wool suiting**                    | Fine matte weave, crisp tailoring                                                                                                 | Roughness 0.75–0.85                                                                        |
| **Fine knit**                       | Visible knit rib at close range                                                                                                   | Roughness 0.85–0.95, a knit normal                                                         |
| **Shirting (cotton or silk-blend)** | Soft matte, gentle sheen on silk-blend                                                                                            | Roughness 0.55–0.75                                                                        |
| **Leather**                         | Shoes polished; belts and straps satin-finish                                                                                     | Roughness 0.2–0.3 (shoes), 0.35–0.5 (belts)                                                |
| **Gold** (champagne)                | Warm, restrained, brushed or softly polished; never brassy yellow or chrome                                                       | Metallic 1; base about `#d6b77c` to `#e9cf95`; roughness 0.2–0.35                          |
| **Pearls**                          | Soft lustre, faint iridescence                                                                                                    | Roughness 0.15–0.25                                                                        |

## 6. Skin tones

Reference albedo values for the cast. These are starting points, to calibrate under the lighting rig in section 10. The future customisation palette (12–16 tones) will include these.

| Code | Description                          | Approximate hex | Characters      |
| ---- | ------------------------------------ | --------------- | --------------- |
| S1   | Fair, cool-neutral, freckled         | `#ebc9b0`       | Helena          |
| S2   | Fair, warm                           | `#e6be9f`       | Lucas           |
| S3   | Light golden                         | `#e0b894`       | Akemi, Daniel   |
| S4   | Light olive                          | `#d9ae8b`       | Yasmin, Eduardo |
| S5   | Light morena (light warm tan, olive) | `#c99372`       | Isabela         |
| S6   | Light brown, warm                    | `#b8896a`       | Vera            |
| S7   | Medium morena (medium warm tan)      | `#b07a55`       | Rafael          |
| S8   | Warm bronze                          | `#9a6643`       | Ícaro           |
| S9   | Deep brown, warm                     | `#6b4130`       | Camila          |
| S10  | Deep espresso, neutral               | `#4e2e22`       | Marcos          |

Darker skin is lit so its highlights and subsurface warmth show. It is never left underexposed against the dark backdrop (section 10).

## 7. Hair

- **Natural colours only:** blacks, browns, auburn and copper, and silver. No fashion colours in the core cast.
- **Treatment:**
  - defined, sculpted locks with fine strands at the edges;
  - a believable hairline and parting;
  - texture true to type (straight, wavy, curly, coily, locs).

  This also maps cleanly onto hair cards in 3D.

- **Volume:** generous but grounded. Reference 03's Isabela is the upper limit.
- **Distinct silhouettes.** The 12 hairstyles differ in outline, so the cast is told apart at thumbnail size.

## 8. Wardrobe

- **Register:** evening and elevated smart wear: gowns, satin, velvet, tailoring, fine knits. Elegant and adult. Sensuality comes from colour, fabric, fit and confidence, **not from exposure**.
- **One signature outfit per character.** It sits in the same world as the others but has a distinct silhouette (gown, wrap dress, jumpsuit, blazer dress, column and stole; an open shirt, a long coat, a double-breasted suit, a layered overshirt, a mandarin collar, a velvet dinner jacket).
- **Construction:** realistic seams, lapels, hems and drape, so a 3D artist can build it as real garments in layers (later: separate meshes).
- **Footwear is always visible** in the full-body view, in black, ruby or gold detailing.
- **Limits, for every character, for the stores:**
  - **Necklines:**
    - V-necks: down to the base of the sternum, no lower, with no exposed cleavage beyond that line;
    - one-shoulder and strapless bodices: fully covering the bust.
  - **Slits:** no higher than mid-thigh, and with a neutral pose.
  - **Nothing sheer or see-through.** No visible underwear or lingerie. No corsetry as outerwear. No wet-look.
  - **Men's shirts:** open at most two buttons. No bare chest.
  - **Fit:** tailored, not painted on. No emphasis on intimate areas.

## 9. Pose

- **For the 2D renders (now): neutral standing.**
  - Upright, relaxed and balanced, weight very slightly on one leg (pelvis tilt of 10° or less).
  - Shoulders relaxed. Head level, face to the camera.
  - Arms relaxed at the sides, or one hand lightly in a pocket.
  - Hands visible and natural. No hand on the hip, no hair touching, no twisting fashion poses, no leaning.
  - The same pose family for all 12, so the set lines up.
- **For 3D (later, not now):** a relaxed A-pose with the arms about 45° from the body, feet hip-width, neutral expression, for orthographic turnarounds. That is specified in the modelling phase.

## 10. Lighting rig, the same for every image

The locked lighting block:

> _Consistent premium studio lighting: a large soft warm key light from the upper left (about 45° to the side and 35° above), a gentle neutral fill from the front right at about one third of the key's strength, and a subtle champagne-gold rim light from behind that separates the hair and shoulders from the dark background. Soft natural shadows, a clear catchlight in both eyes, rich but true colour, no coloured gels._

| Light | Placement                                                    | Strength                         | Colour                     |
| ----- | ------------------------------------------------------------ | -------------------------------- | -------------------------- |
| Key   | Upper left, about 45° azimuth, 35° elevation; large and soft | 100%                             | Warm white, about 4,300 K  |
| Fill  | Front right, low                                             | About 33% (key-to-fill 3:1)      | Neutral                    |
| Rim   | Behind, upper right                                          | Subtle: an edge glow, not a halo | Champagne gold (`#d6b77c`) |
| Floor | (Full body) a soft pool under the feet                       | Low                              | Warm                       |

**Exposure:** skin midtones are always clearly readable, deep skin included. Raise the key or fill for darker skin rather than letting the face sink into the backdrop.

## 11. Presentation: two standard views

The locked backdrop block:

> _Seamless studio backdrop in a deep wine-to-black gradient (dark burgundy #2b0a12 fading to near-black #170509), clean and empty, no props, no frame, no text._

| View          | Shape | Master size (minimum)               | Framing                                                                                                                                                                       | Camera                                                              |
| ------------- | ----- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| **Portrait**  | 4:5   | 1080 × 1350 (2160 × 2700 preferred) | Head and shoulders to mid-chest. Top of the hair 8–10% from the top edge. Eyes at about 38–40% from the top. Centred. Body turned 15–20° toward the key light, face to camera | About an 85 mm equivalent, eye level                                |
| **Full body** | 2:3   | 1024 × 1536 (1600 × 2400 preferred) | Head to shoes. About 5% margin above the head and 4–5% below the feet; the figure fills 88–90% of the height. Centred, facing the camera, at most a slight three-quarter turn | About a 50 mm equivalent, at chest height; no wide-angle distortion |

- **The render stays clean.** Frames, ornaments, names and numbers, as on the client's sheets, are added in layout or by the app, never baked into the image. Then one image serves the app, presentations and the 3D brief.
- **The app's file** is made from the portrait master: `src/assets/avatars/styles/<look>/<id>.webp`, 4:5, at least 640 × 800 (800 × 1000 recommended), WebP, at most 150 KB (`ASSET-NAMING-CONVENTION.md`).

## 12. Readiness for 3D modelling later

Nothing here starts 3D work. These rules make sure the concepts can be built later:

- **Bodies within the base ranges** (section 2): reachable with height and build morphs on one female and one male base, on one shared humanoid skeleton.
- **Faces as variations of one topology:** no feature a face-morph system can't reach (no extreme jaw or eye shapes).
- **Garments as real layers:** each outfit can become separate meshes (top, bottom, outerwear, shoes) with believable construction.
- **Hair suited to hair cards:** defined locks, no fur-like fuzz.
- **Accessories as separate items:** glasses, earrings, watches, brooches.
- **The budgets to aim for** (from `docs/avatars/future-avatar-system.md`):
  - close-up: about 30,000–50,000 triangles, 2,048 px KTX2 textures, about 75 bones, about 8 materials;
  - in a game: about 10,000–15,000 triangles.
- **Deliverables for the modelling phase (not now):**
  - orthographic front, side and back turnarounds in an A-pose;
  - a face close-up sheet;
  - colour and material callouts;
  - an expression sheet.

## 13. Content, originality and approval

- **Invented people only.** No real person, celebrity or public figure is used, named or imitated. No photo of a real person is used as an input.
- **Original designs.** Not based on any existing game, film or franchise character or art style. Prompts never name artists, studios, games or franchises.
- **Clearly adult:** ages 28 to 46 in the cast. Adult proportions and age cues in every image. The negative prompt always includes child, teenager and young-looking.
- **Store-safe wardrobe and poses:** sections 8 and 9.
- **Licences:** check each generator's commercial terms before an image is used in the app or a store listing. If the output can't be owned or exclusively licensed, commission an artist from these specifications.
- **Approval gates:**
  1. this system and the two previews;
  2. the remaining 10 characters, specification by specification;
  3. the final art, image by image;
  4. only then, the app files and a new test build.

## 14. Acceptance checklist, for every image

- [ ] **Identity:** matches the character's specification (face shape, eyes, the three signature features, skin tone, hair, outfit).
- [ ] **Distinct:** couldn't be mistaken for another character in the cast.
- [ ] **Clearly adult,** age-appropriate. Nothing childlike.
- [ ] **Style:** semi-realistic stylized. Not photographic, not cartoon. Eyes within the +8% cap.
- [ ] **Anatomy:** five fingers on each hand, natural hands and feet, symmetric eyes, no merged or extra limbs.
- [ ] **Wardrobe within the limits** (section 8), and the palette rule met (section 4).
- [ ] **Pose:** neutral standing, as in section 9.
- [ ] **Lighting:** key from the upper left, gold rim behind, catchlights. Skin readable.
- [ ] **Framing and backdrop** as specified for the view. No props, frame, text, watermark or logo.
- [ ] **Licence** of the tool checked, and the prompt and settings recorded (`ASSET-NAMING-CONVENTION.md`, the manifest).

## 15. The approved anchors (25 December 2026)

The owner reported on 25 Dec that the client agreed with the first two previews. Written confirmation on the agreed platform is pending. Later on 25 Dec the owner relayed the client's instruction: "implement these style for avatar concepts". The prompts for the other ten are in `CAST-PROMPTS.md` and `prompts/`.

- `previews/mfg-av_f01-isabela_sheet_preview_v01.png`
- `previews/mfg-av_m01-rafael_sheet_preview_v01.png`

Once confirmed, **these two images are the visual standard for the whole cast.** The other ten match their finish, light, backdrop and level of realism, and are made with the same tool, model and settings, using these as style references. Where the images and this document differ, the images win, except on the two points below that need the client's word.

**What the approved finish means for this document:**

- **The finish is closer to a photograph** than section 1's "semi-realistic stylized" describes. Section 1's locked style block stays word for word, because it produced this finish. The prompts don't change; the anchors define the result.
- **Two store limits in section 8 are exceeded in the approved images:** Isabela's slit, and Rafael's shirt opening. The version-2 prompts bring both back within the limits. **The client agreed to the images as they are,** so keeping or changing these two is their decision, made with the stores in mind.

**Risks of a photo-like finish, for the client to weigh:**

1. **Mistaken for real photos.** In a dating app, a photo-like avatar can be taken for a picture of the real person behind the account. That can mislead other players, and app review looks at misleading impressions. Ways to lessen it:
   - label avatars as avatars wherever they appear;
   - never place them where a profile photo would be;
   - or use the slightly stylized alternative in the version-2 prompts.
2. **The 3D step.** Real-time 3D avatars on phones won't reach photographic realism within the budgets in section 12. When the 3D milestone comes, the in-game avatars will look more stylized than these images. The client should expect that difference, or the 2D avatars should move slightly toward the 3D look now.
3. **Accidental likeness.** A photo-like invented face is more likely to resemble a real person. Before final use, the owner may want to check each final image, for example with a reverse image search. That would send the images to an outside service: the owner's choice.

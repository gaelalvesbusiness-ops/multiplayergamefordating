# Avatar concept design, Phase 1: reference analysis

25 December 2026. For the project owner, and for whoever produces the final art. Part of Milestone 3's avatar work, not the 3D milestone. **Nothing in the app has changed**, and no image has been generated: this environment has no image-generation tool (see the two prompt files).

## 1. What was analysed

| Source                                      | What it is                                                                                                                                                                                                | Where                                                                                      |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| **Client reference 01, "3D semirrealista"** | A presentation sheet: Isabela and Rafael, as portraits and full body                                                                                                                                      | `references/mfg-av_ref-client01_sheet_ref_v01.png`                                         |
| **Client reference 03, "3D estilizado"**    | The same sheet, same two characters, in a more stylized rendering                                                                                                                                         | `references/mfg-av_ref-client03_sheet_ref_v01.png`                                         |
| The app's current avatars ("classic")       | 12 friendly cartoon SVGs, ids `amber` to `luna`: 7 female, 5 male                                                                                                                                         | `src/assets/avatars/`, `src/lib/avatarStyles.ts`                                           |
| Style preview, 24 Dec                       | Three candidate styles (Modelo 1 semi-realistic 3D, recommended; 2 realistic illustration; 3 stylized 3D) and the 12 prompts for Isabela, 28, and Rafael, 31. Its images were never made on this computer | `multifulgame-avatar-preview\PROMPTS-PARA-AS-IMAGENS.md`, `docs/avatars/avatar-preview.md` |
| Vector concept drafts, 25 Dec               | 12 direction drawings, made in code, that keep each current avatar's signature trait. Not a finished style                                                                                                | `docs/milestone-3/local-completion/AVATAR-CONCEPT-REVIEW.md`, `scripts/avatar-concepts.ts` |
| The future 3D plan                          | glTF on one shared skeleton, two base bodies, face morphs, mobile budgets                                                                                                                                 | `docs/avatars/future-avatar-system.md`                                                     |
| The app's palette                           | Velvet backgrounds `#2b0a12` and `#170509`, ruby `#a3172f`, wine `#6f1024`, champagne gold `#d6b77c`                                                                                                      | `docs/design.md`                                                                           |

**A limit on this analysis.** Both references arrived as **115 × 144-pixel images** (about 30 KB each). At that size the layout, palette, wardrobe, silhouettes, poses, framing and degree of stylization can be read reliably. Fine facial structure, skin texture, fabric weave, jewellery detail and the exact neckline cannot. **Please ask the client for the full-size originals,** and which tool and prompts made them. The tool matters for the licence (section 7).

**Where they seem to come from.** Both sheets use the 24 Dec style preview's characters (Isabela and Rafael), its numbering ("01" semi-realistic, "03" stylized), and its header ("MULTIFULGAME · AVATARES"). They look like renders made from that package's prompts, with the wardrobe changed. Who made them, and with what, is not known.

## 2. Reference 01, "3D semirrealista"

**Layout.**

- A centred header line, then a large numbered title, "01" in gold and "3D semirrealista" in ivory.
- Two square portrait tiles side by side, each in a thin gold frame, with the name below in a gold script face.
- Below them, the two figures full length, standing apart on a soft pool of light.
- The background is a deep burgundy radial glow darkening to near-black at the edges. A fine gold double-line border runs round the sheet, with small ornaments at the corners.

**Isabela.**

| Aspect      | What it shows                                                                                                                                |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Face        | Natural adult proportions, oval face, warm light-tan (morena) skin, soft closed smile                                                        |
| Hair        | Long, dark-brown, loose waves past the shoulders, side-parted, with volume at the crown                                                      |
| Wardrobe    | A ruby-red satin evening dress: fitted bodice (strapless or one-shoulder, unclear at this size), long skirt with a **high side slit**; heels |
| Accessories | Gold earrings                                                                                                                                |
| Pose        | Standing, weight on one leg, one hand at the hip: a fashion pose more than a neutral one                                                     |

**Rafael.**

| Aspect   | What it shows                                                                                   |
| -------- | ----------------------------------------------------------------------------------------------- |
| Face     | Natural proportions, short dark hair, short trimmed beard, warm medium skin, relaxed half-smile |
| Wardrobe | **All black:** a shirt with the collar open, slim trousers, dark shoes                          |
| Pose     | Relaxed stance, both hands in his pockets                                                       |

**The rendering reads as** believable 3D people, not photographs: smooth but plausible skin, sculpted but natural hair, soft warm studio light.

## 3. Reference 03, "3D estilizado"

Same layout, same frame, same wardrobe and poses. What changes is the stylization:

| Aspect      | Compared with 01                                                                       |
| ----------- | -------------------------------------------------------------------------------------- |
| Eyes        | Noticeably larger, more animated-feature                                               |
| Expressions | **Broad, open smiles with teeth**, on both                                             |
| Skin        | Smoother, simplified, little texture                                                   |
| Hair        | Isabela's is much fuller and curlier, a voluminous mane; Rafael's has more lift on top |
| Face shapes | Rounder, softer planes; features slightly exaggerated                                  |
| Overall     | Warmer and friendlier. Also younger-looking, which pulls away from "mature adult"      |

## 4. What both references say about the client's taste

| Signal                                   | Evidence                                                                         | Consequence for the design system                                                                       |
| ---------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| **Evening glamour for women**            | A ruby satin gown with a slit, not the blouse and trousers of the 24 Dec prompts | Signature outfits are evening or elevated smart wear; satin and velvet are core fabrics                 |
| **Black monochrome for men**             | An open-collar black shirt and black trousers, not the 24 Dec blazer             | Men's looks are black-based, with burgundy and gold accents; tailoring varies by character              |
| **The app's palette, exactly**           | Ruby, black, gold frame, burgundy ground                                         | Garments and lighting use the `docs/design.md` tokens                                                   |
| **Confident, warm, approachable**        | Smiles in both, open body language                                               | Expression: warm and confident. Not seductive pouting, not wide grins                                   |
| **Portrait plus full body, as a pair**   | Every character appears both ways                                                | Two standard views, 4:5 and 2:3, framed identically for every character                                 |
| **Ornament belongs to the presentation** | The frame, corner ornaments and script names sit on the sheet, not in the scene  | Renders stay clean: a plain backdrop, no frame or text. Frames and names are added by the app or layout |

## 5. 01 or 03? A blend, weighted to 01

The brief asks for "premium semi-realistic stylized 3D", which is between the two. The recommendation is **01's structure with 03's finish, about 75 to 25**:

- **Take from 01:**
  - natural adult proportions;
  - believable bone structure;
  - realistic skin with restrained detail;
  - faces that read as specific people.
- **Take from 03:**
  - clean, readable hair masses;
  - polished, saturated colour;
  - smooth surfaces;
  - warmth.
- **Leave out from 03:**
  - the enlarged eyes;
  - the wide toothy grins;
  - the rounded, softened planes.

  Together these make the characters read younger and "cute". The client rejected "too cute" on 22 Dec (the redesign away from hearts), and the brief asks for mature adults.

The design system turns this into numbers: eye size, head-to-height ratio, skin detail level, hair treatment and expression range.

## 6. What the existing project assets mean for the design

1. **The classic cartoon set is replaced, not evolved.** It is the look the client asked to move away from.
2. **The app's slots are fixed.** A player's avatar is saved as one of 12 ids (`amber` … `luna`), and the database allows exactly those. The new characters can't add or rename ids without a migration and app changes, which are out of scope. So each new character takes over an existing id. `CHARACTER-SPECIFICATIONS.md` proposes the mapping.
3. **7 female and 5 male slots, against a provisional 6 and 6.** With six of each, one female slot (the proposal: `haze`) shows a man. Players who picked that avatar would see a different-gender character. Keeping 7 and 5 avoids that but departs from the brief. **This is a client decision.**
4. **Continuity, where it's free.** The 25 Dec drafts proposed keeping each slot's signature trait (glasses, beard, head wrap…). Where it fits the new cast, the specifications keep the echo: a silver chignon and red glasses for `luna`, a shaved head and full beard for `ember`, and so on. Isabela and Rafael keep the identity the client has already seen.
5. **The 24 Dec style blocks are a starting point.** The design system tightens them and adds what they lacked: proportion rules, materials, hair, wardrobe rules, presentation, and a palette rule per outfit.
6. **App constraints on the final 2D art.** It must be 4:5, at least 640 × 800 px, WebP, at most 150 KB per image, in `src/assets/avatars/styles/<look>/<id>.webp`. The full-body view isn't used by the app today. It serves presentation, profile extensions and the future 3D modeller.

## 7. Risks and guardrails

| Risk                                 | Guardrail                                                                                                                                                                                                                                      |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Store review**                     | The app is in the stores. Isabela's gown is kept, with limits: the slit no higher than mid-thigh, a covered bust, nothing sheer, a neutral pose. The same limits apply to every outfit (design system, section 8)                              |
| **Characters reading as young**      | Adult bone structure, age-appropriate fine detail, eye-size cap, no wide grins; ages 28 to 46; age cues in every prompt; "child, teenager, young-looking" in every negative prompt                                                             |
| **Likeness and originality**         | Every character is invented. No real person, celebrity or existing game character is named, traced or imitated. Prompts name no artist, studio, game or franchise. The references are the client's direction for this project, not art to copy |
| **Consistency across 12 characters** | One locked block each for style, lighting, backdrop and framing; the portrait generated first and used as the reference for the full body; a QA checklist per image                                                                            |
| **One face, many colours**           | The vector drafts' weakness. Each character has three signature facial features and its own face, eye, nose and lip types (specifications)                                                                                                     |
| **Licence of generated images**      | Before any image goes into the app or a store listing, check the generator's commercial terms and whether the output can be owned or exclusively licensed. If it can't, commission an artist from the specifications                           |
| **The references' own licence**      | Unknown tool, unknown terms. Use them as direction only                                                                                                                                                                                        |

## 8. Questions for the client

1. **The full-size originals** of both sheets, and the tool and prompts used.
2. **01, 03, or the recommended blend** (section 5)?
3. **Isabela's ruby gown with a slit as her signature look**, within the limits above? Or something more covered?
4. **Six women and six men** (one slot changes to a man), **or seven and five** (no slot changes)?
5. **A new cast mapped onto the existing slots** (proposed), or keep the current characters' looks?
6. **Names:** shown in the app, or used only internally?
7. **The gold frame and script names:** for presentation only, or also in the app's screens?

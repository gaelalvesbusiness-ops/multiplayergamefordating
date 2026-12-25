# The 12 characters: specifications

25 December 2026, version 1, for approval. Six women and six men, provisionally, as the brief asks. Every character follows `AVATAR-DESIGN-SYSTEM.md`: proportions, expression, palette, materials, wardrobe limits, neutral pose, lighting and the two views. **Only F01 Isabela and M01 Rafael have preview prompts in this phase.** The other ten are specified but not to be generated until you approve.

All characters are **invented adults**, not based on any real person or existing character. Heritage is given so the cast reflects Brazil's diversity and each face is grounded in real variation. It is never a stereotype.

## 1. The cast

| Code | Name    | Age | Heritage (as basis for features)         | Height, build           | Skin | Hair                                                | Signature outfit                                                            | Dominant colour | Proposed app slot                |
| ---- | ------- | --- | ---------------------------------------- | ----------------------- | ---- | --------------------------------------------------- | --------------------------------------------------------------------------- | --------------- | -------------------------------- |
| F01  | Isabela | 28  | Brazilian, mixed (parda)                 | 1.68 m, hourglass, slim | S5   | Long voluminous dark-brown waves and curls          | Ruby satin one-shoulder evening gown                                        | Ruby            | `cleo`                           |
| F02  | Helena  | 34  | Brazilian, Southern European descent     | 1.70 m, slim            | S1   | Long copper-auburn waves                            | Black velvet wrap midi dress, burgundy satin sash                           | Black           | `amber`                          |
| F03  | Camila  | 30  | Afro-Brazilian                           | 1.66 m, curvy, fuller   | S9   | Waist-length locs, half-up, gold loc cuffs          | Burgundy tailored wide-leg jumpsuit, gold belt                              | Burgundy        | `koa`                            |
| F04  | Yasmin  | 29  | Brazilian, Levantine (Lebanese) descent  | 1.64 m, slim            | S4   | Black silk head wrap with a gold brooch             | Ruby silk bow-neck blouse, black cigarette trousers, black long-line blazer | Black           | `dune`                           |
| F05  | Akemi   | 32  | Japanese-Brazilian                       | 1.73 m, tall, slim      | S3   | Long straight black hair, blunt fringe              | Black double-breasted blazer dress, ruby lining, gold buttons               | Black           | `grove`                          |
| F06  | Vera    | 44  | Brazilian, mixed (parda)                 | 1.67 m, slim, elegant   | S6   | Silver hair in a sleek low chignon                  | Black long-sleeved column dress, burgundy velvet stole                      | Black           | `luna`                           |
| M01  | Rafael  | 31  | Brazilian, mixed (pardo)                 | 1.82 m, athletic        | S7   | Short textured dark-brown crop, low fade            | Black open-collar shirt, black trousers, gold watch with a burgundy dial    | Black           | `basil`                          |
| M02  | Marcos  | 36  | Afro-Brazilian                           | 1.88 m, broad, strong   | S10  | Shaved head; full groomed beard                     | Burgundy fine-knit turtleneck, black wool overcoat                          | Burgundy        | `ember`                          |
| M03  | Eduardo | 46  | Brazilian, Iberian descent               | 1.79 m, lean            | S4   | Salt-and-pepper, swept back; moustache              | Charcoal-black double-breasted suit, ivory shirt, burgundy pocket square    | Black           | `frost`                          |
| M04  | Lucas   | 33  | Brazilian, Central European descent      | 1.84 m, athletic        | S2   | Tousled auburn hair; full copper beard              | Burgundy wool overshirt over a black henley, black trousers                 | Burgundy        | `indie`                          |
| M05  | Ícaro   | 29  | Brazilian, Indigenous and mixed heritage | 1.77 m, slim, athletic  | S8   | Long straight black hair in a low bun; short goatee | Black mandarin-collar shirt with gold buttons, burgundy tailored trousers   | Burgundy        | `jet`                            |
| M06  | Daniel  | 30  | Korean-Brazilian                         | 1.80 m, slim            | S3   | Sleek black hair, side part, short sides            | Ruby velvet shawl-lapel dinner jacket, black shirt                          | Ruby            | `haze` (**changes from female**) |

**Balance:**

- Colours: 6 black-dominant and 6 ruby or burgundy-dominant (women 4 and 2, men 2 and 4).
- Ages: 28 to 46, with two characters over 40.
- Heights: 1.64 to 1.88 m.
- Every skin tone in `AVATAR-DESIGN-SYSTEM.md`, section 6, is used.

### The app slots: a proposal, and a decision for the client

The app saves each player's avatar as one of 12 ids, and the database allows exactly these (`src/lib/avatarStyles.ts`). The new characters therefore replace the pictures behind the existing ids. No id is renamed, and no database change is needed.

**Where it's free, a character echoes its slot's current signature trait:**

| Slot    | Current trait                          | Echo in the new character                   |
| ------- | -------------------------------------- | ------------------------------------------- |
| `amber` | Long wavy red hair                     | Helena's copper-auburn waves                |
| `cleo`  | Voluminous afro, gold hoops            | Isabela's voluminous curls and gold hoops   |
| `koa`   | Locs, headband                         | Camila's locs with gold cuffs               |
| `dune`  | Headscarf with a gold brooch           | Yasmin's head wrap with a gold brooch       |
| `grove` | Long straight black hair, blunt fringe | Akemi's                                     |
| `luna`  | Grey bun, red glasses, pearls          | Vera's silver chignon, ruby glasses, pearls |
| `basil` | Short dark hair, stubble               | Rafael's                                    |
| `ember` | Shaved head, full beard                | Marcos's                                    |
| `frost` | Grey hair, moustache, round glasses    | Eduardo's                                   |
| `indie` | Red beard                              | Lucas's copper beard                        |
| `jet`   | Hair bun, goatee                       | Ícaro's                                     |
| `haze`  | Short pink hair, headphones (female)   | **None.** Daniel is a man                   |

**The decision.** Today there are 7 female slots and 5 male slots. With six women and six men, one female slot must show a man. The proposal is `haze`, whose youthful styling fits the new direction least. Players who chose `haze` would see a different-gender character. The alternative is 7 women and 5 men: drop Daniel and specify a seventh woman for `haze`. **The client decides.** A thirteenth slot would need a migration and app changes, which are not in this phase.

## 2. Specifications

Every character uses the design system's standard expression (warm and confident) and neutral standing pose. Only the differences are listed.

### F01 · Isabela · 28 · slot `cleo` · preview v01 agreed by the client (reported by the owner, 25 Dec; written confirmation pending)

> **Updated 25 Dec to match the approved image** (`previews/mfg-av_f01-isabela_sheet_preview_v01.png`). Where this text and the image differ, the image wins, except the slit, which the version-2 prompt keeps within the store limit, for the client to confirm. Re-render prompts: `FEMALE-PREVIEW-PROMPT-V2.md`.

- **Concept:** a magnetic, warm hostess type. The client's lead female character, kept from the reference sheets.
- **Body:** 1.68 m, slim hourglass, natural proportions.
- **Face:**
  - a soft oval face with defined, high cheekbones;
  - large almond-shaped warm brown eyes (within the size cap) with a slight upward tilt;
  - full, softly arched dark brows;
  - a straight nose with a softly rounded tip;
  - full lips with a defined cupid's bow;
  - a gently tapered chin.
- **Signature features:** high cheekbones; a defined cupid's bow; full, defined dark brows. (The beauty mark of version 1 is dropped: the approved image is the reference for her face.)
- **Skin:** S5, light morena with olive undertones.
- **Hair:** long, voluminous, dark-brown (`#3a2419`) with soft chestnut highlights, in loose glossy waves past the shoulder blades, side-parted with lift at the crown (as in the approved image).
- **Outfit:**
  - a floor-length **ruby satin (`#a3172f`) one-shoulder evening gown**: fitted bodice fully covering the bust, the strap over her **right** shoulder (as in the approved full body), soft gathered draping at the left hip, and a side slit on the left leg. In the approved image the slit goes above mid-thigh; the store limit is mid-thigh (client to confirm);
  - black strappy heels with a thin gold ankle strap.
- **Accessories:** medium gold hoop earrings, a slim gold bangle on the **left** wrist (as in the approved image).
- **Makeup:** soft and natural: defined lashes, a warm rose-ruby lip.
- **Palette:** ruby dominant, black secondary (shoes), gold accent.
- **Silhouette keyword:** _the gown_.

### F02 · Helena · 34 · slot `amber`

- **Concept:** a poised art-gallery curator.
- **Body:** 1.70 m, slim.
- **Face:**
  - a long oval face with a narrow, defined jaw;
  - green eyes, deep-set, with a slight hood;
  - straight auburn brows;
  - a fine straight nose with a high bridge;
  - medium lips;
  - a pointed chin.
- **Signature features:** freckles across the nose and cheeks; green eyes; a high nose bridge.
- **Skin:** S1, fair, cool-neutral, freckled.
- **Hair:** long copper-auburn (`#8a3b1c`) waves, centre-parted, falling to mid-back.
- **Outfit:**
  - a **black velvet wrap midi dress** with long sleeves and a V-neck within the limits;
  - a **burgundy satin sash** tied at the waist;
  - black pointed pumps.
- **Accessories:** gold drop earrings with a small ruby stone.
- **Palette:** black dominant, burgundy secondary, gold accent.
- **Silhouette keyword:** _the wrap dress_.

### F03 · Camila · 30 · slot `koa`

- **Concept:** a confident music producer: radiant, grounded.
- **Body:** 1.66 m, curvy and fuller-figured. The cast's body-diversity anchor, within the base body's ranges.
- **Face:**
  - a round-to-heart face with full cheeks;
  - large dark-brown almond eyes;
  - thick, softly angled brows;
  - a broad nose with a rounded tip;
  - full lips;
  - a rounded chin.
- **Signature features:** a radiant wide smile kept to the standard range; full cheeks; gold cuffs threaded through her locs.
- **Skin:** S9, deep warm brown, with luminous highlights.
- **Hair:** waist-length locs (`#1e1410`, with subtle dark-brown ends), gathered half-up into a high knot, the rest falling behind the shoulders; several thin gold loc cuffs.
- **Outfit:**
  - a **burgundy (`#6f1024`) tailored wide-leg jumpsuit** with a wrap neckline within the limits and long sleeves;
  - a **gold-buckled black belt**;
  - black platform sandals.
- **Accessories:** gold geometric earrings.
- **Palette:** burgundy dominant, black secondary, gold accent.
- **Silhouette keyword:** _the jumpsuit_.

### F04 · Yasmin · 29 · slot `dune`

- **Concept:** an architect: precise, elegant, quietly witty.
- **Body:** 1.64 m, slim.
- **Face:**
  - a heart-shaped face with high cheekbones;
  - large dark-brown almond eyes with dense lashes;
  - strong, dark, defined brows;
  - a slightly aquiline nose;
  - medium-full lips;
  - a delicate chin.
- **Signature features:** strong defined brows; a gently aquiline nose; a fashion head wrap with a gold brooch.
- **Skin:** S4, light olive.
- **Hair:** wrapped in a **black silk head wrap** (an elegant turban style) with a round **gold brooch** at the front. A few dark waves are visible at the temples.
- **Outfit:**
  - a **ruby silk bow-neck blouse** with long sleeves;
  - **black high-waisted cigarette trousers**;
  - a **black long-line blazer** worn open;
  - black pointed flats.
- **Accessories:** long gold drop earrings.
- **Palette:** black dominant, ruby secondary, gold accent.
- **Silhouette keyword:** _the long blazer_.

### F05 · Akemi · 32 · slot `grove`

- **Concept:** a fashion photographer: cool, assured, a hint of mischief.
- **Body:** 1.73 m, tall and slim. The tallest woman.
- **Face:**
  - an oval face with a defined jaw;
  - monolid almond eyes, dark brown;
  - straight soft brows;
  - a small straight nose with a low-to-medium bridge;
  - medium lips;
  - a softly pointed chin.
- **Signature features:** a blunt fringe; monolid eyes with a fine gold liner flick; a small gold ear cuff.
- **Skin:** S3, light golden.
- **Hair:** long, straight, glossy black (`#121012`), to mid-back, with a blunt fringe just above the brows.
- **Outfit:**
  - a **black double-breasted blazer dress** to just above the knee, with **gold buttons** and a glimpse of **ruby satin lining** at the lapels;
  - black block-heel ankle boots.
- **Accessories:** a gold ear cuff, a slim gold watch.
- **Palette:** black dominant, ruby secondary (lining), gold accent.
- **Silhouette keyword:** _the blazer dress_.

### F06 · Vera · 44 · slot `luna`

- **Concept:** a renowned chef and restaurateur: commanding, warm, glamorous.
- **Body:** 1.67 m, slim, upright posture.
- **Face:**
  - a square-oval face with strong cheekbones;
  - warm hazel eyes with a slight hood;
  - softly arched silver-grey brows;
  - a straight, slightly broad nose;
  - medium lips;
  - a defined chin.
  - Age-appropriate fine lines at the eyes and mouth.
- **Signature features:** silver hair; **ruby cat-eye glasses**; pearls.
- **Skin:** S6, light warm brown.
- **Hair:** silver (`#c9c4c0`) hair in a sleek low chignon, with a soft side sweep at the front.
- **Outfit:**
  - a **black long-sleeved column dress** with a boat neckline;
  - a **burgundy velvet stole** over the shoulders;
  - black pumps.
- **Accessories:** ruby cat-eye glasses with gold temples, pearl stud earrings, a single short pearl strand.
- **Palette:** black dominant, burgundy secondary, gold and ivory (pearl) accents.
- **Silhouette keyword:** _the column and stole_.

### M01 · Rafael · 31 · slot `basil` · preview v01 agreed by the client (reported by the owner, 25 Dec; written confirmation pending)

> **Updated 25 Dec to match the approved image** (`previews/mfg-av_m01-rafael_sheet_preview_v01.png`). Where this text and the image differ, the image wins, except the shirt's opening, which the version-2 prompt keeps within the store limit, for the client to confirm. Re-render prompts: `MALE-PREVIEW-PROMPT-V2.md`.

- **Concept:** a charismatic restaurateur and host. The client's lead male character, kept from the reference sheets.
- **Body:** 1.82 m, fit, muscular and athletic, with broad shoulders and chest (as approved; more muscular than version 1 specified).
- **Face:**
  - a square-oval face with a strong, defined jaw;
  - dark-brown almond eyes, slightly deep-set;
  - thick, straight dark brows;
  - a straight nose with a slight bump at the bridge;
  - medium-full lips;
  - a squared chin.
- **Signature features:** a strong square jaw under a short full beard with a defined moustache; a few faint grey hairs at the chin; a relaxed closed-mouth half-smile.
- **Skin:** S7, medium warm morena.
- **Hair:** short, dark-brown, almost black (`#1f1612`); a textured crop with a slight wave on top; low skin fade at the sides.
- **Facial hair:** a short full beard, neatly trimmed and shaped at the cheek line.
- **Outfit:**
  - a **black shirt** with a soft matte sheen, the cuffs turned back once. Open by two buttons at most (store limit); the approved image shows it open further (client to confirm);
  - **slim black tailored trousers**;
  - a black leather belt with a small gold buckle;
  - black leather penny loafers.
- **Accessories:** a **gold watch with a burgundy dial** on the left wrist.
- **Palette:** black dominant, burgundy (the dial) and gold accents. All black, as in the client's references.
- **Silhouette keyword:** _the open collar_.

### M02 · Marcos · 36 · slot `ember`

- **Concept:** a former athlete, now a sports-medicine doctor: calm, protective, quietly funny.
- **Body:** 1.88 m, broad and strong. The tallest man, within the base body's ranges (no bodybuilder bulk).
- **Face:**
  - a broad square face with prominent cheekbones;
  - dark-brown eyes, slightly hooded;
  - thick, low brows;
  - a broad nose;
  - full lips;
  - a strong chin.
- **Signature features:** a shaved head; a full, groomed beard with a sharp cheek line; prominent cheekbones.
- **Skin:** S10, deep espresso.
- **Hair:** a cleanly shaved head with a soft sheen (not oily).
- **Facial hair:** a full black beard (`#100c0b`), about 2 cm, groomed.
- **Outfit:**
  - a **burgundy fine-knit turtleneck**;
  - a **black wool overcoat**, knee-length, worn open;
  - charcoal tailored trousers;
  - black leather boots.
- **Accessories:** a gold signet ring.
- **Palette:** burgundy dominant, black secondary, gold accent.
- **Silhouette keyword:** _the long coat_.

### M03 · Eduardo · 46 · slot `frost`

- **Concept:** an architect and wine collector: refined, playful under the polish.
- **Body:** 1.79 m, lean.
- **Face:**
  - a long rectangular face;
  - grey-green eyes with smile lines;
  - salt-and-pepper brows;
  - a long, slightly aquiline nose;
  - thin-to-medium lips;
  - a defined chin.
  - Age-appropriate forehead and eye lines.
- **Signature features:** a groomed salt-and-pepper moustache with light stubble; **thin round gold-rimmed glasses**; smile lines.
- **Skin:** S4, light olive.
- **Hair:** salt-and-pepper (`#8d8781` with darker strands), medium-short, swept back with natural volume.
- **Outfit:**
  - a **charcoal-black double-breasted suit** with peak lapels;
  - an ivory shirt with an open collar;
  - a **burgundy silk pocket square**;
  - black oxfords.
- **Accessories:** gold cufflinks, the round gold glasses.
- **Palette:** black dominant, burgundy and ivory secondary, gold accent.
- **Silhouette keyword:** _the double-breasted suit_.

### M04 · Lucas · 33 · slot `indie`

- **Concept:** a furniture designer and craftsman: warm, easygoing, attentive.
- **Body:** 1.84 m, athletic.
- **Face:**
  - an oval face with a strong brow ridge;
  - blue-grey eyes;
  - copper brows;
  - a straight, slightly broad nose;
  - medium lips;
  - a rounded chin under the beard.
- **Signature features:** a full trimmed copper beard; blue-grey eyes; a strong brow ridge.
- **Skin:** S2, fair warm, with faint freckles on the cheeks.
- **Hair:** tousled auburn (`#7a3a1d`), medium length on top, shorter at the sides.
- **Facial hair:** a full copper (`#9a4a22`) beard, trimmed to about 1.5 cm.
- **Outfit:**
  - a **burgundy wool overshirt** worn open as a light jacket;
  - a **black henley**;
  - black slim tailored trousers;
  - black Chelsea boots.
- **Accessories:** a gold ring.
- **Palette:** burgundy dominant, black secondary, gold accent.
- **Silhouette keyword:** _the layered overshirt_ (the cast's most relaxed look, still elegant).

### M05 · Ícaro · 29 · slot `jet`

- **Concept:** a landscape architect and photographer: serene, curious, intense focus.
- **Body:** 1.77 m, slim and athletic.
- **Face:**
  - a diamond-shaped face with high, broad cheekbones;
  - dark-brown almond eyes;
  - straight black brows;
  - a straight nose with a medium bridge;
  - full lips;
  - a defined chin.
- **Signature features:** high, broad cheekbones; long black hair in a low bun; a short goatee with a light moustache.
- **Skin:** S8, warm bronze.
- **Hair:** long, straight, black (`#0f0d0d`), tied in a low bun at the nape, with a few loose strands at the temples.
- **Facial hair:** a short, neat goatee and a light moustache.
- **Outfit:**
  - a **black mandarin-collar shirt** in silk-cotton, with small **gold buttons**;
  - **burgundy tailored trousers**;
  - black leather loafers.
- **Accessories:** a slim gold bracelet.
- **Palette:** burgundy dominant (trousers), black secondary, gold accent.
- **Silhouette keyword:** _the mandarin collar_.

### M06 · Daniel · 30 · slot `haze` (**decision pending**: the slot changes from female to male)

- **Concept:** a jazz pianist: polished, warm, a little shy until he smiles.
- **Body:** 1.80 m, slim.
- **Face:**
  - a long oval face with a defined jaw;
  - hooded almond eyes, dark brown;
  - straight, softly tapered brows;
  - a straight nose with a medium-low bridge;
  - medium lips;
  - a slightly pointed chin.
- **Signature features:** a sleek side-parted hairstyle; clean-shaven; hooded eyes.
- **Skin:** S3, light golden.
- **Hair:** black (`#121012`), sleek, side-parted on top, short at the sides, with natural movement.
- **Facial hair:** none (clean-shaven).
- **Outfit:**
  - a **ruby velvet shawl-lapel dinner jacket**;
  - a **black shirt** with the collar open by one button;
  - slim black trousers;
  - black patent shoes.
- **Accessories:** a gold ring, a slim gold watch.
- **Palette:** ruby dominant, black secondary, gold accent.
- **Silhouette keyword:** _the velvet dinner jacket_.

## 3. Distinctness at thumbnail size

At the app's smallest avatar size, each character must be recognisable by **hair outline plus dominant colour**:

| Hair outline                  | Ruby or burgundy dominant | Black dominant |
| ----------------------------- | ------------------------- | -------------- |
| Long, voluminous curls        | Isabela                   |                |
| Long waves, centre part       |                           | Helena         |
| Locs, high knot               | Camila                    |                |
| Head wrap                     |                           | Yasmin         |
| Long straight, blunt fringe   |                           | Akemi          |
| Low chignon, glasses          |                           | Vera           |
| Short textured crop, beard    |                           | Rafael         |
| Shaved head, full beard       | Marcos                    |                |
| Swept-back grey, glasses      |                           | Eduardo        |
| Tousled, copper beard         | Lucas                     |                |
| Long hair in a bun, goatee    | Ícaro                     |                |
| Sleek side part, clean-shaven | Daniel                    |                |

No two characters share both an outline and a dominant colour.

## 4. What happens after approval (not done)

1. Your approval of this cast, or the changes to it. The client decides the slot question.
2. Previews of the remaining ten, from prompts built the same way as the two in this folder.
3. The final art, then the app files (`ASSET-NAMING-CONVENTION.md`), the screen-reader descriptions in three languages, and a new test build. Each step needs its own approval.

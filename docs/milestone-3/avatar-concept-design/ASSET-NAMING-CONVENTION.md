# Avatar asset naming convention

25 December 2026, version 1. One way of naming every avatar file, from references through previews and final art to the app's files and, later, 3D assets. Then anyone can tell what a file is, whose it is, what stage it's at and which version it is, without opening it.

## 1. The pattern

```
mfg-av_<subject>_<view>_<stage>[-cNN]_v<NN>.<ext>
```

| Part        | What it says                                                                                                              | Examples                                                                                                                                                   |
| ----------- | ------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mfg-av`    | The project and asset family (Multifulgame, avatar). Always first                                                         | `mfg-av`                                                                                                                                                   |
| `<subject>` | Whose it is: a character's code and name, a reference, or something shared                                                | `f01-isabela`, `m01-rafael`, `ref-client01`, `cast`, `system`                                                                                              |
| `<view>`    | What it shows                                                                                                             | `portrait`, `fullbody`, `sheet`, `face-closeup`, `turnaround-front`, `turnaround-side`, `turnaround-back`, `expression-smile`, `palette`, `material-satin` |
| `<stage>`   | How far along it is                                                                                                       | `ref`, `sketch`, `concept`, `preview`, `final`                                                                                                             |
| `-cNN`      | Optional: the candidate number, for the several outputs of one generation round. Dropped once one is chosen and renamed   | `-c01`, `-c07`                                                                                                                                             |
| `v<NN>`     | The version, two digits, starting at `v01`. A new version for every change after review; never overwrite an approved file | `v01`, `v02`                                                                                                                                               |
| `<ext>`     | The format, lower case                                                                                                    | `png`, `webp`, `psd`, `kra`, `blend`, `glb`, `ktx2`, `json`, `md`                                                                                          |

**The rules:**

- **Lower case ASCII only.** Accents are removed: Ícaro becomes `icaro`.
- No spaces.
- `_` separates parts; `-` joins words inside a part.
- No dates in names: dates go in the manifest.
- The **character code never changes**, even if the character is renamed, so `f01` is always the first female character.
- A character's name in files is its slug: `f01-isabela`, `f02-helena`, `f03-camila`, `f04-yasmin`, `f05-akemi`, `f06-vera`, `m01-rafael`, `m02-marcos`, `m03-eduardo`, `m04-lucas`, `m05-icaro`, `m06-daniel`.

**Examples:**

| File                                              | Meaning                                                                   |
| ------------------------------------------------- | ------------------------------------------------------------------------- |
| `mfg-av_ref-client01_sheet_ref_v01.png`           | The client's reference sheet "01 3D semirrealista" (in `references/`)     |
| `mfg-av_ref-client03_sheet_ref_v01.png`           | The client's reference sheet "03 3D estilizado"                           |
| `mfg-av_f01-isabela_portrait_preview-c03_v01.png` | Isabela's portrait, preview stage, candidate 3 of a round                 |
| `mfg-av_f01-isabela_portrait_preview_v01.png`     | The chosen portrait preview                                               |
| `mfg-av_m01-rafael_fullbody_final_v02.png`        | Rafael's full-body final art, second approved version                     |
| `mfg-av_cast_sheet_preview_v01.png`               | A presentation sheet with several characters                              |
| `mfg-av_m01-rafael_sheet_preview_v01.png`         | Rafael's presentation sheet (portrait and full body, with frame and name) |

## 2. The folders

Inside `docs/milestone-3/avatar-concept-design/`. Large binaries can live in a shared drive with the same structure. Only the Markdown and the small references need to be in the repository.

```
avatar-concept-design/
  REFERENCE-ANALYSIS.md, AVATAR-DESIGN-SYSTEM.md, ... (the specifications)
  references/   the client's and the project's references, never edited
  previews/     generated preview candidates and the chosen previews       (made when images exist)
  sheets/       presentation sheets made in layout                         (made when images exist)
  final/        approved final art, masters at full size                   (after approval)
  manifest.json one entry per image: see section 4                         (made with the first preview)
```

## 3. The app's files: a different name, on purpose

The app doesn't know character names. It shows **slots**, the 12 avatar ids a player can choose, and loads each picture from:

```
src/assets/avatars/styles/<look>/<slot id>.webp
```

- **`<look>`** is the style's name. It must be lower-case words joined by hyphens (`AVATAR_STYLE_NAME` in `src/lib/avatarStyles.ts`). **Proposed: `premium-3d`.**
- **`<slot id>`** is one of `amber, basil, cleo, dune, ember, frost, grove, haze, indie, jet, koa, luna`. Never rename them: players' choices are saved by id.
- **The file:** 4:5, at least 640 × 800 (800 × 1000 recommended), WebP, at most 150 KB, made from the character's approved `portrait_final` master.
- **The mapping** from character to slot is kept in the manifest (`CHARACTER-SPECIFICATIONS.md` has the proposal). For example:

  ```
  mfg-av_f01-isabela_portrait_final_v01.png  →  src/assets/avatars/styles/premium-3d/cleo.webp
  mfg-av_m01-rafael_portrait_final_v01.png   →  src/assets/avatars/styles/premium-3d/basil.webp
  ```

- **Nothing goes into `src/` in this phase.** The app is unchanged until the final art is approved, then a separate approved step adds the 12 files and switches the look.

## 4. The manifest

One JSON file, `manifest.json`, with an entry per image. It records what a file name can't:

```json
{
  "file": "previews/mfg-av_f01-isabela_portrait_preview_v01.png",
  "character": "F01",
  "slot": "cleo",
  "view": "portrait",
  "stage": "preview",
  "version": 1,
  "candidate_of": "mfg-av_f01-isabela_portrait_preview-c03_v01.png",
  "prompt": "FEMALE-PREVIEW-PROMPT.md, Prompt A, F01-v1",
  "tool": "<generator and model version>",
  "seed": "<if the tool shows one>",
  "settings": "<aspect ratio, quality and other settings>",
  "made_by": "<person>",
  "made_on": "<YYYY-MM-DD>",
  "licence": "<the tool's terms for commercial use, checked on YYYY-MM-DD>",
  "approved": false,
  "sha256": "<file hash>"
}
```

**Never record** passwords, account e-mails, API keys or anything from a real person.

## 5. Later: 3D assets (named here, not made now)

So the names stay the same when the 3D milestone starts:

| Asset                       | Pattern                                                                                                        | Example                                   |
| --------------------------- | -------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Base bodies                 | `mfg-av_base-f_body_lod<N>_v<NN>.glb`, `mfg-av_base-m_body_…`                                                  | `mfg-av_base-f_body_lod0_v01.glb`         |
| The shared skeleton         | `mfg-av_rig-humanoid_v<NN>.glb`                                                                                | `mfg-av_rig-humanoid_v01.glb`             |
| A character's head and hair | `mfg-av_<code-slug>_<part>_lod<N>_v<NN>.glb`                                                                   | `mfg-av_m01-rafael_hair_lod0_v01.glb`     |
| Outfits                     | `mfg-av_outfit-<code>-<garment>_lod<N>_v<NN>.glb`                                                              | `mfg-av_outfit-f01-gown_lod1_v01.glb`     |
| Accessories                 | `mfg-av_acc-<item>_v<NN>.glb`                                                                                  | `mfg-av_acc-glasses-round-gold_v01.glb`   |
| Textures                    | `mfg-av_<asset>_<map>_<size>.ktx2`, with `basecolor`, `normal`, `orm` (occlusion, roughness, metalness), `sss` | `mfg-av_outfit-f01-gown_normal_2048.ktx2` |
| Morph targets               | `<area>_<feature>_<direction>`, lower case                                                                     | `face_jaw_width`, `face_lip_fullness`     |
| Source files                | the same name as the export, with the tool's extension                                                         | `mfg-av_outfit-f01-gown_v01.blend`        |

`lod0` is the close-up model (creator and profile), and higher numbers are lighter models for games. The budgets are in `docs/avatars/future-avatar-system.md`.

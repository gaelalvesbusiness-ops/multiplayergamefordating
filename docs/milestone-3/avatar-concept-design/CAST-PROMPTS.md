# The whole cast in the approved style: how to make the images

25 December 2026. On 25 Dec the owner relayed the client's instruction: **"implement these style for avatar concepts"**, meaning the style of the approved Isabela and Rafael previews. Keep the client's original message on the agreed platform as the record.

This file explains how to make the other ten characters match those two. Each character has its own prompt file, ready to copy. **No image has been generated here:** this environment has no image-generation tool.

## The 12 characters and their prompt files

| Code | Character | Proposed app slot | Prompts                                                         | State                                                            |
| ---- | --------- | ----------------- | --------------------------------------------------------------- | ---------------------------------------------------------------- |
| F01  | Isabela   | `cleo`            | `FEMALE-PREVIEW-PROMPT-V2.md` (re-render of the approved image) | Preview agreed by the client; full-size re-render to do          |
| F02  | Helena    | `amber`           | `prompts/F02-HELENA-PROMPT.md`                                  | Preview v01 agreed by the client (reported by the owner, 25 Dec) |
| F03  | Camila    | `koa`             | `prompts/F03-CAMILA-PROMPT.md`                                  | Preview v01 agreed by the client (reported by the owner, 25 Dec) |
| F04  | Yasmin    | `dune`            | `prompts/F04-YASMIN-PROMPT.md`                                  | Preview v01 agreed by the client (reported by the owner, 25 Dec) |
| F05  | Akemi     | `grove`           | `prompts/F05-AKEMI-PROMPT.md`                                   | Preview v01 agreed by the client (reported by the owner, 25 Dec) |
| F06  | Vera      | `luna`            | `prompts/F06-VERA-PROMPT.md`                                    | Preview v01 agreed by the client (reported by the owner, 25 Dec) |
| M01  | Rafael    | `basil`           | `MALE-PREVIEW-PROMPT-V2.md` (re-render of the approved image)   | Preview agreed by the client; full-size re-render to do          |
| M02  | Marcos    | `ember`           | `prompts/M02-MARCOS-PROMPT.md`                                  | Preview v01 agreed by the client (reported by the owner, 25 Dec) |
| M03  | Eduardo   | `frost`           | `prompts/M03-EDUARDO-PROMPT.md`                                 | Preview v01 agreed by the client (reported by the owner, 25 Dec) |
| M04  | Lucas     | `indie`           | `prompts/M04-LUCAS-PROMPT.md`                                   | Preview v01 agreed by the client (reported by the owner, 25 Dec) |
| M05  | Ícaro     | `jet`             | `prompts/M05-ICARO-PROMPT.md`                                   | Preview v01 agreed by the client (reported by the owner, 25 Dec) |
| M06  | Daniel    | `haze`            | `prompts/M06-DANIEL-PROMPT.md`                                  | Preview v01 agreed (reported 25 Dec); **6/6 or 7/5 still open**  |

Each prompt file has:

- a portrait prompt (4:5) and a full-body prompt (2:3);
- a negative prompt;
- the character's own checks.

Every prompt uses the same style, lighting and backdrop text that produced the approved Isabela and Rafael. Only the character's description changes.

## How to make them match Isabela and Rafael

1. **Same tool, same model, same settings** as the approved previews. Changing any of them changes the look more than any prompt can fix.
2. **Use Isabela and Rafael as a _style_ reference, never a face reference.**
   - If the tool has a style-reference option, give it the approved images: `previews/mfg-av_f01-isabela_fullbody_preview_v01.png` for the women and `previews/mfg-av_m01-rafael_fullbody_preview_v01.png` for the men.
   - If the tool only has a reference that copies the person, don't use it here. The new characters would start to look like Isabela and Rafael. Rely on the prompt and the identical settings instead.
3. **The portrait first,** 4–8 candidates. Pick the one that best matches the character's checks.
4. **Then the full body,** giving the chosen portrait as the character reference, so the face stays the same, and 4–8 candidates.
5. **One image per file,** at the full size in the prompt file. Not a split sheet: the app needs a full-size portrait.
6. **Name the files** as in the prompt file's table, and put them in `previews/`.
7. **Line them up.** Every few characters, place all the portraits side by side with Isabela and Rafael and check:
   - **the same finish:** light from the upper left, a gold rim light, the same backdrop, the same level of realism;
   - **twelve different people:** no two faces alike;
   - **each character recognisable at a small size** by hair outline and main colour (`CHARACTER-SPECIFICATIONS.md`, section 3).
8. **Send them to me.** I'll check each against its specification and the store limits, and record it in `manifest.json`. Tell me the tool and model as well.

## The same limits for every character

The prompts already include them. Check them in every image anyway:

- clearly adults, ages 28 to 46;
- **no cleavage, no slit above mid-thigh, no bare chest**, nothing sheer;
- neutral standing poses, no fashion poses;
- no text, frames or logos in the image: names and frames are added in layout or by the app;
- no costume clichés (for example, nothing "tribal" for Ícaro): modern, elegant clothes only.

## After the images (each step needs its own approval)

1. **The client approves each character,** in writing, and decides 6/6 or 7/5.
2. **Final art:** the twelve chosen portraits as masters, at full size.
3. **The app** shows a new look only when **all 12 pictures** exist. With fewer, every screen keeps today's avatars. Once all 12 are approved:
   - put them at `src/assets/avatars/styles/premium-3d/<slot>.webp` (4:5, at least 640 × 800, WebP, at most 150 KB);
   - switch the look;
   - update the screen-reader descriptions in the three languages;
   - run the tests;
   - build a new test APK.

   **Nothing in the app has been changed yet.**

4. **Before any store use,** check the image tool's terms for commercial use.

# The avatar style preview

The client asked for one avatar style that every game will share, and wants realistic, attractive characters: no silhouettes and no cartoons. Before any avatar system is built, they choose from three styles. This page shows those three styles with the same two characters, and shows them inside the app's own screens.

It is a visual prototype only. It changes no avatar, no profile, no table and no game. The complete avatar creator, animation and 3D multiplayer belong to the next milestone: [future-avatar-system.md](future-avatar-system.md) plans them.

## Where it is

- **Page:** `/dev/avatar-preview` on the development server (`npm run dev`, then http://localhost:5173/dev/avatar-preview). It needs no login, and the page itself reads nothing from Supabase; the app around it still checks for a login, as on every page.
- **Code:** `src/dev/avatarPreview/`
  - `content.ts`: the three styles, the two characters, the file names, and how artwork is found. Pure data, tested in `tests/avatarPreview.test.ts`.
  - `artwork.ts`: finds the images in `art/` with Vite's `import.meta.glob`.
  - `art.tsx`: `ArtFrame`, one character in one style, and `DraftMark`, the "Rascunho" ribbon.
  - `screens.tsx`: phone-sized copies of the profile, Discover, a new match, Verdade ou Desafio and Modo Casal, drawn with the app's styles and the real `SpinningWheel`.
  - `AvatarPreviewPage.tsx`: the page.
  - `art/`: where the 12 images go. Its `README.md` lists them.
- **Route:** in `developmentRoutes` in `src/routes/router.tsx`, written there rather than in `paths.ts`.

## Kept out of production

`developmentRoutes` is `import.meta.env.DEV ? [...] : []`. A production build replaces `import.meta.env.DEV` with `false`, so the route, the lazy import and everything under `src/dev/` are left out of the bundle, images included. Nothing else imports `src/dev/`.

A test checks that the route only appears inside that list. After `npm run build`, `dist/` contains none of the page's texts, its path or its image names: the check is in [Verifying](#verifying).

## The styles and the characters

| Style                          | In short                                                                                     |
| ------------------------------ | -------------------------------------------------------------------------------------------- |
| Modelo 1 — 3D Semirrealista    | Real-time 3D, natural proportions, detailed skin and hair, cinematic light. **Recommended.** |
| Modelo 2 — Ilustração Realista | Hand-painted digital art. Beautiful in portraits, with no path to 3D or animation.           |
| Modelo 3 — 3D Estilizado       | 3D with slightly stylized features. Lightest on phones and simplest to customise.            |

Two invented adults appear in every style, so the client compares styles, not people:

- **Isabela, 28:** long wavy dark-brown hair, brown eyes, light morena skin; wine satin blouse, black tailored trousers, gold hoops.
- **Rafael, 31:** short dark hair with a low fade, trimmed beard, dark-brown eyes, morena skin; graphite blazer over a black shirt, dark trousers, gold watch.

Each has a portrait (4:5) and a full-body view (2:3) per style: 12 images. The screen examples use the selected style; the screenshots use Modelo 1.

## The artwork

No image-generation tool was available when this was built, so **the 12 images don't exist yet**. Until they do, every place shows a dashed "Imagem pendente" frame with the expected file name, and every block that becomes a screenshot carries a diagonal "Rascunho — sem a arte final" ribbon. None of it stands in for an avatar.

**Final phase, 24 December 2026:** the brief mentioned three concept images. They were searched for on this computer: the package's `arte\` folder (only its LEIA-ME), `src/dev/avatarPreview/art/` (only its README), the Documents, Downloads, Desktop and Pictures folders, by image names with "modelo", "avatar", "concept", "isabela" or "rafael". **None of the concept images was found.** The search turned up only the preview's own draft screenshots (`rascunho\`), an old app screenshot, and one portrait (`Documents\Teal-Bordered Portrait Avatar.png`) that isn't a style concept for the two characters. It was not used, and neither were unrelated images in Downloads. The 12 files still needed are the ones in the table of `src/dev/avatarPreview/art/README.md` (`modelo-<1|2|3>-<feminino|masculino>-<retrato|corpo>`). Until they exist, the preview stays a draft and nothing from it is sent. In the same phase, the assumptions were corrected: body customisation is height and build only, with **no intimate customisation** ([future-avatar-system.md](future-avatar-system.md)).

The images, their prompts and the checks before using them are in the client package outside the repository, `C:\Users\root\Documents\multifulgame-avatar-preview\`:

- `PROMPTS-PARA-AS-IMAGENS.md`: character sheets, the three style specifications, the 12 prompts, the consistency workflow, licensing and quality checks.
- `arte\`: where the images go before the screenshots are taken.

File names are `modelo-<1|2|3>-<feminino|masculino>-<retrato|corpo>`, in PNG, WebP or JPEG. PNG is used if several formats are present. Names are matched without regard to case.

## The screenshots

`node ferramentas\gerar-imagens.mjs`, run in the package folder:

1. copies the images from `arte\` to `src/dev/avatarPreview/art/`;
2. **refuses to take the final screenshots while any of the 12 images is missing** (`--rascunho` takes a draft set into `rascunho\`, with the ribbon);
3. starts Vite on 127.0.0.1:5199 with the **test** project's public settings from `.env.testproject.local` (it stops if they point anywhere else), and blocks every request that leaves the computer;
4. opens the page in headless Chrome, in Brazilian Portuguese, at twice the pixel density, and saves each `[data-capture]` block;
5. stops the server and writes `SHA256SUMS.txt`.

| File                                | Block                  |
| ----------------------------------- | ---------------------- |
| `01-comparacao-avatares.png`        | `comparacao`, Modelo 1 |
| `02-modelo-3d-semirrealista.png`    | `modelo`, `?modelo=1`  |
| `03-modelo-ilustracao-realista.png` | `modelo`, `?modelo=2`  |
| `04-modelo-3d-estilizado.png`       | `modelo`, `?modelo=3`  |
| `05-exemplo-perfil.png`             | `tela`, `?tela=perfil` |
| `06-exemplo-match.png`              | `tela`, `?tela=match`  |
| `07-exemplo-multiplayer.png`        | `tela`, `?tela=jogo`   |
| `08-exemplo-modo-casal.png`         | `tela`, `?tela=casal`  |

It also warns about images that aren't 4:5 or 2:3 within 3%, or are narrower than 800 pixels.

It uses `playwright-core` from `C:\Users\root\Documents\multifulgame-local-backend` and the installed Chrome: nothing was added to this project's dependencies.

## Verifying

```sh
npm run check        # types, lint, formatting
npm test             # includes tests/avatarPreview.test.ts
npm run build
grep -rl "avatar-preview\|Escolha o estilo\|Rascunho\|modelo-1-feminino" dist   # prints nothing
```

## Removing it

Delete `src/dev/avatarPreview/`, `tests/avatarPreview.test.ts`, this folder's `avatar-preview.md`, and the route's entry in `developmentRoutes`. Nothing else depends on it.

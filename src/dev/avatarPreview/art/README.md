# Artwork for the avatar style preview

Put the 12 concept images here. The development page `/dev/avatar-preview` shows them as soon as they're added. Until then it shows a dashed "Imagem pendente" frame in each place.

Only the development page reads this folder, so no image here goes into a production build or an APK.

| File (PNG, WebP or JPG)      | What it shows                           | Size                     |
| ---------------------------- | --------------------------------------- | ------------------------ |
| `modelo-1-feminino-retrato`  | Isabela, semi-realistic 3D, portrait    | 4:5, e.g. 1080 × 1350 px |
| `modelo-1-feminino-corpo`    | Isabela, semi-realistic 3D, full body   | 2:3, e.g. 1024 × 1536 px |
| `modelo-1-masculino-retrato` | Rafael, semi-realistic 3D, portrait     | 4:5                      |
| `modelo-1-masculino-corpo`   | Rafael, semi-realistic 3D, full body    | 2:3                      |
| `modelo-2-feminino-retrato`  | Isabela, realistic digital illustration | 4:5                      |
| `modelo-2-feminino-corpo`    | Isabela, realistic digital illustration | 2:3                      |
| `modelo-2-masculino-retrato` | Rafael, realistic digital illustration  | 4:5                      |
| `modelo-2-masculino-corpo`   | Rafael, realistic digital illustration  | 2:3                      |
| `modelo-3-feminino-retrato`  | Isabela, stylized realistic 3D          | 4:5                      |
| `modelo-3-feminino-corpo`    | Isabela, stylized realistic 3D          | 2:3                      |
| `modelo-3-masculino-retrato` | Rafael, stylized realistic 3D           | 4:5                      |
| `modelo-3-masculino-corpo`   | Rafael, stylized realistic 3D           | 2:3                      |

The prompts for making them, and what to check before using them, are in `C:\Users\root\Documents\multifulgame-avatar-preview\PROMPTS-PARA-AS-IMAGENS.md`. The package's tool, `ferramentas\gerar-imagens.mjs`, copies images from the package's `arte\` folder to here before taking the screenshots.

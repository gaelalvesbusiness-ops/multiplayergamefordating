# The future avatar system: a technical plan

This plan is for the next milestone. **None of it is implemented.** The current avatars (`src/lib/avatars.ts`, 12 illustrated avatars, their ids stored in `profiles.avatar_id`) are unchanged. The [style preview](avatar-preview.md) is where the client chooses the look. This document covers what building it would take, in this stack: React 19, TypeScript, Vite, Supabase (Postgres, Realtime, Storage, Edge Functions) and Capacitor for Android and iOS.

## Recommendation in brief

- **Style:** Modelo 1, semi-realistic 3D. Modelo 3, stylized 3D, uses the same pipeline at lower cost and is the fallback if phones or budget require it. Modelo 2, illustration, has no path to customisation at scale, to animation or to 3D games.
- **Rendering:** three.js through React Three Fiber, inside the existing app, loaded only on screens that show 3D.
- **Assets:** glTF 2.0 (`.glb`), on one shared humanoid skeleton:
  - modular parts: body, head, hair, clothing slots and accessories;
  - morph targets for the face and body;
  - decals for tattoos.
- **Data:** an avatar is a small, versioned JSON configuration, saved through a validating database function. Lists, cards and seats show a 2D render of it, and live 3D appears only in the creator and the dedicated 3D screens.
- **Multiplayer:** Supabase Realtime broadcast carries events, such as "wave" or "spin started with seed N", never per-frame transforms. Game state stays in Postgres, as it is today.
- **Own the assets.** Don't depend on a hosted avatar service. Ready Player Me, the best-known one, closed its public services on 31 January 2026 after Netflix bought it. Apps built on it lost their avatars.

## 1. How an avatar is made up

```
configuration (JSON, per player)  ──►  catalogue (items, assets, prices)  ──►  renderer
        │                                                                     ├─ 2D render (lists, cards, seats)
        └─ validated against the player's entitlements when saved            └─ live 3D (creator, profile, Modo Casal, 3D games)
```

A configuration names items and parameters. It never contains geometry or images:

```json
{
  "version": 1,
  "body": { "base": "feminino", "height": 0.4, "build": 0.55 },
  "skin": { "tone": "tone-07" },
  "face": {
    "preset": "face-03",
    "morphs": { "jaw": 0.2, "nose_width": -0.1, "lip_fullness": 0.3 }
  },
  "eyes": { "color": "#5a3a22" },
  "hair": { "style": "hair-long-wavy", "color": "#2b1a12" },
  "outfit": {
    "top": "top-satin-blouse-wine",
    "bottom": "bottom-tailored-black",
    "shoes": "shoes-heels-black"
  },
  "accessories": ["earrings-gold-hoops"],
  "tattoos": [{ "item": "tattoo-floral-01", "slot": "forearm-left", "scale": 0.8 }]
}
```

`version` lets the format change without breaking saved avatars: the client upgrades older versions when reading them.

## 2. Rendering

| Option                           | Fit                                                                                                                                                                                           |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **three.js + React Three Fiber** | **Recommended.** The same React and TypeScript as the app. Mature glTF, morph-target, skinning and KTX2 support. `@react-three/drei` adds helpers. Lazy-loaded, so other screens pay nothing. |
| Babylon.js                       | Capable and well documented. Larger, and less natural inside React components.                                                                                                                |
| PlayCanvas engine                | Good mobile performance. Its strength is its editor, which this project wouldn't use.                                                                                                         |
| Unity or Unreal                  | High fidelity, but a second runtime embedded in the app (or a separate app). Large downloads, and a poor fit with Capacitor and the existing React screens.                                   |
| Native (SceneKit, Filament)      | Best performance, but two separate implementations, one for iOS and one for Android, and none for the web build.                                                                              |

Capacitor runs the app in the system WebView, which supports WebGL 2 on current Android and iOS versions. Test early on a low-end Android phone: that is where 3D in a WebView is weakest.

Rules for phones:

- **2D wherever possible.** Discover cards, match lists, seats, chats and notifications show a rendered image of the avatar. Live 3D appears only in the creator, on the profile's main view, in Modo Casal's scene and in 3D games.
- Load the 3D code (`three`, the renderer and loaders) as a separate chunk, only on screens that use it.
- Render on demand (`frameloop="demand"`) when nothing animates, cap the pixel ratio at 2, and stop rendering when the screen is hidden.
- Free GPU memory (geometries, textures, materials) when leaving a 3D screen.

### Budgets to start from

These are starting targets, to confirm on a low-end test phone in the first phase:

| Item                     | Close-up (creator, profile) | In a game, two on screen |
| ------------------------ | --------------------------- | ------------------------ |
| Triangles, per character | about 30,000–50,000         | about 10,000–15,000      |
| Textures                 | 2048 px, KTX2 compressed    | 1024 px, KTX2 compressed |
| Bones                    | up to about 75              | the same skeleton        |
| Materials or draw calls  | up to about 8               | up to about 5 (atlased)  |

Modelo 3 can go lower still: simpler skin shading with no subsurface scattering, and smaller textures.

## 3. Assets and the pipeline

- **Format:** glTF 2.0 binary (`.glb`):
  - geometry compressed with meshopt or Draco;
  - textures in KTX2 (Basis Universal);
  - assets optimised with `gltf-transform`, as a build step for art, not for the app.
- **One skeleton for everyone:** humanoid bone names compatible with common animation sources, so every animation plays on every avatar. VRM, a glTF-based humanoid avatar format (with `@pixiv/three-vrm`), suits stylized avatars and is worth evaluating for Modelo 3.
- **Bodies:** two adult base bodies, feminino and masculino, each with general morphs only: height and build. No intimate body customisation (see section 4).
- **Faces:** morph targets for the face shape (jaw, cheeks, nose, lips, brows, eye shape), with presets to start from. Optionally, a standard set of expression blend shapes for animation.
- **Hair:** separate meshes with hair cards, which are cheaper on phones than strands, tinted by a material parameter.
- **Clothing:** one mesh per item and slot, fitted and skinned to both base bodies, with masks that hide the body underneath so the skin doesn't show through.
- **Accessories:** attached to bones through sockets (ears, wrist, neck, head).
- **Tattoos:** catalogue images composited into the skin texture at chosen slots (forearm, shoulder, back, ankle), or projected as decals. Catalogue only at first: no uploaded images, which would need moderation.
- **Authoring:** Blender, where the artists work. Sources to evaluate:
  - **MPFB (MakeHuman for Blender):** its bundled assets are CC0, its code is GPL, and characters exported from official MakeHuman can be used under CC0. Confirm the export conditions on the project's licence page before relying on it.
  - **Mixamo:** free animations and auto-rigging with an Adobe account. Check its current terms; generally its animations may be used in projects, but the raw files may not be redistributed.
  - **Commissioned art.** For a premium look, especially Modelo 1, a character artist and a technical artist are the realistic path.
- **MetaHuman:** built for high-end real-time rendering. Even reduced, it is far heavier than a phone WebView budget. If considered, check its current licence for use outside Unreal Engine.
- **Avatar services** (hosted creators and SDKs): fast to start, but they put the most visible part of the app in a vendor's hands. Ready Player Me's closure is the example. If one is used, it must allow downloading and keeping the assets.

## 4. Customisation

| Area                | How                                                                                                                               |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Hair                | Style (a mesh from the catalogue), colour (a tint, from a palette or a free colour), length variants as separate styles.          |
| Eye colour          | An iris tint on the eye material.                                                                                                 |
| Skin tone           | A curated palette of about 12–16 tones applied to a neutral skin texture. Curated so every tone looks good under the app's light. |
| Face                | Presets, then sliders on morph targets, within limited ranges.                                                                    |
| Body                | Two base bodies, then height and build only, within limited ranges. No intimate body customisation.                               |
| Clothing            | One item per slot: top, bottom, dress, outerwear, shoes.                                                                          |
| Accessories         | Earrings, necklaces, watches, glasses, hats, bags, attached to sockets.                                                           |
| Tattoos             | Catalogue designs at fixed slots, with a size and an opacity.                                                                     |
| Premium collections | Catalogue items in a collection, available while a player owns them.                                                              |

Two rules matter more than any feature:

- **Every avatar stays clearly adult.** Face and body ranges are limited so no combination looks like a child. That matters for a dating app, for the stores and for the law. Test it with extreme slider values, not just defaults.
- **Nothing explicit.** The catalogue is reviewed: no nudity, and nothing that would change the app's age rating. The 18+ area, with its own checks, is a separate decision.
- **No intimate customisation.** Removed from the plan on 24 December 2026 (final development phase): no options for intimate parts of the body, no anatomy sliders and no intimate clothing slots. Body options are height and build only. Bringing anything like it back would need its own decision, store and legal review, and is outside the current milestone.

## 5. Data (proposed, not built)

New tables, in a migration of their own:

- **`avatar_catalog_items`:** id, slot, collection, asset path and version, `premium`, the store product id if sold, available from and until. Readable by everyone. Written only by migrations or administrators.
- **`avatar_entitlements`:** player, item, source (`free`, `purchase`, `grant`), when, and the store transaction reference. Each player reads only their own rows. Only a server function writes them, after validating a purchase.
- **`avatar_configs`:** player (primary key), `config jsonb`, `version`, `updated_at`, the path of the 2D render, and a hash of the configuration. Saved only through `save_avatar(config)`, a `security definer` function that:
  - checks the JSON's shape;
  - checks that every item exists and is owned or free;
  - checks every slider's range;
  - rate-limits saves.

Who can see a configuration follows the profile's existing visibility rules.

The existing `profiles.avatar_id` stays. A player without a configuration keeps their current avatar, so the change can roll out gradually and roll back.

Assets live in a Storage bucket or a CDN under versioned paths, cached as immutable, so a new version of an item is a new path.

### The 2D renders: a security point

Lists show an image of each avatar. If each phone rendered and uploaded its own image, a modified app could upload **any picture** as its avatar. Today's fixed avatars rule that out. Options:

1. **A trusted render worker (recommended):** a server renders the image from the configuration, using headless three.js or Blender, and stores it under the configuration's hash. It costs server time, and needs approval before anything paid is used.
2. Each viewer's phone renders the avatar from the configuration, at a low level of detail, and keeps it in memory. No uploads, but more work on every phone.
3. Uploaded renders, treated as user content: size and type checks, reports and moderation. The weakest option.

## 6. Purchases (premium collections)

- In the Android and iOS apps, digital items must be sold through **Google Play Billing** and **Apple In-App Purchase**. Rules on linking to outside payment differ by country and change, so check them before launch.
- In Capacitor, use a purchases plugin. One option is RevenueCat's Capacitor SDK, which handles both stores and receipts and has a free tier up to a revenue threshold; check the current terms. The other is an open-source plugin plus your own receipt validation.
- An **Edge Function** validates each purchase with the store, and receives the stores' server notifications for refunds and revocations. Only that function writes `avatar_entitlements`. The app never grants itself an item.
- Nothing is activated or bought as part of this plan. It needs store accounts and the client's approval.

## 7. Animation

- Clips on the shared skeleton, played with three.js's `AnimationMixer`:
  - an idle pose, blinking and looking at the camera or partner;
  - reactions (a turn starts, a win, a loss, the wheel stops);
  - a few emotes (wave, laugh, applause).
- Facial expressions through morph targets.
- **This conflicts with the current design rule:** since Milestone 3 Step 1, nothing moves on its own except "working on it" indicators (`tests/look.test.ts`). Idle animation needs the client's decision. Either way, with the system's reduce-motion setting on, avatars hold a still pose.
- Interactions between two avatars, such as holding hands or a hug, need both characters posed together with inverse kinematics. Keep them to fixed, authored scenes at first.

## 8. Real-time multiplayer

- **The authoritative state stays where it is:** turns, results and consent are in Postgres, changed only through the existing database functions. 3D is presentation.
- **Supabase Realtime broadcast** on a private channel per room carries cosmetic events, for example:
  - `{ type: "emote", id: "wave" }`
  - `{ type: "look_at", target: "partner" }`
  - `{ type: "wheel_spin", seed: 81723 }`

  Each phone plays them locally, and a shared seed makes both phones show the same spin.

- **No per-frame transforms.** If a future game lets avatars walk around a 3D space, send positions at about 5–10 updates a second and interpolate between them. Check Realtime's message quotas on the plan in use first.
- **Presence** says who is in the room and ready.
- **Configurations** are read once when joining a room, and their assets fetched before the scene shows.
- **Security:**
  - private channels with Realtime Authorization (policies on `realtime.messages`), so only the room's two players receive its events;
  - emote ids checked against a fixed list;
  - events rate-limited;
  - nothing from a broadcast ever changes game state.

## 9. Phases for the next milestone

Each phase ends with something to see, and waits for approval before the next:

1. **Pipeline proof.**
   - One base body of each, three hairs, three outfits and two animations, in the chosen style.
   - Loaded in a development-only screen.
   - Measured on a low-end Android phone and an iPhone: load time, frame rate, memory and app size.
2. **Creator and data.**
   - The creator screen and the configuration format.
   - `avatar_configs` and `save_avatar`, on the test project first.
   - The 2D renders, and the fallback to the current avatars.
3. **Catalogue and premium.** The catalogue tables, entitlements, store products and purchase validation, tested in the stores' sandboxes.
4. **Animation and events.** The client's decision on idle motion, reactions and emotes, and the Realtime broadcast with authorization.
5. **3D game scenes.** The first game with both avatars in a 3D scene, such as Verdade ou Desafio or Modo Casal.

## 10. What it depends on

- **The client's choice of style,** from the preview, and their approval of the two characters' look.
- **Artists:**
  - a character artist (modelling, faces, hair, clothing);
  - a technical artist (retopology, rigging, morph targets, the glTF pipeline);
  - animation, from licensed sources or made for the project.
- **Licences:** for base meshes, animations and any purchased asset. Prefer assets the project owns or holds under a perpetual commercial licence.
- **Test devices:** a low-end Android phone and an iPhone.
- **Store accounts:** Google Play Console and an Apple Developer account, for billing and sandbox testing.
- **Hosting:** possibly a render worker, and CDN or Storage bandwidth for the assets. Any paid service needs approval first.

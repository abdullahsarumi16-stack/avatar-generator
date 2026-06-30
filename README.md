# AI Character Generator

A web app that builds a clean GPT Image 2 prompt for your YouTube Shorts intro character —
random variety with realistic skin/hair logic, indoor *or* any custom scene (e.g. a World Cup
stadium) — and generates the image through **kie.ai**. Deployed on **Vercel**.

## How it works

- **`index.html`** — the whole UI (character controls + Generate). No prompt-copying; you just
  pick/randomize and hit **Generate image**.
- **`api/create.js`** + **`api/status.js`** — Vercel serverless functions. The browser calls these
  (same origin); they call kie.ai with the API key. **The key lives only on the server** and is
  never sent to the page, so it's safe on a public URL.

### Generation flow
`POST /api/create` → kie.ai `createTask` (`model: gpt-image-2-text-to-image`,
`input: { prompt, aspect_ratio, resolution }`) → returns a `taskId`. The browser then polls
`GET /api/status?taskId=…` every 2.5s until `state` is `success`, reading `resultJson.resultUrls`.
Each variation is a separate kie.ai task and is **billed separately**.

## Using it

Open the deployed Vercel URL, pick options (or **🎲 Randomize all**), choose **aspect ratio**
(default **3:4**), **resolution** (1K/2K/4K) and **variations**, then **✨ Generate image**.
Results show with Download / Open buttons. Default look is portrait 3:4, ideal for Shorts.

### Backgrounds — indoor or a specific scene
The **Background** dropdown has indoor options (`Bed`/`Single chair`/`Couch` — the only ones 🎲 Any
rotates), preset **scenes** (`Football stadium`, `Basketball arena`, `Esports stage`, `City street
at night`, `Streamer setup`), and **Custom scene…** (free text, e.g. *"a packed World Cup football
stadium with fans waving flags"*). Add scenes via the `BACKGROUNDS` array in `index.html`.

## The API key

The kie.ai key is read **only** from the `KIE_API_KEY` environment variable — it is **not** stored
anywhere in this repo, so the repository is safe to keep public. You must set it on Vercel:
**Project → Settings → Environment Variables → add `KIE_API_KEY`** (or add it during the import
flow), then deploy. If it's missing, the `/api` functions return a clear "missing KIE_API_KEY" error.

> ⚠️ Anyone who has the deployed URL can spend your kie.ai credits. To lock it down, add Vercel
> password protection (Project → Settings → Deployment Protection) or a simple shared-secret check.

## Local development

```
npm i -g vercel
vercel dev
```
Then open the printed `localhost` URL. (A plain static server like `python3 -m http.server`
serves the page but can't run the `/api` functions, so generation won't work there.)

## The "logic" — skin tone ↔ hair

Each skin tone only offers hair that fits, so impossible combos can't happen (no brown + dreads,
no Black + brown hair). Edit `SKIN_TONES` near the top of the `<script>` in `index.html`:

| Skin tone | Allowed hair |
|---|---|
| Black | curly black hair, dreads, an Afro, short cropped black hair, cornrows |
| Brown | curly black hair, dark brown hair, short black hair, an Afro |
| White | brown hair, blonde hair, dark brown hair, short light-brown hair |
| East Asian | straight black hair, short black hair, dark brown hair |

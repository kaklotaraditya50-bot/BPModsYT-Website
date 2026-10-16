# How to add a mod to OG BAAZIGAR

There is **no database and no admin panel**. The whole store is one file:

```
content/mods.json
```

You edit that file, press **Commit changes** on GitHub, and Vercel rebuilds the
site automatically in about 40 seconds. That's the entire workflow.

---

## Add a mod — step by step

1. Open your repository on **github.com**.
2. Go to `content/mods.json`.
3. Click the **pencil icon** (✏️) to edit it.
4. Scroll to the `"mods"` section and find a mod you like.
5. Select its whole `{ ... }` block, copy it, and paste a copy right underneath.
6. Change the values to match your new mod.
7. Scroll to the bottom, type a short message like `Add My Cool Mod`.
8. Click **Commit changes**.

Vercel starts a new build. When it finishes, your mod is live at
`https://your-site.vercel.app/mod/my-cool-mod`.

### The mod block

```json
{
  "name": "My Cool Mod",
  "slug": "my-cool-mod",
  "version": "1.0.0",
  "summary": "One line about what it does.",
  "description": "## Features\n- Feature one\n- Feature two",
  "category": "graphics",
  "game": "Minecraft",
  "tags": ["fps", "shaders"],
  "thumbnail": "/img/thumbs/my-cool-mod.svg",
  "banner": "/img/banners/my-cool-mod.svg",
  "screenshots": ["/img/screenshots/my-cool-mod-1.svg"],
  "install_instructions": "1. Open the game folder\n2. Drop the file in\n3. Restart",
  "download_url": "https://github.com/YOUR-NAME/YOUR-REPO/releases/download/v1.0.0/my-cool-mod.zip",
  "file_name": "my-cool-mod.zip",
  "file_size": 102400,
  "author": "luna_mods",
  "published_at": "2026-10-11",
  "featured": false,
  "downloads": 0,
  "rating": 0,
  "rating_count": 0
}
```

---

## Every field explained

### Required

| Field | What it is |
|---|---|
| `name` | The mod's display name. |
| `slug` | Its web address: `/mod/<slug>`. **Must be unique.** Lowercase letters, numbers and single dashes only — `dark-matter-shaders`, not `Dark_Matter`. |
| `category` | The `slug` of one entry in the `"categories"` list. |
| `download_url` | Where the file comes from — see **Hosting the file** below. |

### Optional but recommended

| Field | What it is |
|---|---|
| `version` | Shown as a badge, e.g. `"1.0.0"`. |
| `summary` | The one-liner on the mod card. Keep it under 160 characters. |
| `description` | The **About** panel. Supports `## headings`, `- bullets` and `1. numbered` lines. If you leave it empty the panel is hidden. |
| `game` | The `name` of one entry in the `"games"` list. |
| `tags` | An array of keywords used by search, e.g. `["fps", "shaders"]`. |
| `thumbnail` | The image on the card (around 640×360). |
| `banner` | The wide image at the top of the mod page. Falls back to `thumbnail`. |
| `screenshots` | An array of image paths shown in a gallery. |
| `install_instructions` | One step per line, e.g. `"1. Open the game folder"`. |
| `file_name` | The name the browser saves the download as. |
| `file_size` | Size in **bytes** — used for the `Download · 4.2 MB` label. |
| `author` | A `username` from the `"authors"` list. |
| `published_at` | `YYYY-MM-DD`. Controls "Newest first" sorting. |
| `featured` | `true` puts it in **Featured mods** on the home page. |
| `downloads` | A plain number you type yourself. This site has no live counter. |
| `rating` | A number from `0` to `5`. |
| `rating_count` | How many reviews that rating represents. |

---

## Hosting the file

JSON cannot store a ZIP, so `download_url` points somewhere else. You have two options.

### Option A — put it in this repo (easiest)

1. Open the `public/files/` folder on GitHub.
2. Click **Add file → Upload files** and upload your ZIP.
3. Commit. **GitHub files are limited to 100 MB** — for anything bigger use Option B.
4. Set `"download_url": "/files/my-cool-mod.zip"`.

Anything starting with `/` is looked for inside `public/`, and the build
**fails with a clear message if the file is not there**.

### Option B — GitHub Releases (recommended for real mods)

1. Push your mod files to a GitHub repository.
2. Open **Releases → Create a new release**.
3. Attach the ZIP as an asset.
4. Copy the asset's direct link — it looks like
   `https://github.com/USER/REPO/releases/download/v1.0.0/my-cool-mod.zip`
5. Paste it into `download_url`.

That link must start with `https://` and it should point straight at a file.

---

## Images

Put images anywhere under `public/` and reference them from the root:

| Where you put it | What you write in the JSON |
|---|---|
| `public/img/thumbs/my-mod.svg` | `"/img/thumbs/my-mod.svg"` |
| `public/img/banners/my-mod.svg` | `"/img/banners/my-mod.svg"` |
| `public/img/screenshots/1.png` | `"/img/screenshots/1.png"` |

SVG, PNG and JPG all work. A square-ish 640×360 image is a good thumbnail size.

If you don't have artwork yet, `/img/placeholder.svg` is a built-in fallback
and the card will render it instead of a colour block.

---

## Adding a category, game or author

These live at the top of the same file:

```json
"categories": [
  { "name": "Graphics", "slug": "graphics", "color": "#7b5cff", "icon": "🎨" }
],
"games": [
  { "name": "Minecraft", "slug": "minecraft", "icon": "⛏️", "description": "..." }
],
"authors": [
  { "username": "luna_mods", "display_name": "Luna", "role": "Graphics modder", "bio": "...", "avatar_url": "/img/avatars/luna_mods.svg" }
]
```

Then use `"category": "graphics"` or `"author": "luna_mods"` in your mod.

---

## Delete a mod

Find its `{ ... }` block inside `"mods"` and delete the whole block, including
the comma after it. That's it — the page disappears from the site.

---

## How the site is built and deployed

| Thing | Where it is |
|---|---|
| The mods | `content/mods.json` |
| Channel logo (auto-refreshed) | `content/channel.json` |
| Images and ZIP files | `public/` |
| Pages | `client/src/pages/` |
| Build output | `dist/` (created by the build, never edited) |
| Vercel routing | `vercel.json` |

**Vercel project settings:** Framework = *Vite*, Build command = `npm run build`,
Output directory = `dist`. Or just import the repo — `vercel.json` already
tells Vercel everything it needs.

Every build runs, in order:

1. `npm run validate` — checks `content/mods.json` and stops the build if
   something is wrong.
2. `npm run sync` — downloads the real YouTube channel logo into
   `content/channel.json`. If YouTube is unreachable it keeps the old logo and
   never fails the build.
3. `vite build` — bakes everything into `dist/`.

---

## Fixing mistakes

Run this on your own computer:

```
npm run validate
```

It prints plain-English errors, for example:

```
mods[3] (“Cool Mod”): slug "Cool Mod" must be lowercase letters, digits and
single dashes only (example: "dark-matter-shaders").
```

The most common mistakes:

| Error | Fix |
|---|---|
| `not valid JSON` | You left out a comma, added one too many, or used `“smart quotes”` instead of `"`. |
| `slug ... is already used` | Every slug must be unique. |
| `category "foo" is not in the "categories" list` | Add it to `categories`, or fix the spelling. |
| `points to "/files/x.zip" but that file is missing` | Upload the file to `public/files/`. |
| `published_at must look like 2026-10-11` | Use `YYYY-MM-DD`. |

**Warnings do not stop the build** — they just point out things that will look
empty on the page, like a missing `summary`.

---

## Local development

```
npm install
npm run dev        # opens http://localhost:5173
npm run build      # checks the JSON, syncs the logo, builds dist/
npm run check:ui   # builds, then loads every page in headless Chrome
```

## Notes

- There are **no accounts, reviews or favourites** — that is a deliberate
  choice, so there is no database to maintain.
- `downloads`, `rating` and `rating_count` are **static numbers you type**.
  They are not tracked automatically.
- `_guide`, `_required` and `_example` at the top of `mods.json` are notes for
  you. The site ignores them.

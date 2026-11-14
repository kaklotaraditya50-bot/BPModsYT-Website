# How to add a project to OG BAAZIGAR

There is **no database and no admin panel**. The whole store is one file:

```
content/mods.json
```

You edit that file, press **Commit changes** on GitHub, and Vercel rebuilds the
site automatically in about 40 seconds. That's the entire workflow.

The store sells three **types** of project — `Server Plugins`, `Client Mods`
and `Resource Packs` — across ten **categories** such as `crossplay`,
`permissions`, `voice`, `pvp` and `textures`.

---

## Add a project — step by step

1. Open your repository on **github.com**.
2. Go to `content/mods.json`.
3. Click the **pencil icon** (✏️) to edit it.
4. Scroll to the `"mods"` section and find a project you like.
5. Select its whole `{ ... }` block, copy it, and paste a copy right underneath.
6. Change the values to match your new project.
7. Scroll to the bottom, type a short message like `Add My Cool Plugin`.
8. Click **Commit changes**.

Vercel starts a new build. When it finishes, your project is live at
`https://your-site.vercel.app/mod/my-cool-plugin`.

### The project block

```json
{
  "name": "My Cool Plugin",
  "slug": "my-cool-plugin",
  "version": "1.0.0",
  "summary": "One line about what it does.",
  "description": "## Features\n- Feature one\n- Feature two",
  "category": "management",
  "game": "Server Plugins",
  "tags": ["paper", "essentials"],
  "thumbnail": "/img/thumbs/my-cool-plugin.svg",
  "banner": "/img/banners/my-cool-plugin.svg",
  "screenshots": ["/img/screenshots/my-cool-plugin-1.svg"],
  "install_instructions": "1. Drop the jar in plugins/\n2. Restart\n3. Edit config.yml",
  "download_url": "https://cdn.modrinth.com/data/PROJECT/versions/VERSION/MyCoolPlugin-1.0.0.jar",
  "file_name": "MyCoolPlugin-1.0.0.jar",
  "file_size": 102400,
  "author": "ogbaazigar",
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
| `name` | The project's display name. |
| `slug` | Its web address: `/mod/<slug>`. **Must be unique.** Lowercase letters, numbers and single dashes only — `dark-matter-shaders`, not `Dark_Matter`. |
| `category` | The `slug` of one entry in the `"categories"` list. |
| `download_url` | The direct link to the file — see **The download link** below. |

### Optional but recommended

| Field | What it is |
|---|---|
| `version` | Shown as a badge, e.g. `"1.0.0"`. |
| `summary` | The one-liner on the card. Keep it under 160 characters. |
| `description` | The **About** panel. Supports `## headings`, `- bullets` and `1. numbered` lines. If you leave it empty the panel is hidden. |
| `game` | The `name` of one entry in the `"games"` list — `Server Plugins`, `Client Mods` or `Resource Packs`. |
| `tags` | An array of keywords used by search, e.g. `["paper", "essentials"]`. Loader names (`paper`, `fabric`, …) also appear as chips on the card. |
| `thumbnail` | The image on the card (around 640×360). |
| `banner` | The wide image at the top of the project page. Falls back to `thumbnail`. |
| `screenshots` | An array of image paths shown in a gallery. |
| `install_instructions` | One step per line, e.g. `"1. Drop the jar in plugins/"`. |
| `file_name` | The name the browser saves the download as. |
| `file_size` | Size in **bytes** — used for the `Download · 4.2 MB` label. |
| `author` | A `username` from the `"authors"` list. |
| `published_at` | `YYYY-MM-DD`. Controls "Newest first" sorting. |
| `featured` | `true` puts it in **Featured** on the home page. |
| `downloads` | A plain number you type yourself. This site has no live counter. |
| `rating` | A number from `0` to `5`. |
| `rating_count` | How many reviews that rating represents. |

---

## The download link

JSON cannot store a JAR or ZIP, so `download_url` must be a **direct link to
the real file** — the site links out to it instead of hosting binaries, which
keeps the repository small (GitHub caps files at 100 MB and big repos are
slow to clone and push).

### Getting the official direct link

1. Open the project's page on **modrinth.com**.
2. Click **Download** on the version you want and copy the link address
   (right-click → *Copy link*). It looks like:
   `https://cdn.modrinth.com/data/abc123/versions/xyz789/MyCoolPlugin-1.0.0.jar`
3. Paste it into `download_url`.

Any link that points straight at a file works — Modrinth CDN, a GitHub
Release asset (`https://github.com/USER/REPO/releases/download/v1.0.0/file.jar`),
or the author's own file host. It must start with `https://` and end with the
file itself (`.jar`, `.zip`, …), not a web page about the file.

The button downloads it directly in one click (a new tab that closes itself)
— no landing page, no ad wall.

> **Do not commit binaries.** `public/files/` is git-ignored on purpose.
> A link that starts with `/` is looked up inside `public/` and the build
> fails if the file is not there.

> **First-download gate:** before a visitor's first download the site asks them
> to confirm they've subscribed to **@TRG_MEGAMII**. The confirmation is stored
> on that device only (`localStorage`), and every download after it is one click.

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

## Adding a category, type or author

These live at the top of the same file:

```json
"categories": [
  { "name": "Shaders", "slug": "shaders", "color": "#b18cff", "icon": "🌈", "description": "Shader packs and render pipelines" }
],
"games": [
  { "name": "Server Plugins", "slug": "server-plugins", "icon": "🧩", "short": "Plugin" }
],
"authors": [
  { "username": "ogbaazigar", "display_name": "OG BAAZIGAR", "bio": "..." }
]
```

Then use `"category": "shaders"` or `"author": "ogbaazigar"` in your project.
`games` are the three **types** shown in the type filter and on each card.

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
| `points to "/files/x.zip" but that file is missing` | Binaries are not stored in the repo — paste the official direct `https://` link instead. |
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

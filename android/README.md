# OG BAAZIGAR for Android

The store as a native Kotlin + Jetpack Compose app. It shares the website's
catalogue but none of its paint: the phone build uses a dark, mint-on-green
Liquid Glass interface with real backdrop blur and lens refraction
([Kyant0/AndroidLiquidGlass](https://github.com/Kyant0/AndroidLiquidGlass)).

- **Package** `com.ogbaazigar.store`
- **Min Android** 8.0 (API 26); blur needs 12, lens refraction needs 13.
  Older phones get the same glass surfaces with a darker scrim instead.
- **No server, no account.** The whole store is one public JSON file.

---

## The public catalogue

Everything the app displays comes from one committed file:

```
public/data/store.json
```

It is generated from `content/mods.json`, `content/channel.json` and
`content/apps.json` by `scripts/build-app-feed.js`:

```bash
npm.cmd run feed
```

The app reads it from GitHub raw, then jsDelivr if raw is unavailable:

```
https://raw.githubusercontent.com/kaklotaraditya50-bot/BPModsYT-Website/main/public/data/store.json
```

At runtime the feed is cached by OkHttp **and** written to app storage. A cold
start with no internet still opens the last catalogue; a pull-to-retry picks up
the new one.

### Why this is "public for everyone"

There is no per-user database. One commit changes the catalogue for every
install on the next refresh. That is the same distribution model a store uses,
with Git as the backend:

| Action | What changes | Who sees it |
| --- | --- | --- |
| Add or edit a mod | `content/mods.json` → `public/data/store.json` | every install |
| Ship an app update | GitHub Release + `content/apps.json` → feed | every install |
| New artwork | `public/img/**` (absolute URLs in the feed) | every install |

---

## Build and run

Requirements: JDK 17+, Android SDK Platform 37.2, Build-Tools 37.0.0.
`android/local.properties` must point at your SDK (`sdk.dir=...`).

```bash
cd android
./gradlew :app:assembleDebug          # Windows: gradlew.bat
./gradlew :app:installDebug           # with a device attached
```

The debug APK lands at `android/app/build/outputs/apk/debug/app-debug.apk`.
Build output is gitignored; binaries are shared through GitHub Releases, not
committed.

### Visual check without a device

The real screens can be rendered on the JVM with Robolectric native graphics:

```bash
./gradlew :app:testDebugUnitTest --tests "com.ogbaazigar.store.StoreScreenshotTest"
```

PNGs land in `android/app/build/screenshots/` (home, browse, updates, crew,
detail, download gate). Artwork URLs are intentionally blank in the fixture, so
the shots also exercise the fallback art. This is a layout check, not a
substitute for looking at the glass on a real GPU.

### Release build and the signing key

```bash
./gradlew :app:assembleRelease
```

`android/keystore.properties` (gitignored) points at the real store key:

```properties
storeFile=keystore/og-baazigar.jks
storePassword=…
keyAlias=ogbaazigar
keyPassword=…
```

**Back up `android/keystore/og-baazigar.jks` and `android/keystore.properties`**
somewhere safe. Every future APK must be signed with this exact key, or Android
will refuse it as an update and users have to uninstall first. Without the
properties file a release build falls back to the debug key, which is fine for
local testing but **must never be published**.

Record the checksum of the signed APK for `content/apps.json`:

```powershell
Get-FileHash app\build\outputs\apk\release\app-release.apk -Algorithm SHA256
```

---

## Publishing an update (Play-Store style)

### A mod / project

1. Update the entry in `content/mods.json` (or upload the new file and change
   `download_url`, `version`, `file_size`, `published_at`).
2. Run `npm.cmd run feed`.
3. Commit `content/mods.json` and `public/data/store.json`, push to `main`.

Every app refreshes the feed and sees the new version. No app release needed.

### One of the crew's own apps (including this store)

1. **Upload the APK** to a GitHub Release on this repository. Keep the tag
   unique, for example `app-v1.4.0`.
2. Copy the **direct asset URL**
   (`https://github.com/.../releases/download/app-v1.4.0/og-baazigar-1.4.0.apk`).
3. Add or bump the entry in `content/apps.json`:

```json
{
  "package": "com.ogbaazigar.store",
  "name": "OG BAAZIGAR",
  "summary": "The store, in your pocket.",
  "icon": "/img/brand/og-icon.png",
  "version_name": "1.4.0",
  "version_code": 140,
  "apk_url": "https://github.com/.../releases/download/app-v1.4.0/og-baazigar-1.4.0.apk",
  "sha256": "optional but recommended",
  "size_bytes": 18200000,
  "min_sdk": 26,
  "changelog": "- Faster feed refresh\n- Fixed downloads on Android 15",
  "published_at": "2026-12-05"
}
```

4. Run `npm.cmd run feed`, commit `content/apps.json` + the regenerated
   `public/data/store.json`, and push.

`version_code` **must increase** for every release — that integer is the whole
update check. The app reads the installed code with `PackageManager`, compares
it to the feed, and shows **Update** when the feed is newer. If the package is
not installed, the same entry shows **Get**.

Android will ask the user to allow installs from OG BAAZIGAR the first time.
That prompt is the platform's, not the app's, and cannot be skipped.

### First release checklist

- [ ] `versionCode` / `versionName` bumped in `android/app/build.gradle.kts`
- [ ] Signed release APK uploaded to GitHub Releases
- [ ] Matching entry added to `content/apps.json`
- [ ] `npm.cmd run feed` run and the feed committed
- [ ] Install the **release** APK on a clean phone and check Updates shows
      "Latest"

---

## Project map

```
android/app/src/main/java/com/ogbaazigar/store/
  MainActivity.kt          app shell, navigation, download gate wiring
  StoreApp.kt              Coil + SVG image loader
  data/                    feed models + repository, update checks, downloads
  ui/components/           glass surfaces, aurora wallpaper, dock, cards, gate
  ui/screens/              Home, Browse, Updates, Crew, project detail
  ui/icons/Glyph.kt        hand-drawn icon set (no Material icons)
  ui/theme/Theme.kt        palette + Geist typography
```

Design rules kept throughout: no Material 3 components, no stock Android
icons, one accent colour per category, and glass reserved for chrome so the GPU
budget stays on the backdrop.

## Troubleshooting

- **"Could not open the store"** — the feed has no network and no saved copy.
  Check the raw URL in a browser; GitHub raw occasionally rate-limits.
- **Updates shows the wrong version** — the app compares `version_code`, not
  `version_name`. Bump the integer.
- **"App not installed" after download** — the APK was signed with a different
  key than the installed copy. Uninstall once, or sign with the original key.
- **Blur looks flat on an old phone** — expected. `RenderEffect` blur requires
  Android 12 (API 31); lens refraction requires Android 13 (API 33).

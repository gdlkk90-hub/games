# Aetheris TD — Windows desktop playtest

Electron wraps the **same** Three.js game shipped via GitHub Pages. The build copies
`maze-defence/` and its shared `assets/` into the desktop app, vendors Three 0.170,
GLTFLoader/SkeletonUtils, Supabase JS and PeerJS, and rewrites their CDN URLs only
in the staging copy. The browser game and separate RPG are unchanged.

## Download an installer

Open [Actions → Aetheris Windows Desktop](https://github.com/gdlkk90-hub/games/actions/workflows/aetheris-desktop.yml),
choose the latest successful run, and download the **Aetheris-TD-Windows-x64**
artifact (GitHub requires sign-in). Extract the artifact ZIP. Either run
`Aetheris-Setup.exe` or unzip the portable Windows ZIP and launch
`Aetheris.exe` from its extracted folder. Do not move the executable out of the
portable folder; it requires the accompanying Electron runtime and resources.

Unsigned playtest builds may trigger Windows SmartScreen. The repository owner
can inspect the workflow run and commit before installing. A production release
should be Authenticode signed.

## Build it yourself on Windows

Install Node.js 24 LTS and Git, clone the games repository, then open PowerShell:

```powershell
cd games\desktop
npm install
npm test
npm start
```

To create both the installer and portable ZIP:

```powershell
npm run make
```

Distributables are under `desktop/out/make/`. On updates, rebuild from the latest
game source rather than copying a second game codebase.

## Desktop controls and limitations

- The native Game menu switches between the normal realm menu and Expedition
  playtest. Switching warns about losing unsaved battles. F11 toggles fullscreen.
- The local static server uses a fixed loopback-only HTTP origin so browser
  storage persists between launches. Guest data is separate from the website's
  guest storage; the desktop app does not copy existing saves automatically.
- Singleplayer assets and known CDN libraries are bundled. Network services
  (account, leaderboards, cloud saves, and PeerJS multiplayer signaling) still
  require internet. Online account and co-op flows need live user testing.
  Discord linking/email confirmation continue to use the existing web redirect;
  complete those flows in a browser for now.
- No Node integration or preload bridge is exposed to the game. The game window
  cannot navigate to arbitrary external pages. Known external links open in the
  system browser.
- No automatic updating, code signing, or Steam integration is enabled in this
  first playtest.

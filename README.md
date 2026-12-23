# PoE2 Temple Overlay

A Windows companion for the Vaal Temple in Path of Exile 2. Capture your temple board on demand, review a plan, and follow placement markers over the game without switching between windows.

The overlay helps you follow recommendations. It does not play the game for you.

## Download

Get the Windows x64 portable executable from the [GitHub Releases](https://github.com/rntsza/poe2-temple-overlay/releases) page. No Node.js installation is needed for the portable build.

The executable is not digitally signed. Windows may display a publisher warning. Verify the file against the SHA-256 checksum published for that exact release before running it, and use only release assets from the project's official repository. The download website displays the checksum for the featured release.

```powershell
Get-FileHash .\TempleOverlay-0.2.3-portable.exe -Algorithm SHA256
```

## Use the overlay

1. Open Path of Exile 2 in windowed or borderless windowed mode and open the temple console.
2. Capture the game window using the Capture button or the configured shortcut. Review the recognized rooms, cards, medallions and highlighted cells in the integrated planner before confirming the import.
3. Select the desired planning strategy (such as Farming or Boss Rush). Confirm the import and review the recommended card and cell for each placement.
4. Return to the game. Follow the markers, place each card yourself, and manually confirm each completed step. The corresponding marker disappears. The final step clears the overlay automatically.
5. Use **Finish & clear markers** at any time to remove all remaining markers. Capture the board again to start another plan.

### Default shortcuts

| Action | Shortcut |
| --- | --- |
| Capture the game window | Ctrl + Shift + T |
| Confirm the next placement | Ctrl + Shift + Y |
| Finish and clear all markers | Ctrl + Shift + H |

All three shortcuts can be changed individually in Settings. Conflicting combinations are rejected without discarding the previous configuration.

### Display and alignment

- The planner and overlay controls share one main window. Normal and Transparent modes allow you to adjust the planner opacity.
- In-game markers are click-through and are hidden when the game loses focus or the window changes size. They do not move the mouse or place cards.
- Marker positions are calculated from the recognized cells and polygons. If alignment is incorrect, use manual calibration and select the centers of A9, I9 and A1 as shown in the planner. Saved calibration is specific to the captured resolution and window dimensions.
- The companion interface supports English and Brazilian Portuguese. The external planner and room names use the original site's language.
- If the game window cannot be verified, the app cancels capture. Use a supported game window and check that it is not minimized. The overlay must never fall back to capturing the desktop or an unrelated application.

## Credits and scope

The board recognition, planning algorithm and placement recommendations come from [Atziri Temple Assistant](https://ex3ma1.github.io/atziri-temple-assistant/), created by [ex3ma1](https://github.com/ex3ma1/atziri-temple-assistant). This project is an independent companion that loads the original site and displays its recommendations over the game. It does not incorporate or redistribute the original planner's source code.

Path of Exile 2 and its game assets belong to their respective owners. This is a community project, not an official Grinding Gear Games product or an endorsement by Grinding Gear Games.

## Privacy and responsible use

The app is designed around on-demand capture and user control.

- Capture is initiated by a button or shortcut and targets a verified Path of Exile 2 window. The native helper checks the window and process, and the capture pipeline selects the corresponding window handle.
- The wrapper does not capture the full desktop, continuously capture the game, record audio, read game memory, inject code into the game, change the system clipboard, or automate player input.
- Captured pixels are held in memory by the wrapper and passed to the embedded third-party planner for recognition. Do not capture sensitive information or enter account credentials into the planner.
- The planner runs in an isolated Electron session with sandboxing, context isolation and Node integration disabled. The wrapper restricts navigation and network requests, denies permissions and downloads, and does not expose its local IPC bridge to the planner.
- The planner is remotely hosted and its code can change independently. Its source has not been fully audited by this project. These controls reduce exposure, but do not guarantee complete privacy or rule out flaws in the planner. An internet connection is required to initialize it.
- Preferences such as shortcuts, language, opacity and calibration are persisted locally. The planner uses its own isolated browser storage and cache.
- Do not use the software to automate gameplay, bypass game restrictions or gain an unfair advantage. Check the current [Path of Exile Terms of Use](https://www.pathofexile.com/legal/terms-of-use-and-privacy-policy) and use the tool at your own discretion. No claim is made that the tool has been approved by the game's developer.

## Build from source

For contributors and maintainers, use Windows x64, a supported Node.js release (22 or later) with npm, and the Windows .NET Framework x64 C# compiler. The native window detector is compiled by the build script; a precompiled detector is not required in the source checkout.

```powershell
npm ci
npm start
```

To produce a portable executable in the `dist/` directory:

```powershell
npm run dist:win
```

To preview the static bilingual website locally, with Python installed:

```powershell
python -m http.server 41746 --bind 127.0.0.1 --directory website
```

Open `http://127.0.0.1:41746/` in your browser.

### Verification

```powershell
npm run check
npm test
npm run build:helper
.\node_modules\.bin\electron.cmd . --selftest
```

The integrated self-test uses a separate temporary application profile, a synthetic window and sample temple data. It tests the single-window pipeline without capturing real game pixels and initializes the remote planner, so internet access and an interactive Windows desktop are required. Test live recognition and alignment manually in the game before claiming that a UI change works at a particular resolution or display scale.

## Contributing

Please read [CONTRIBUTING.md](CONTRIBUTING.md) for the development and review workflow. The same rules apply to human contributors and automated coding assistants. [AGENTS.md](AGENTS.md) contains additional instructions for AI-assisted development.

Report security findings privately to the maintainers, using GitHub private vulnerability reporting if enabled for the repository. Do not include sensitive findings, credentials, personal information or real player screenshots in public issues or pull requests.

## License

The original code and documentation in this repository are licensed under the [MIT License](LICENSE). This license does not cover the externally hosted Atziri Temple Assistant, Path of Exile 2, game assets, trademarks, or other third-party components. Those remain subject to their respective owners' terms and licenses.

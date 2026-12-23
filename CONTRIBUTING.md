# Contributing

Thank you for helping improve PoE2 Temple Overlay. The project focuses on making it easier to follow a temple plan without automating the game.

## Propose a change

- For a bug, describe the expected behavior, actual behavior, application version, Windows version, game display mode, and reproducible steps. Use synthetic fixtures whenever possible.
- For a feature, describe the user problem and how the behavior should change. Discuss changes to the capture, planner integration, network restrictions, security boundaries or gameplay interaction before implementing them.
- Keep pull requests focused. Avoid mixing unrelated refactors, dependency updates or generated files into the same change.

## Development standards

- Follow existing JavaScript, Electron and C# patterns. Use clear English identifiers and user-facing messages. Keep implementation concise and readable rather than adding comments that merely restate the code.
- Keep reusable logic in the appropriate shared module. Prefer general fixes over hard-coded exceptions for one room, game configuration, machine, username, resolution or language.
- Do not introduce new third-party packages without a specific reason. Preserve the lockfile; use `npm ci` for reproducible installs. Review dependency updates and their security implications.
- Maintain parity between English and Brazilian Portuguese controls and website content. Keep the website responsive, accessible and compatible with reduced-motion preferences.
- Maintain the distinction between the local wrapper and original planner. Do not copy or redistribute its source or assets without permission.
- Do not commit build outputs, debug logs, captures, personal configuration, local absolute paths, tokens, credentials, cookies, private service URLs or game-account data.

## Safety and privacy requirements

- Keep capture explicit, limited to the verified Path of Exile 2 window. Fail closed if the game process, window handle or capture target cannot be verified.
- No continuous screen recording, desktop capture fallback, game-memory reading, code injection into the game, click/key automation or automated card placement.
- Never use real account information, personal data or screenshots in tests that leave the device. Use synthetic input and sanitized diagnostics.
- Preserve sandboxing, context isolation, least-privilege IPC, restricted permissions and network allowlists. Validate data and IPC senders, reject unexpected messages and do not weaken security to work around a failing test.
- Any change that adds data collection, persistence or outbound communication needs an explicit design discussion and maintainer approval.
- Do not publish exploit details or secret values in an issue. Use GitHub private vulnerability reporting if enabled, or contact the maintainer privately, with a minimal reproduction using synthetic data.

## Tests and review

Run the available checks before submitting:

```powershell
npm ci
npm run check
npm test
npm run build:helper
.\node_modules\.bin\electron.cmd . --selftest
```

The Electron self-test requires an interactive Windows desktop and internet access for the original planner. Use the manual game test for capture, placement markers, alignment, shortcut changes and finishing a plan. Test both interface languages when changing text; test both site languages and mobile and desktop layouts for website changes.

Include in the pull request:

1. The issue or behavior being improved, and why.
2. A concise description of the implementation and any affected security or privacy boundaries.
3. The commands and actual test results, plus manual verification steps and anything you could not test.
4. Sanitized screenshots or recordings for visual changes where helpful.

Do not present planned or synthetic tests as proof of real-game compatibility. A maintainer reviews changes and decides when to merge and release them.

## AI-assisted contributions

AI tools are permitted to assist with implementation, research, tests and review. The human contributor remains responsible for understanding and reviewing every change, validating behavior and writing the final explanation in their own words. Disclose material AI assistance in the pull request and describe what you personally verified.

Follow [AGENTS.md](AGENTS.md). Do not submit unreviewed generated code, fabricated test results or bulk changes that the contributor cannot explain.

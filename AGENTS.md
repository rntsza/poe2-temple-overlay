# Instructions for coding agents

These instructions apply throughout this repository. Read `README.md` and `CONTRIBUTING.md` before making changes.

## Scope

- This Windows Electron companion embeds Atziri Temple Assistant and displays manual placement guidance. The planner's algorithm belongs to its original creator.
- Read the relevant existing implementation and tests before editing. Preserve existing behavior outside the requested change.
- Keep changes small and focused. Prefer reusable, general solutions over special cases tied to a particular room, user, machine, resolution or language.
- Write clear, idiomatic code in the existing style. Do not add unnecessary comments, unrelated refactors, needless abstractions, unsolicited dependencies or placeholder implementations.
- Maintain English and Brazilian Portuguese parity for localized controls and website content. Do not change gameplay behavior when working on the website.

## Security boundaries

- Capture only on explicit user action and only from the verified Path of Exile 2 window. Fail closed on uncertain process, window or handle identity.
- Never implement desktop capture fallback, continuous screen monitoring, game-memory reading, code injection into the game, automated player input or automated card placement.
- Protect the boundary between privileged local Electron code and the remote planner. Keep sandboxing and context isolation enabled, Node integration disabled in renderers, and IPC access and network requests restricted. No new permissions, navigation destinations or outbound communications without maintainer approval.
- Validate all untrusted input, including IPC messages, native helper output, planner data, capture geometry and saved preferences. Never weaken validation or security controls to make a test pass.
- Do not read or expose credentials, tokens, cookies, browser profiles, personal files, account data or unrelated windows. Never send actual captures or private data to external AI services.
- Keep secrets, local-only data, logs and generated artifacts out of commits. Do not copy or redistribute third-party planner code or game assets.

## Workflow

1. Inspect the relevant files and existing git diff. Respect changes made by others.
2. Implement the smallest complete solution and add a regression test when correcting a bug.
3. Run `npm run check` and `npm test`. For affected native capture or Electron integration, build the helper and run the documented self-test when the environment allows it. For website changes, verify both languages, responsive layouts and reduced motion.
4. Review the diff for correctness, security, removed safeguards and private information. Explain what changed, why, exact test results and what was not verified. Say explicitly when testing relies on synthetic fixtures.
5. Never claim tests were run when they were not. Never invent upstream behavior, game compatibility, or approval by the game's developer.
6. Do not commit, push, publish a release, change repository visibility, alter security settings or open a pull request unless explicitly asked. Never publish credentials or sensitive material.

AI-generated changes require human review and accountability. Provide reproducible evidence, not unsupported assurances.

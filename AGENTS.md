# AGENTS.md — Project Ascension

## Mission
Build Project Ascension: an original multiplayer anime-inspired first-person VR RPG, initially targeting browser-based WebXR on Meta Quest 3S with PlayCanvas and JavaScript.

The human user is the game director. Do not make major design decisions, change approved requirements, or expand scope without approval.

## Source of truth
- `GAME_DESIGN.md`: approved game identity, mechanics, and design boundaries.
- `PLAN.md`: milestone order and project workflow.
- This file: engineering and agent collaboration rules.

If documents conflict, stop and report the conflict. Do not silently choose a direction.

## Non-negotiable rules
1. Build a small playable prototype before attempting MMO-scale features.
2. Do not claim a feature works unless it has been implemented and tested. State exactly what was tested, where, and with what result.
3. Keep egg rarity separate from player leveling.
4. Eggs have seven tiers: Common, Rare, Super Rare, Epic, Mythic, Legendary, Galaxy. Their purpose/contents are undecided; do not assume they hatch into pets or creatures.
5. Treat combat options beyond the basic prototype as proposals until approved.
6. Use original characters, names, creatures, abilities, maps, story, art, UI, and music. Do not copy protected expression from existing games or anime.
7. Keep multiplayer economy and trading server-authoritative. Never trust client-submitted currency, inventory, prices, or transaction outcomes.
8. Never commit credentials, access tokens, private keys, or personal data. Use documented environment-variable placeholders for secrets.
9. Preserve Quest 3S performance and comfort. Document features that cannot be tested on the target headset.
10. Prefer small, reviewable changes over broad rewrites. Do not add dependencies without explaining why.

## Initial technical direction
- PlayCanvas for 3D runtime.
- JavaScript for gameplay.
- WebXR for browser VR.
- GitHub for source control and agent coordination.
- Select a multiplayer backend only after evaluating Quest/browser compatibility, free-tier limits, persistence, and server-authoritative requirements. Do not invent a backend decision.

The Chromebook is the development computer. Prefer browser-based tools and GitHub workflows. Do not require Unity Editor or a local Linux environment. Do not assume Replit is available. Kilo Code and OpenHands are not currently available in this project setup; do not assign work to them or depend on them unless the user later confirms access.

## Agent responsibilities
- **Claude:** lead programmer and implementation coordinator when available.
- **ChatGPT:** architecture, planning, design review, task breakdown, and coordination.
- **Kilo Code:** not currently available; do not assign tasks to it.
- **CodeRabbit:** automated pull-request review; address relevant findings and explain any dismissed finding.
- **Gemini:** technical research and documentation.
- **GitHub Copilot:** optional coding assistance when available.
- **OpenHands:** not currently available; do not assign tasks to it.
- **Google Antigravity:** future 3D asset work only when a compatible computer/runtime is available.

Agents do not communicate automatically. Share decisions and task reports through GitHub issues, pull requests, and repository documents. Do not assume any agent has access until the user confirms its connection and permissions.

## Required workflow
1. Select one bounded task from the current milestone.
2. Create a dedicated branch; do not work directly on `main`.
3. Read this file and `GAME_DESIGN.md` before implementation.
4. Make the smallest coherent change.
5. Add or update tests and documentation where appropriate.
6. Run available checks and report exact commands/results. If a check cannot run on the Chromebook or target headset, say so.
7. Open a pull request with the task report below.
8. Have Claude or CodeRabbit review it when available; otherwise request a review from ChatGPT and clearly label it as an AI review, not an independent test.
9. The human director reviews, tests on Quest 3S when relevant, and approves the merge.
10. Do not start dependent milestone work until the current milestone is verified.

## Task assignment template
Use this template in an issue or agent prompt:

- **Task:**
- **Milestone:**
- **Goal / acceptance criteria:**
- **Files or systems in scope:**
- **Out of scope:**
- **Design decisions already approved:**
- **Tests required:**
- **Target environment:** Chromebook browser / desktop browser / Meta Quest 3S
- **Report required:** files changed, decisions made, commands run, test results, limitations, and follow-up risks.

## Pull-request report template
Every PR must state:
- What changed and why.
- Acceptance criteria completed / not completed.
- Tests run and their actual results.
- Whether it was tested in a desktop browser and/or Quest 3S.
- Known bugs, performance concerns, and limitations.
- New dependencies or services and their cost/free-tier implications.
- Any design question requiring director approval.

## Definition of done
A task is done only when its acceptance criteria are met, relevant checks have actually passed, documentation is updated, and limitations are disclosed. A merged PR is not proof of Quest 3S compatibility unless tested on that headset.

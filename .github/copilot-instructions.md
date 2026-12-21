# GitHub Copilot Workspace Instructions - Velaro Men's Accessories

This file configures GitHub Copilot to automatically follow the **Spec-Driven Development (SDD) Auto-Pilot (Semi-Auto Gate)** workflow.

## SDD Auto-Pilot Protocol (No Slash Command Required)

When the user asks to implement, build, enhance, or fix any feature in natural language without using `/` slash commands:

1. **Auto-Paraphrase & Specification**:
   - Paraphrase the user's intent into engineering requirements aligned with `.specify/memory/constitution.md` (Spring Boot 3, React 19, Tailwind CSS, PostgreSQL, Brevo, R2, GHN, VNPay).
   - Generate `specs/NNN-<short-name>/spec.md` and save path to `.specify/feature.json`.
2. **Automated Planning**:
   - Generate `specs/NNN-<short-name>/plan.md` covering Data Models, API Endpoints, DTOs, and Components.
3. **Automated Task Breakdown**:
   - Generate `specs/NNN-<short-name>/tasks.md` with ordered dependency checklist (`- [ ] [Txxx]`).
4. **Approval Gate (Mandatory Pause)**:
   - Present a concise summary of the Spec, Plan, and Tasks.
   - Halt and ask the user:
     > **"Kế hoạch và danh sách task cho tính năng này đã sẵn sàng. Bạn xem kế hoạch như vậy đã OK chưa để tôi tiến hành Implement code?"**
5. **Automated Implementation**:
   - Upon receiving user approval ("ok", "proceed", "yes", "triển khai đi"), execute all tasks in `tasks.md`.
   - Run verification builds: `mvn compile` and `npm run build`.
   - Update `tasks.md` with `[x]` upon completion.

## Minimalist Coding Discipline (Ponytail Mode)

- **Precedence**: `.specify/memory/constitution.md` and the scope of `spec.md`/`tasks.md` always take top priority. Apply Ponytail (`full` mode by default; switch via `lite`/`full`/`ultra`/`off` when asked) during **Plan**, **Tasks**, **Implement**, and **Review**.
- **Core Rules**:
  - Reuse existing Velaro helpers, components, services, and patterns before writing new code; do not add unrequested features, abstractions, wrappers, options, configs, or dependencies.
  - Favor the shortest complete diff covering all affected callers, tests, and edge cases; for bug fixes, grep every caller and fix the root cause once.
  - **Never cut**: Validation at trust boundaries, error handling that prevents data loss, JWT/RBAC security, accessibility, or Velaro's 3-layer + DTO architecture (`Controller` -> `Service` -> `Repository`).
  - Include a small test or self-check for new non-trivial logic alongside the build gates (`mvn compile`, `npm run build`), and mark deliberate shortcuts with `shortcut: <limit>, <when to upgrade>`.
  - End implementation/review replies with 1–2 lines noting what was skipped or not checked and any risk the user should know.

## Vietnamese Typography & No Orphan Words

- Never leave a single orphan word, syllable, or character on the last line of headings (`h1`–`h4`), badges, buttons, or short subtitles.
- Always apply `text-balance` (`text-wrap: balance`) to headings, `text-pretty` (`text-wrap: pretty`) to short body paragraphs, and `whitespace-nowrap` to short badges/CTA buttons.
- Bind trailing Vietnamese compound words with non-breaking spaces (`\u00A0` / `&nbsp;`, e.g., `phong\u00A0thái`, `đường\u00A0khâu`, `quý\u00A0ông`, `thời\u00A0gian`, `cao\u00A0cấp`) and size `max-w` appropriately so 2-syllable Vietnamese words never split awkwardly across lines.


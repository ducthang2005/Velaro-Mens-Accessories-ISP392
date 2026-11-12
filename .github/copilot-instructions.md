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


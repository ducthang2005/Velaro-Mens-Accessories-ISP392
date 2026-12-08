---
name: velaro-devtools-testing
description: Project-specific Chrome DevTools MCP testing playbooks for Velaro Men's Accessories (E2E UI flows, API/network inspection & mocking, Lighthouse/LCP audits, responsive checks, React 19 memory leak debugging, and screencasts).
---

# Velaro Men's Accessories — Chrome DevTools MCP Testing Guide

Use this skill whenever running live browser verification, E2E UI/API checks, network mocking, performance/Lighthouse audits, accessibility audits, or memory leak analysis against the **Velaro Men's Accessories** web application via `chrome-devtools` MCP.

## 1. Environments & Endpoints

| Target | URL | Notes |
| :--- | :--- | :--- |
| **Local Frontend (Vite / React 19)** | `http://127.0.0.1:3000` | Start via VS Code task `Velaro: Frontend` or `npm --prefix velaro-frontend run dev -- --host 127.0.0.1 --port 3000` |
| **Local Backend (Spring Boot 3)** | `http://localhost:8080` | Start via VS Code task `Velaro: Backend` or `./mvnw spring-boot:run` in `velaro-backend/velaro-backend` |
| **Production / Staging** | `https://velarostore.duckdns.org` | Read-only smoke checks unless explicitly asked to test mutations |

## 2. Artifact Storage

Save large DevTools outputs (`take_screenshot`, `take_snapshot`, `performance_stop_trace`, `take_heapsnapshot`, `screencast_start`) under:

`tests/devtools-artifacts/` (git-ignored)

Use descriptive filenames, e.g.:
- `tests/devtools-artifacts/checkout-desktop.png`
- `tests/devtools-artifacts/home-trace.json`
- `tests/devtools-artifacts/catalog-before.heapsnapshot`

## 3. Core Testing Playbooks

### A. E2E Functional & Role Verification
1. Open target page: `new_page` or `navigate_page` to `http://127.0.0.1:3000`.
2. Inspect structure first with `take_snapshot(pageId)` to retrieve element `uid`s.
3. Drive interactions with `click`, `fill`, `fill_form`, `type_text`, `press_key`, `upload_file` (e.g., product image uploads to Cloudflare R2), and `wait_for`.
4. After each major transition (Login/Register, Product Detail/Variants, Cart, Checkout, VNPay return, Admin/Manager/Staff CRUD), check:
   - `list_console_messages(pageId, types=["error", "warn"])` — confirm zero uncaught runtime errors.
   - `list_network_requests(pageId)` + `get_network_request` — verify status codes (`2xx`), JWT/Auth headers, and clean DTO payloads (no leaked entities or stack traces).

### B. API Edge-Case & Failure Testing (Network Mocking)
Because `--categoryNetworkMocks` is enabled, test frontend resilience without modifying Spring Boot code:
- Use `mock_network` to simulate:
  - `500 Internal Server Error` or network timeout on checkout / cart / product APIs.
  - `401 Unauthorized` / `403 Forbidden` token expiration & redirect behavior.
  - GHN shipping fee lookup failure or empty province/district responses.
  - VNPay callback failure / cancelled payment states.
- Always call `remove_network_mock` when finished so subsequent tests hit the real backend.

### C. Responsive & Visual CSS Verification
Test key customer pages (Home, Catalog, Product Detail, Cart, Checkout) and Admin dashboard across breakpoints using `resize_page` or `emulate`:
- Desktop: `1440x900`
- Tablet: `768x1024`
- Mobile: `390x844` (with touch emulation)
- Use `get_css_styles` to inspect computed Tailwind CSS rules/variables and `take_screenshot` saved to `tests/devtools-artifacts/` for visual proof.

### D. Performance, Core Web Vitals & Accessibility
- Run `lighthouse_audit` on Home (`/`) and Product Detail pages to measure Performance, Accessibility, Best Practices, and SEO scores.
- For deep LCP / INP / CLS analysis, run `performance_start_trace` -> navigate/interact -> `performance_stop_trace` -> `performance_analyze_insight`.

### E. React 19 Memory Leak Debugging
Because `--memoryDebugging` is enabled:
1. Navigate to a route (e.g., Catalog or Admin Products) and call `take_heapsnapshot` (`before.heapsnapshot`).
2. Repeat open/close modals, filter toggles, or route navigations 5–10 times.
3. Call `take_heapsnapshot` (`after.heapsnapshot`).
4. Run `compare_heapsnapshots`, `get_heapsnapshot_summary`, and `get_heapsnapshot_retaining_paths` to pinpoint detached DOM nodes or leaked listeners.
5. Call `close_heapsnapshot` to free memory after analysis.

### F. Bug Repro Screencasts
- Wrap flaky or multi-step UI tests in `screencast_start` and `screencast_stop` to save a video recording into `tests/devtools-artifacts/`.

## 4. Config Tuning
- Project-level live-watched config: `.chrome-devtools-mcp.json` (used by `.mcp.json` / `.vscode/mcp.json`).
- Global Antigravity MCP config: `~/.gemini/config/mcp_config.json` (server name: `chrome-devtools`).
- To attach to an existing Chrome browser with saved logins, run VS Code task **`Velaro: Chrome Remote Debugging (Port 9222)`** and connect via `--browserUrl=http://127.0.0.1:9222`.

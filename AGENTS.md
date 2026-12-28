# NirmaanSetu — Codex project instructions

Build a modular monolith for Indian local businesses. The highest-priority workflow is speak/type → understand → review → generate → edit → approve → publish → share. Never represent an illustrative example, offline draft, transcript or analytics counter as a live result.

## Agency Agents development workflow
The following original MIT-licensed files were obtained from msitarzewski/agency-agents and retained unmodified under .agents/upstream (see THIRD_PARTY_NOTICES.md). They are reference instructions, not runtime SaaS agents. Codex should choose the relevant specialist reference and follow the adapted gates below; do not launch unnecessary agents or make paid requests without founder approval.

- Architecture: read engineering-software-architect.md and engineering-backend-architect.md. Use the typed storefront schema, separate public snapshot, validated server requests, and service-only mutation functions. Document trade-offs.
- AI / voice: read engineering-ai-engineer.md and engineering-voice-ai-integration-engineer.md. Validate input/output, preserve facts, require review before application, enforce credits, avoid secret leakage, make provider failures visible. Browser audio consent and test real providers before launch.
- UI: read design-ui-designer.md, engineering-frontend-developer.md and design-ui-finish-gate-reviewer.md. Use the indigo/saffron/ivory design system and product-specific visual hierarchy. Show actual preview and user actions, check mobile, error, focus, and empty states. Generated storefronts have separate visual styles.
- QA / security: read engineering-code-reviewer.md. Check authorization, RLS, unsafe inputs, data exposure, stale saves and payment replay. Run unit, SQL smoke, browser and production builds. Never mark an unrun test passed.
- DevOps: read engineering-devops-automator.md. Maintain locked dependencies, CI, migration and rollback instructions. Keep secrets in environment variables; no deployment to existing unrelated projects.

## Gates
1. npm ci
2. npm run typecheck
3. npm test
4. npm run test:db
5. npm run build
6. npm run e2e (Chromium installed; no real external credentials for demo tests)
7. Independently verify real provider/auth/publish/billing workflows in a dedicated test environment before any launch.

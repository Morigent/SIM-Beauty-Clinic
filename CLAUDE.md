@AGENTS.md

1. Design tokens (`colors`, `fonts`, `spacing`, `radius`, `fontSize`, `hardShadowCard`) live in `src/theme/tokens.ts`. Every style rule must consume those tokens rather than hardcoding palette hex values or typography constants.

2. All stylesheets live inside `src/theme/styles/`, organized by target:
   - `src/theme/styles/mobile/*.styles.ts` — mobile screen and mobile subcomponent styles
   - `src/theme/styles/web/*.styles.ts` — web screen and landing section styles
   - `src/theme/styles/components/*.styles.ts` — shared reusable UI component styles
   - `src/theme/styles/routes/*.styles.ts` — shared Expo Router route styles (`admin`, `doctor`, `sign-in`)

3. Keep source files modular and maintainable (aim for <= 200–300 lines per file). Extract coherent UI sub-sections into focused components outside `src/app/`, and keep all backend/data access strictly backed by Supabase via `src/utils/api/*`.

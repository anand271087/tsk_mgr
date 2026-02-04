# Project Memory & Lessons Learned

## Build & Configuration
### Tailwind CSS Versioning
**Issue:** Installing tailwindcss via npm install -D tailwindcss now pulls v4+, which is incompatible with standard tailwind.config.js and postcss.config.js setups designed for v3 without the @tailwindcss/postcss adapter.
**Solution:** When scaffolding a React+Vite project with a standard v3 config (requires tailwind.config.js content), explicitly install tailwindcss@3.4.17 (or latest v3) OR ensure proper v4 migration steps are taken (installing @tailwindcss/postcss). For Stitch exports or legacy templates, Pin to v3 (npm install -D tailwindcss@3.4.17).

## Tool Usage
### Artifact Creation
**Issue:** Calling write_to_file with IsArtifact: true fails if ArtifactMetadata is missing.
**Solution:** Always include the ArtifactMetadata object (with Summary and ArtifactType) whenever IsArtifact is set to true.

### File System
**Issue:** Attempting to list or access directories (e.g., taskflow) before they are created.
**Solution:** Validate directory existence or sequence operations such that creation (scaffolding) happens before inspection.

## Coding Patterns & Frameworks
### TypeScript Imports
**Issue:** import { Session } from '@supabase/supabase-js' and import { Database } caused runtime errors "does not provide an export named...".
**Learning:** interfaces/types MUST be imported using import type { ... } or import { type ... }. This is critical for generated Supabase types and any interface-only files. Failing to do this causes the app to crash silently or with vague module errors in Vite.

### State Management (Zustand)
**Issue (Infinite Loop):** Using `const data = useStore(state => state.items[id] || [])` inside a component caused an infinite re-render loop crashing the browser.
**Cause:** The fallback `|| []` creates a *new* array reference on every render. Since Zustand uses strict equality checks by default for primitive selectors, or shallow comparison if configured, a changing reference triggers a re-render, which calls the selector again -> new array -> re-render.
**Solution:** 
1. Handle the default value *outside* the selector: `const data = useStore(state => state.items[id]); const safeData = data || EMPTY_ARRAY;`
2. Or ensure the store state always has the key initialized so the fallback isn't needed dynamically.

### Supabase Authentication
**Observation:** The tsk_mgr project appears to have "Confirm Email" disabled, as signup immediately authenticates the user.
**Action:** Do not assume email confirmation flow is required in logic; handle immediate session establishment.

### Edge Functions
**Issue (401 Unauthorized):** Frontend calls to a Supabase Edge Function failed with `401: Invalid JWT` despite the user being logged in.
**Resolution:**
1. Check `verify_jwt` setting in the function configuration (via MCP or config.toml). If true, the authorization header MUST match the project's JWT secret exactly.
2. If debugging, temporarily set `verify_jwt: false` to determine if the issue is the gateway auth check or the function logic itself. 
3. Ensure the client is passing the session `access_token` in the Authorization header (`Bearer <token>`).

### Debugging Blank Screens
**Symptom:** Blank screen with no obvious JS error in the main thread.
**Root Cause:** Often a 500 error on the main CSS file (due to PostCSS/Tailwind config mismatch).
**Resolution:** Check the network tab or console for failed resource loads (like index.css) early.

### Environment Configuration
**Issue:** React apps using import.meta.env will crash silently (white screen) if required variables (like VITE_SUPABASE_URL) are missing from the build.
**Learning:** Always explicitly create a .env file in the project root for local development. Do not assume secrets are injected automatically by the platform environment alone (e.g., Supabase secrets vs Vite env vars).

### Browser Verification
**Issue:** browser_get_dom may report an empty root even if the page structure exists but scripts crashed.
**Learning:** Use document.body.innerHTML or document.scripts checks via execute_browser_javascript to diagnose "blank page" issues more effectively than DOM tools alone.

## Feature Implementation
### User Profiles
**Pattern:** Create a profiles table (PK: uuid references auth.users) to store metadata like avatars. Do NOT modify the auth.users table directly.
**Storage:** When using Supabase Storage for user uploads, always explicitly define RLS policies for select (public access) and insert (authenticated user check).
**Migration:** When moving from Single Page App (SPA) to Multi-Page App (MPA) logic, refactor App.tsx to wrap everything in BrowserRouter. Use Outlet in layout components to render child routes dynamically while keeping shared UI (Header/Sidebar) persistent.

### Smart Search (Vector DB)
**Schema:** Use vector(1536) column with HNSW index (vector_cosine_ops) for performance.
**Search Logic:** Use an RPC function (e.g., match_tasks) to perform similarity calculations (1 - (embedding <=> query)).
**Pattern:** 2. Query Identity: Embed user query + call RPC function via another Edge Function (smart-search) for secure retrieval.

### Backfill Strategy
**Issue:** Introducing vector search to an existing database results in "misses" for old data (missing embeddings).
**Solution:** Always implement a "Re-index" utility (UI button or script) that iterates through records where embedding is null and calls the embedding function.
**Refinement:** Lower similarity thresholds (e.g., 0.5) for small datasets to improve recall.

## Frontend Stability
### Critical Failures
**Observation:** A single syntax error (e.g., missing closing </div>) in a component imported by App.tsx (like Profile.tsx) can crash the entire application, including unrelated routes (like /login).
**Diagnostic:** If the app fails to load (blank screen) after editing a component, check the terminal for build errors first, even if the browser console is vague.

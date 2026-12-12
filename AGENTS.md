# Architecture rules

- Keep credit-free read-only chat tools in the authenticated bot-query function with a shared deterministic router; tool reads must not depend on model inference.
- Enforce administrator-only tools on the server using the protected role RPC, and scope personal reads to the authenticated user even for administrators.
- Route runtime GitHub requests through the linked connector gateway; never expose connection credentials to the browser.
- Route read-only chat intents locally before calling bot-query; stream model output through the server SDK and batch UI updates so ordinary coaching avoids extra round trips and per-token persistence.
- Use local session identity only for client cache-ownership checks; retain server authentication and RLS for authorization, preventing repeated remote identity reads without weakening account isolation.- Build the Android APK in GitHub Actions (android-apk.yml, generating the native project in CI); the shell loads the published URL so publishing updates installed apps without a new APK.
- Keep the public backend URL and publishable key as fallbacks in vite.config.ts define; published and CI builds may run without .env, and a missing value stops the app on the splash screen.
- Generate Android launcher icons in CI with @capacitor/assets from assets/icon-*.png (derived from src/assets/logo-fitforge.png); the native project is not committed.

- Fetch exercise media and technique tips through a shared cached, name-scoped query so workout screens use the same catalog without full-library downloads.
- Persist rest deadlines and expanded workout days, and clear them on account changes; background suspension must not reset the workout or drift the countdown.

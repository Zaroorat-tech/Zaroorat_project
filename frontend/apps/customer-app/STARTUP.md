# Zaroorat App Startup Sequence

This document explains the initialization flow of the application. It ensures that all essential resources and permissions are checked before the user sees the main UI.

## Boot Sequence

The startup is coordinated by `src/bootstrap/AppInitializer.ts` and `app/splash/index.tsx`.

1. **Expo Entry Point (`app/_layout.tsx`)**
   - The Root Layout wraps the application in `AppProviders` (Theme, ErrorBoundary, Query).
   - It renders the `<Stack>` but initially redirects to `/splash` via `app/index.tsx`.

2. **Splash Screen (`app/splash/index.tsx`)**
   - Renders the `LogoIntro` animation.
   - Starts the `AppInitializer.initialize()` process in the background.
   - Waits for TWO conditions to be met:
     - The background initialization is complete.
     - The minimum splash animation time has elapsed.

3. **Background Initialization (`AppInitializer`)**
   - **Fonts & Assets:** Loads custom fonts and essential local assets.
   - **Session (`SessionInitializer`):** Checks `AsyncStorage` for an existing user token. Hydrates the Zustand store.
   - **Permissions (`PermissionInitializer`):** Checks if the location permission onboarding has been completed previously.

4. **Navigation Resolution (`NavigationResolver`)**
   - Once initialization is complete, `NavigationResolver.getInitialRoute()` acts as a pure function to determine the target route:
     - If NO valid session -> `/auth/phone`
     - If VALID session BUT permission onboarding not done -> `/auth/permission/location`
     - If VALID session AND permission onboarding done -> `/(tabs)/home`

5. **Handover**
   - The Splash screen triggers a `router.replace(targetRoute)`.
   - The user seamlessly enters the app.

## Why this Architecture?

- **No Flash of Unauthenticated State:** The user is held at the splash screen until their session is fully verified.
- **Decoupled Logic:** Screens are purely representational. Routing decisions are made centrally based on state.
- **Animation Safety:** If the API/Storage is fast, the animation won't skip. If the API is slow, the animation gracefully holds on the final frame.

# Volume 8: Frontend Architecture Handbook

This handbook defines the absolute conventions, architectural patterns, and standards for the Zaroorat Customer App. Every feature must strictly follow these rules to ensure massive scalability.

## 1. Architecture Overview
The app uses a modular, domain-driven architecture. Screens are pure composition layers (UI only) that consume logic from strict custom hooks. The backend is abstracted behind a dedicated API client layer.

## 2. Folder Structure
- `app/`: Expo Router entry points only.
- `src/bootstrap/`: Initial startup, state hydration, and navigation resolution.
- `src/core/`: Global infrastructure (theme, api client, routing, constants, storage, errors).
- `src/shared/`: Cross-domain UI components, layouts, and helpers.
- `src/modules/`: Domain-specific feature boundaries (Authentication, Home, Booking).

## 3. Module Rules
Every module inside `src/modules/` must follow a strict folder structure:
`api/`, `components/`, `constants/`, `hooks/`, `screens/`, `services/`, `store/`, `types/`, `validation/`, `utils/`, `tests/`, `index.ts`, `README.md`, `FLOW.md`.

## 4. Dependency Rules
- Modules cannot import from other modules' internal files. They can only import from a module's barrel file (`index.ts`).
- `src/shared` cannot import from `src/modules`.
- `src/core` cannot import from `src/shared` or `src/modules`.

## 5. Routing
- Expo Router (`app/`) is solely responsible for rendering the correct React Native screens.
- All routes must be strongly typed and referenced via `src/core/constants/routes.ts`.

## 6. Navigation Guards
- Navigation logic does not belong in UI screens.
- `NavigationResolver.ts` acts as the single source of truth for checking session state and redirecting the user appropriately during app boot.

## 7. Design System
- All UI must be built using primitives from `src/shared/ui/` (e.g., `<Text>`, `<Button>`).
- Raw React Native components like `<Text>` or `<TouchableOpacity>` are strictly forbidden in screen files.

## 8. Theme System
- Colors, spacing, radii, typography, and shadows are defined as strict tokens in `src/core/theme/`.
- Hardcoding magic numbers (e.g., `padding: 16`) or hex colors (e.g., `#FFFFFF`) is forbidden.

## 9. State Management
- **Local State**: Used for ephemeral component UI state.
- **Form State**: Managed strictly by `react-hook-form`.
- **Global State**: Managed by `Zustand` (Session, Theme, Global UI).

## 10. Validation
- All forms use `react-hook-form` paired with `zod` schemas and `@hookform/resolvers/zod`.
- Validation messages are centralized in `validation/messages.ts`.

## 11. Storage
- Storage is abstracted behind `src/core/storage/`.
- Direct usage of `AsyncStorage` outside of the storage service is forbidden.

## 12. Networking
- All API calls flow through an `ApiClient` abstraction (e.g., Axios).
- Screens never call APIs directly. They call custom hooks, which call API services.

## 13. Error Handling
- Custom error classes (`AppError`, `NetworkError`) are used.
- A global `ErrorBoundary` wraps the application to prevent white-screen crashes.

## 14. Performance
- Use `useMemo` and `useCallback` strategically.
- Reanimated is mandatory for complex animations to keep them off the JS thread.

## 15. Accessibility
- All interactive elements must have `accessibilityRole` and `accessibilityLabel`.

## 16. Testing
- Every module must contain `tests/` with unit tests and fixtures.

## 17. Module Template
A command-line script (`pnpm generate [module]`) should be used to scaffold the exact structure of a new module.

## 18. Best Practices
- Keep components small and focused.
- Extract complex logic into custom hooks.
- Use explicit types. Avoid `any`.

## 19. Anti Patterns
- Prop drilling more than 3 levels deep.
- Putting business logic inside React components.
- Direct navigation inside deep child components.

## 20. Coding Examples
- See the `src/modules/authentication/` module as the gold standard for this architecture.

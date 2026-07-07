# Splash Flow

```mermaid
graph TD
    A[App Start] --> B[Mount SplashScreen]
    B --> C[Start Logo Animation]
    B --> D[Start AppInitializer]
    C --> E{Wait for Both}
    D --> E
    E -->|Animation Done AND Init Done| F[NavigationResolver]
    F --> G[Target Route]
```

## Detailed Steps
1. App mounts, showing splash.
2. `useSplash` hook triggers animation (`LogoIntro`).
3. Simultaneously, it triggers `bootstrap()`.
4. The hook uses a ref to track `initDone` and `animDone`.
5. Only when BOTH are true does it call `router.replace()` with the calculated initial route.

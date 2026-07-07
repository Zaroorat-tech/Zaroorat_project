# Permissions Flow

```mermaid
graph TD
    A[Start] --> B{Check AsyncStorage Flag}
    B -->|Already Completed| C[Skip Screen]
    B -->|Not Completed| D[LocationPermissionScreen]
    D --> E{User Choice}
    E -->|Enable| F[Request OS Permission]
    E -->|Skip| G[Mark Flag Completed]
    F -->|Granted/Denied| G
    G --> H[Redirect to Home]
```

## Detailed Steps
1. App initializes. `PermissionInitializer` checks `zaroorat_location_permission_completed` flag.
2. If false, user is routed here post-login.
3. User sees benefits of enabling location.
4. If "Enable" is pressed, OS dialogue appears.
5. Regardless of OS dialogue outcome (granted/denied), the flag is set to `true`.
6. User is redirected to Home. They will not see this screen again unless they reinstall the app or clear data.

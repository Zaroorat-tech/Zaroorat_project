# Home Flow

```mermaid
graph TD
    A[HomeScreen] --> B[Where To?]
    B -->|Tap| C[SearchLocationModal]
    C -->|Select Place| D[LocationPickerModal]
    D -->|Confirm| E[Start Booking Flow]
```

## Detailed Steps
1. User lands on `HomeScreen`. Map is visible in background.
2. User swipes bottom sheet or taps components.
3. Tapping "Where to?" opens the `SearchLocationModal`.
4. User searches and selects a destination.
5. User is routed to `LocationPickerModal` to verify exact pin.
6. (Future) Confirming starts the Booking Module flow.

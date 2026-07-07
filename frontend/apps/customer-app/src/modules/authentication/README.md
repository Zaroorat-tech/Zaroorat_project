# Authentication Module

## Purpose
Handles user identity verification via Phone Number and OTP, maintaining the local session and coordinating with the backend for access tokens.

## Owner
Frontend Team

## Dependencies
- Zustand (Global Auth State)
- AsyncStorage (Persisting Tokens)
- React Hook Form / Zod (Validation - coming soon)

## APIs (Mocked)
- `mockSendOTP(phone)`: Simulates sending an OTP.
- `mockVerifyOTP(phone, otp)`: Simulates OTP verification and returns a mock JWT token.

## Screens
- `PhoneScreen`: Mobile number entry with country code picker.
- `OTPScreen`: 6-digit OTP entry with countdown/resend logic.

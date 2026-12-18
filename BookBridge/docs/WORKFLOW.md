# BookBridge Workflow

## Physical Book Exchange

Browse → Search → View Book → Send Exchange Request → Owner Decision → OTP/QR Verification → Exchange Completed

### Owner decision
- Accept: request proceeds to exchange.
- Reject: request is closed and the book remains available.
- No action is allowed on a request that is already processed.

### Requester withdrawal
Pending → Withdraw → Book becomes available again when no accepted exchange is active.

## Return Workflow

Request Return → Owner/Relevant Participant Decision → Return OTP/QR → Return Verified → Book Available Again

## Verification

Exchange QR payload uses the exchange request and exchange OTP. Return QR payload uses the return request and return OTP. This links verification to the correct transaction instead of using a generic code.

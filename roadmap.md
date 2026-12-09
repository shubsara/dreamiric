# Pre-publish checks
- [x] Test password sign-in, session persistence, sign-out, and signed-out access using a temporary account.
- [x] Test recording, playback, discarding, simulated permission denial, and microphone cleanup; fix Voice → Write cleanup.
- [x] Test real monthly/annual order creation, checkout amounts, and cancellation without payment (Razorpay test mode).
- [x] Run regression tests (7 passed) and identify manual checks.
- [ ] Manual checks awaiting the owner: complete Google sign-in; record actual speech on target phones and confirm transcription; complete a Razorpay test payment and verify Pro access.
- [ ] Release payment check awaiting live Razorpay activation: verify a live payment and Pro access after publication.

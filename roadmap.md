# Pre-publish checks
- [x] Test password sign-in, session persistence, sign-out, and signed-out access using a temporary account.
- [x] Test recording, playback, discarding, simulated permission denial, and microphone cleanup; fix Voice → Write cleanup.
- [x] Test real monthly/annual order creation, checkout amounts, and cancellation without payment (Razorpay test mode).
- [x] Run regression tests (7 passed) and identify manual checks.
- [ ] Manual checks awaiting the owner: complete Google sign-in; record actual speech on target phones and confirm transcription; complete a Razorpay test payment and verify Pro access.
- [ ] Release payment check awaiting live Razorpay activation: verify a live payment and Pro access after publication.

# iPhone app (shares accounts, dreams and Pro status with the website)
- [x] Phone app created beside the website with Dreamiric's name, night colours and microphone permission message.
- [x] First screen: write or speak a dream; draft kept on the phone; record, play back, discard (checked in Quick view only).
- [ ] Connect the phone app to Dreamiric accounts and data — waits on the phone's account connection file, which Lovable generates at the start of the next message. Then: install the phone API client and sign-in helpers, sign-in screen, account deletion, privacy screen.
- [ ] Journal list, save + interpret a dream (incl. sending a spoken dream for transcription), dream detail with chat, Pro screen showing shared Pro status.
- [ ] Test sign-in, voice recording, dream chat and the Pro screen in Quick view and on the iPhone simulator.
- [ ] Replace the placeholder app icon with a Dreamiric icon.
- [ ] Awaiting the owner: Apple in-app purchase setup (App Store Connect subscription products + purchase module at publish time); Razorpay cannot be used inside the iPhone app.

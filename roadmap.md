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
- [x] Phone app connected to Dreamiric accounts: sign in with email and password or Google, create account, sign out, delete account, privacy screen.
- [x] Journal tab (dreams from the website and the phone), save a written dream and interpret it, dream screen with painting and symbols, You tab with shared Pro status and free-dream count (checked in Quick view with temporary test accounts).
- [x] Dream chat in the phone app: "Explore symbols" on an interpreted dream, questions suggested from its symbols, same conversation as the website (checked in Quick view with a temporary test account).
- [ ] Send a spoken dream for transcription from the phone (recordings stay on the phone for now).
- [ ] Check on the iPhone simulator: sign-in (incl. Google), voice recording, saving a dream, dream chat with the keyboard open. Awaiting the owner: sign in with the real account, and a real Google sign-in.
- [ ] Replace the placeholder app icon with a Dreamiric icon.
- [x] Dreamiric Pro through the App Store: Pro screen with the store's prices, Subscribe, Restore purchases, Manage subscription; the server accepts only purchases signed by Apple and records them as Pro for the website too (purchase check tested; screens checked in Quick view, where buying is unavailable).
- [ ] Awaiting the owner in App Store Connect: Paid Apps agreement, subscription group with `dreamiric_pro_monthly` and `dreamiric_pro_annual`, App Store Server Notifications URL, sandbox tester. Then a real sandbox purchase, renewal, restore and refund on an iPhone.
- [ ] App Store review also expects Sign in with Apple beside Google, which cannot be built here yet.
- [ ] Publish the website before any store build, so the published site serves the phone app's connections.

# Google Play listing
- [x] Two Google Play screenshots (1080x1920) in `expo/assets/play/`, captured on Android with made-up dreams (sample-data mode in `expo/lib/sample-data.ts`). Play can only promote the app with at least 4.

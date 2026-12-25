# Pre-publish checks
- [x] Test password sign-in, session persistence, sign-out, and signed-out access using a temporary account.
- [x] Test recording, playback, discarding, simulated permission denial, and microphone cleanup; fix Voice → Write cleanup.
- [x] Test real monthly/annual order creation, checkout amounts, and cancellation without payment (Razorpay test mode).
- [x] Run regression tests (7 passed) and identify manual checks.
- [ ] Manual checks awaiting the owner: complete Google sign-in; record actual speech on target phones and confirm transcription; complete a Razorpay test payment and verify Pro access.
- [ ] Release payment check awaiting live Razorpay activation: verify a live payment and Pro access after publication.

# iPhone app — ON HOLD (shares accounts, dreams and Pro status with the website)
- [x] Phone app created beside the website with Dreamiric's name, night colours and microphone permission message.
- [x] First screen: write or speak a dream; draft kept on the phone; record, play back, discard (checked in Quick view only).
- [x] Phone app connected to Dreamiric accounts: sign in with email and password or Google, create account, sign out, delete account, privacy screen.
- [x] Journal tab (dreams from the website and the phone), save a written dream and interpret it, dream screen with painting and symbols, You tab with shared Pro status and free-dream count (checked in Quick view with temporary test accounts).
- [x] Dream chat in the phone app: "Explore symbols" on an interpreted dream, questions suggested from its symbols, same conversation as the website (checked in Quick view with a temporary test account).
- [ ] Send a spoken dream for transcription from the phone (recordings stay on the phone for now).
- [ ] Check on the iPhone simulator: sign-in (incl. Google), voice recording, saving a dream, dream chat with the keyboard open. Awaiting the owner: sign in with the real account, and a real Google sign-in.
- [x] App icon is the Dreamiric moon.
- [x] Dreamiric Pro through the App Store: Pro screen with the store's prices, Subscribe, Restore purchases, Manage subscription; the server accepts only purchases signed by Apple and records them as Pro for the website too (purchase check tested; screens checked in Quick view, where buying is unavailable).
- [ ] Awaiting the owner in App Store Connect: Paid Apps agreement, subscription group with `dreamiric_pro_monthly` and `dreamiric_pro_annual`, App Store Server Notifications URL, sandbox tester. Then a real sandbox purchase, renewal, restore and refund on an iPhone.
- [ ] App Store review also expects Sign in with Apple beside Google, which cannot be built here yet.
- [ ] Publish the website before any store build, so the published site serves the phone app's connections.

# Android app for Google Play (current priority; iPhone work is on hold at the owner's request)
- [x] The app runs on Android: first screen, journal, dream, dream chat (checked on an Android phone with sample dreams).
- [x] Google Play graphics in `expo/assets/play/`: icon, feature graphic, four 1080x1920 screenshots with made-up dreams (sample-data mode in `expo/lib/sample-data.ts`).
- [x] Android launcher icon with its own artwork and background colour (shows after the next Android build).
- [x] Pro screen on Android no longer mentions the iPhone or the App Store.
- [ ] Awaiting the owner: whether Android sells Pro through Google Play at launch (built for now as: launch free, existing Pro accounts stay Pro).
- [ ] Awaiting the owner: publish the website, then Publish -> Play Store (Android), create the app in Play Console with package `app.lovable.dreamweaverai.xgmpxh`, and complete the Play Console checklist.
- [ ] Check on Android while signed in: sign-in (incl. Google), saving a dream, voice recording, the Pro screen wording.

# Website blog and Google Play badge
- [x] Blog at /blog with seven research-backed articles, each on its own page with author, sources, FAQ and search data (checked in the browser).
- [x] "Blog" links on the home page (top and bottom); blog pages added to the site map.
- [x] Google Play download badge built for the home page and blog, switched off until the app is live (checked with it switched on, then switched off again).
- [ ] Awaiting the owner: say when the Android app is live on Google Play, then turn the badge on (`GOOGLE_PLAY_LIVE` in `src/lib/site.ts`) and publish.
- [ ] Publish the website so the blog goes live.

# Morning reminders on the website
- [x] The reminder bell no longer spins forever: the notification helper is back and starts when the bell is tapped (checked signed in with a temporary test user; it started and the button responded).
- [ ] Awaiting the owner after publishing: turn reminders on in a normal browser and confirm a 7 AM reminder arrives (the test browser cannot receive notifications).
- [x] Intro film: opens the welcome screens for new sign-ups (Skip, silent; not on the app's first open), replayable from the You tab, and loops behind the top of the home page (pause button). Needs the next app build and a website publish.

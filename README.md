# Best Ride – Driver App

Installable web app (PWA) for drivers: Driver ID + password sign-in, first-time activation and password reset by phone code, face check (every time you go online and after 5 online hours), online map, ride requests with distance and fare, accept/decline, arrive/start/complete, earnings, commission settlement, trip history and profile.

No Google or email sign-in (per the Driver App spec). New drivers apply on the Best Ride website; the Driver ID is issued after approval. Set `window.BR_WEBSITE_URL` in `index.html` to link the apply page.

It uses the shared backend in the `best-ride-website` project.

## Offline behaviour
If the connection drops during a trip, the screen keeps moving (arrived, started, completed), shows "Connection lost. Trying to reconnect", queues each step with its original time and a unique id, and syncs when back online. Syncing twice is harmless.

## Deploy
Same as the Passenger App: set the website address in `netlify.toml`, add this app's domain to `ALLOWED_ORIGINS` on the website project.

## Run locally
Place next to `best-ride-website`, then `npm run local` (http://localhost:8891).

## Notes
- Face matching: without `FACE_VERIFY_URL` on the backend the selfie is captured and compared by nobody. Add a matching service before relying on it. After 3 failed attempts the photo goes to staff review.
- Commission defaults to 7% (the spec's example); confirm the real rate.
- Commission due never blocks driving or sign-out.
- `public/demo.js` is only for the interactive preview.

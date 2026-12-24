# CitySeva Firebase setup

## Local walkthrough

Use Node 24.12+ on the 24.x line, Firebase CLI 16 and Java 25. Install dependencies with `npm ci`. In separate terminals in this directory run the following commands.

1. Run `npm run emulators` and wait for Auth, Firestore and Storage to start.
2. Run `npm run seed:firebase` to create three fictional staff accounts on localhost.
3. Run `npm run dev:firebase` and open the Vite URL. Check for the yellow local testing banner.

The test password for all three staff accounts is `CitySeva-Test-24`. These accounts only exist in the local demo-cityseva emulator. The seed script can be run again after restarting the emulators. This setup does not persist emulator data across restarts.

| Account | Walkthrough |
| --- | --- |
| Resident | Choose Report an Issue without signing in. Save the reference number. |
| authority@cityseva.test | Open the complaint queue and assign the report to Road Crew Alpha. |
| field@cityseva.test | Start work and submit a JPEG, PNG or WebP photo up to 5 MB with a work note. |
| authority@cityseva.test | Approve the proof or request rework. |
| Original resident | In the same browser, return to My Complaints to confirm the repair or reopen the report. |
| admin@cityseva.test | Review analytics and the timeline-based audit view. This role is read-only. |

Use Staff sign in for officers, workers and admins. Sign out between staff roles or use separate browser profiles. The guest session is stored separately from staff authentication. Anyone with access to the same browser profile can see its reports. Clearing site data or losing the guest session removes private access. Public tracking shows the reference, category, ward and status. Map markers show ward centers. Notification read state lasts for the current dashboard session.

Run `npm run test:firebase` with the emulators running. It creates isolated users and sample records in demo-cityseva. It exercises creation, access denial, live updates, assignment, evidence, rework, reopening and closure. Run `npm run lint` and `npm run build` separately. Development defaults to the emulator. Production builds target Firebase. The legacy offline demo is available only with VITE_DATA_MODE=demo during development.

## Before using the hosted project

- Verify the existing project and its deployed rules in Firebase Console. Enable Anonymous authentication for residents and Email/Password sign-in for staff and confirm authorized domains, the Firestore database and Storage bucket. Verify cross-service permissions for Storage rules that read Firestore and configure bucket CORS for authenticated image reads from the intended web origins.
- Provision staff with the Firebase Admin SDK in a trusted environment. The custom claim `role` accepts `authority`, `field` or `admin`. A field account also requires a `team` claim matching the assignment exactly. Only anonymous sessions can submit reports. Password accounts without an approved staff role cannot use the dashboards. There is no public registration form. Review Firebase Auth provider settings separately to limit account creation at the service level. Legacy password-based citizen records are not reassigned to anonymous visitors. Refresh tokens by signing out and in after changing claims. Never include administrative credentials in the browser.
- Review both rules files against existing data. The rules deny other collections and storage paths by default. The app uses new private `tickets` and public `tracker` collections. Existing `complaints` documents and browser demo records are not migrated. Check for other clients and merge any needed legacy permissions before deploying rules.
- Review retention for evidence files. Uploads happen before the batch commit, so abandoned uploads and replaced proof can leave unreferenced files. Rules check the file path, MIME type and size. A trusted backend would be needed to verify image contents and enforce evidence existence independently of the client.
- Validate in staging with real sign-in providers, file downloads and staff claims before production. `npm run build:firebase` builds the configured Firebase client locally. It does not publish hosting or rules. The default config uses cityseva-3cb9a. For staging override all six VITE_FIREBASE_* settings from src/firebase.js together.

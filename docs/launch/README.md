# Launch: web now, Google Play next

Decisions (October 2026): launch on the **web** first; get the **Android app ready for Google Play**; no Apple App Store for now. Optional **cloud sync** runs on Supabase's free tier.

| Piece | State |
|---|---|
| Web build (`app/`, Expo web export, `app/vercel.json`) | Ready. Needs a one-time Vercel import (below) |
| Cloud sync (Supabase project `shuka`, Mumbai) | Live: `supabase/migrations/` applied, app wired up |
| Android app (`io.github.localmac10ops.shuka`, `app/eas.json`) | Config ready; first build runs on Expo's cloud builder |
| Play listing (text en/hi, icon, feature graphic, screenshots) | [play-store.md](play-store.md), [play/](play/) |
| Privacy policy | In the app at `/privacy` (English, Hindi, Marathi and Punjabi) |
| Volunteer outreach | [../outreach/](../outreach/README.md) |

## 1. Web (Vercel, free Hobby plan)

The build settings live in `app/vercel.json`. Steps:

1. Merge PR #1 into `main`. Vercel deploys `main` to production.
2. Go to <https://vercel.com/new>, choose **Import Git Repository**, and pick `localmac10-ops/fable5`. If Vercel asks, let its GitHub app see this repository.
3. Set **Root Directory** to `app`. Leave everything else as it is, then click **Deploy**.
4. The app is live at `https://<project>.vercel.app`, and the privacy policy is at `/privacy`. Every push to `main` redeploys it.

Notes:
- Vercel's Hobby plan is for non-commercial use, which fits a free nonprofit app. **Cloudflare Pages** (free) also works. Use build command `npx expo export --platform web` with output `dist`, set the root to `app`, and add a SPA fallback: copy `dist/index.html` to `dist/404.html`, or add a `_redirects` file containing `/* /index.html 200`.
- No environment variables are needed. The sync server URL and its publishable key are public by design (`app/src/lib/sync/config.ts`).

## 2. Cloud sync (Supabase)

- Project: `shuka` (`hcjrhzwyhptzrypylxcy`), free plan, region `ap-south-1`.
- Schema: `supabase/migrations/20261023000000_sync_vaults.sql`. It has one table and three functions (`sync_pull`, `sync_push`, `sync_forget`). The table can only be reached through those functions.
- How it works: there are no accounts and no email. A device makes a random 20-character **sync code**, and typing that code on another device joins the same cloud copy. The server stores only a hash of the code. Every sync pulls the cloud copy, merges it with this device (keeping progress from both), and pushes the result.
- Supabase's security advisor flags the three functions as "callable without signing in". That is deliberate: the sync code is the credential.
- Free-plan limits to watch: the database can hold 500 MB (about 50 KB per household, so roughly 10,000 households). **Supabase pauses free projects after a week with no requests.** Active learners keep it awake. To restore a paused project, open the Supabase dashboard and click **Restore**. Nothing is lost, and the app keeps working offline while the project is paused.
- To change the schema, add a new migration file. Never edit an applied one.

## 3. Android app → Google Play

You need a Google Play developer account (a one-time US$25 fee) and a free Expo account. Builds run in Expo's cloud (EAS), so you don't need Android Studio.

```sh
cd app
npx eas-cli login
npx eas-cli init                                    # links the Expo project; commit the projectId it adds to app.json
npx eas-cli build -p android --profile preview      # optional: an installable APK to try on a phone
npx eas-cli build -p android --profile production   # the .aab for Play (EAS keeps the signing key)
```

In the [Play Console](https://play.google.com/console):

1. **Create app**: name "Shuka: Learn Sanskrit", default language English (India), type App, Free.
2. **Testing → Internal testing → Create release**: upload the first `.aab` by hand and turn on Play App Signing. After this first upload, `npx eas-cli submit -p android` can upload later builds. That needs a Google service-account key (see Expo's "submit to Google Play" guide).
3. **Store listing**: copy it from [play-store.md](play-store.md). Add the Hindi translation and upload the files in [play/](play/).
4. **App content**: work through the answers in [play-store.md](play-store.md#app-content-answers): privacy policy, ads, app access, content rating, target audience (this brings in the Families policy), and data safety.
5. **Closed testing**: new *personal* developer accounts must run a closed test before they can publish to production. At the time of writing that is at least 12 testers opted in for 14 days in a row; the Console shows the current rule. Volunteer reviewers make good testers.
6. **Production**: apply for production access, then roll out.

To publish a new version: run `npx eas-cli build -p android --profile production` (it raises the version code by itself), then submit the build. Change `version` in `app/app.json` for user-visible releases.

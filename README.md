# VOUT public website

This Next.js project exports the complete public Web surface as static files:

- `vout.app`: English-only product, security, privacy, terms, and support;
- `go.vout.app`: production referral and group invitations;
- `go-test.vout.app`: non-production invitation testing;
- signed, presentation-only RGB asset catalogs consumed by the mobile app;
- the Apple App Site Association file used by iOS Universal Links;
- the September 2026 VOUT landing design, with App Store downloads, an Android
  APK download entry, and Google Play marked Coming soon.

Next.js is used for component ownership, responsive layout, metadata, and
content-hashed CSS/JavaScript assets. All pages are exported as static files.
One Pages Function selects the language of the red packet preview without
accessing the wallet or the custodian.

Install dependencies and start the local frontend with:

```sh
npm install
npm run dev
```

Use the repository's Node version first (`nvm use` from the repository root).
Build the static site with:

```sh
npm run build
```

The App Store and Android APK destinations are defined in `lib/download-url.js`
and need no environment configuration. The APK downloads from
`https://download.vout.app/vout.apk`. An optional TestFlight destination adds a row;
`VOUT_APK_URL` can override the default APK address:

```sh
VOUT_DOWNLOAD_URL=https://testflight.apple.com/join/REAL_CODE \
VOUT_APK_URL=https://YOUR_DOWNLOAD_HOST/vout.apk npm run build
```

Both variables are optional and read at build time. Without configuration,
TestFlight is omitted and the official APK link is used. An explicitly empty
`VOUT_APK_URL` leaves APK as a non-interactive Coming soon entry. Set
`VOUT_DOWNLOAD_URL` to a public
TestFlight invitation and `VOUT_APK_URL` to an official HTTPS APK download.
The values above are examples, not real downloads. Rebuild after setting them.

Navigation, support, and payment pages lead to `/#download`. Invitation pages
link directly to the App Store and APK in a separate tab, keeping the invitation
URL available. After installation, the user returns to that page and selects
`Continue invitation in VOUT` to pass the code to the app. Installation or a
subsequent launch from the home screen alone does not attribute an invitation.
Google Play remains a non-interactive Coming soon entry. A previous App Store value in
`VOUT_DOWNLOAD_URL` must be replaced with a TestFlight invitation or removed.

The supplied React design is integrated into `components/vout-site.js` and
`styles/home.module.css`; the existing Next.js export and public routes remain
in place. Archivo and JetBrains Mono are hosted locally under `public/assets/fonts`
with their OFL licenses, so the existing content security policy needs no changes.
The receive panel is an illustrative interaction, not a live wallet or chain feed.

## Cloudflare Pages

Pages initializes Git submodules before it runs the build command. The root
`.gitmodules` sets `update = none` for the private Lightning fork because this
static website does not use it. No credentials for that fork are needed by Pages.
Native builds fetch it explicitly through `scripts/prepare-mobile-build.sh`.

- Root directory: `apps/invite-web`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variables: `VOUT_DOWNLOAD_URL` (optional TestFlight invitation)
  and `VOUT_APK_URL` (optional override of the official APK address)

The project uses Next.js `output: "export"`, `trailingSlash: true`, and a
`dist` output directory. Include `functions/r/[id].js` alongside the build
when deploying from this directory. For GET and HEAD requests to `/r/:id`,
it serves the Chinese or English static page using the preferred request
language. Without a language preference, WeChat gets Chinese and other
clients get English. The browser still uses its own language for the claim
UI. Uploading only `dist` keeps the English fallback but skips negotiation.
Attach `vout.app`, `go.vout.app`, and
`go-test.vout.app` as custom domains for the same Pages project. `_redirects`
supplies the two invitation fallbacks and `_headers` supplies the AASA content
type and security headers. The
`.well-known/apple-app-site-association` response must be served directly over
HTTPS without a redirect.

Before public deployment, configure `support@vout.app` through Cloudflare Email
Routing (or another mailbox) and have the Privacy Policy and Terms reviewed for
the launch jurisdictions.

## Signed RGB asset catalog

Editable catalog sources live in `catalog/*.source.json`. Both commands require
`VOUT_RGB_CATALOG_SIGNING_KEY_FILE` to point to a protected file outside the
repository. Generate an Ed25519 signing key once, then sign both network snapshots.

```sh
npm run catalog:generate-key
npm run catalog:sign
```

Never place the private key in the repository or Cloudflare Pages.
`catalog:sign` publishes only signed envelopes under
`public/assets/catalog/` and, in the monorepo, regenerates the mobile
bundle with the matching public key.

Increase a network source's `epoch` whenever its contents change. The mobile
client rejects unsigned data, expired snapshots, network mismatches, epoch
rollback, and a different payload reusing the same epoch. Catalog entries are
discovery metadata only: the Rust wallet Core remains the authority for
contracts, payments, and balances.

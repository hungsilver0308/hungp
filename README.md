# Võ Lâm Idle — hungp

Source and current browser build for the Cloudflare Pages project [`hungp.pages.dev`](https://hungp.pages.dev/).

## Deploy to Cloudflare Pages

The repository root is the Pages upload directory. It contains the current prebuilt game entry (`assets/game.hungp-v83.js`), the page entry point, static assets, and `_worker.js` for forwarding API and WebSocket requests to the configured backend.

From the repository root, run:

```powershell
./deploy-cloudflare.ps1
```

The script runs `wrangler pages deploy . --project-name hungp`. Wrangler must be able to authenticate to the Cloudflare account that owns the `hungp` Pages project. To run the command directly, use:

```powershell
npx --yes wrangler pages deploy . --project-name hungp
```

`wrangler.jsonc` also uses the project name `hungp` and contains the Worker static-assets configuration. Keep that name aligned with the Pages project when changing deployment settings.

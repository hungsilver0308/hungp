# Võ Lâm Idle — hungp

Source and current browser build for the Cloudflare Pages project [`hungp.pages.dev`](https://hungp.pages.dev/).

## Deploy to Cloudflare Pages

Every push to `main` builds a production package in `.pages-dist/` and deploys it to the Pages project `hungp` via [GitHub Actions](.github/workflows/deploy-pages.yml). The root contains the current prebuilt game entry (`assets/game.hungp-v291.js`), static assets, and `_worker.js` for forwarding API and WebSocket requests to the configured backend.

### Required GitHub Actions secrets

Add these under **Settings → Secrets and variables → Actions → New repository secret**:

- `CLOUDFLARE_ACCOUNT_ID`: the Cloudflare account ID that owns the Pages project.
- `CLOUDFLARE_API_TOKEN`: a Cloudflare API token scoped to that account with **Cloudflare Pages: Edit** permission.

The workflow also supports manual runs from the repository's **Actions** tab. It uses the same secrets and deploy command as automatic runs.

For a manual deployment from the local repository, run `./deploy-cloudflare.ps1`; Wrangler must already be authenticated to the owning Cloudflare account.

`wrangler.jsonc` also uses the project name `hungp` and contains the Worker static-assets configuration. Keep that name aligned with the Pages project when changing deployment settings.


Historical comparison fixtures, source extensions, reports and backend Node.js files remain in Git when used by development tools. `tools/prepare-pages-v318.cjs` follows the active entry points and script imports and excludes those development files from Pages. ID-selected sprite/map/audio collections are preserved. Old builds and replaced artwork are listed in `tools/cleanup-v318.json`; Git history retains previous versions.

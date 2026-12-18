# WebP Health

A single-user weekly planner with sample meals, cooking instructions, a shopping checklist, gym attendance and monthly weight tracking. Each person should host a separate copy. Browser records stay on the device. Anyone can read files committed to a public repository.

## Run locally

1. Install Node.js 24 LTS. Download and extract this repository. Open PowerShell in the folder with package.json.
2. Run these commands once.

       npm.cmd ci
       Copy-Item .dev.vars.example .dev.vars
       node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"

3. Keep the generated password private. Paste it between the quotes for SITE_PASSWORD in .dev.vars. Save it in a password manager.
4. Run **npm.cmd run dev** and open http://127.0.0.1:8787.

## Deploy your copy

1. Create a Cloudflare account. In wrangler.jsonc choose a unique, unused Worker name. Keep your password outside site/.
2. Run these commands and approve Cloudflare login in your browser.

       npx.cmd wrangler login
       npx.cmd wrangler whoami
       npm.cmd run deploy

3. Open the printed workers.dev URL and sign in. On iPhone use Safari → Share → Add to Home Screen.

The deployment uploads .dev.vars as Worker secrets. Keep only SITE_PASSWORD there. Never commit passwords or progress backups. GitHub Pages cannot run the Worker login.

## Customize privately

Use site/plan.js for sample menus and site/items.js for groceries. Keep personal edits in a private copy. Only use trusted content because the planner renders meal text as HTML. Use Progress to export or restore personal records when switching browsers or addresses. Grocery checkmarks reset weekly and are separate from the backup.

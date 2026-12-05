# Sanity Studio trial

This is a standalone editor for the planned landing page. It does not yet connect to the Angular application or publish the website.

## Setup

1. Create a Sanity project with a public dataset using your own account at <https://www.sanity.io/manage>. Only public website content belongs in this dataset.
2. Use Node.js 22.18 or newer. From `docs/sanity-studio`, run `npm ci` to install this package's dependencies in each fresh checkout or worktree. On Windows PowerShell, use `npm.cmd ci` if execution policy blocks `npm.ps1`; use `npm.cmd` in place of `npm` for the other commands below as well.
3. Copy `.env.example` to `.env.local` and fill in the project ID and dataset name. These values are public configuration, not secrets. Never put tokens or credentials in `SANITY_STUDIO_` variables.
4. Run `npm run dev`, open the local address reported by the command, and sign in to Sanity. Add the Studio's origin to the project's CORS settings if prompted.
5. Open **Landing page**, enter content in both languages, upload images with bilingual alternative text, and publish. New documents start with cleaning at 5 PLN and flattening at 30 PLN; both can be edited.

The Studio requires a real Sanity project and editor access to save content. No account, dataset, deployment, or webhook is created by this repository. A deployed Studio requires an authorized hosting setup and appropriate CORS settings.

## Checks

After installing dependencies, run `npm run typecheck` and `npm test`. With the two Studio environment variables configured, `npm run build` builds the editor. Sanity's free plan has usage and permission limits; check <https://www.sanity.io/pricing> before use.

Website integration, build-time content validation, and deployment on publication remain planned work; publishing in the Studio does not currently change a website.

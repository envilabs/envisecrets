# Where things stand

What is true today and can't be seen from the code. Change this file when it stops being true, and delete what is finished. Keep it
under 80 lines. This repo is public: no private plans, no customer facts, no open security problems.

Last checked: 2027-01-01.

## What runs

- `main` goes live by itself after its tests pass: the API, the install script, and the website with its dashboard and docs.
- It all runs in Envi's own Cloudflare account. The database is Postgres at Neon.
- The CLI is released by a tag, apart from the rest.
- People sign in through Envi Auth, which is a private repo of its own. Self-hosted instances use a password file.

## The other products are other repos

Vault (`envilabs/envi-vault`), Authenticator (`envilabs/envi-authenticator`), Send (`envilabs/send`), Crypto (`envilabs/crypto`). Here you
only find their landing pages and docs.

## Traps

- **Old Vault code.** `web/app/(app)/vault/app`, and the files in `server/src` and `migrations/` that start with `vault`, are an earlier Vault. Don't build on them or copy them. Don't
  delete them without being asked.
- **Two sets of tokens with the same names.** `web/app/(app)/globals.css` is for the site, and the top of `web/app/(app)/dashboard/experiment.css` is for the dashboard.
  `web/app/docs/docs.css` has its own copy too. Use the names and don't copy values.
- **Old styles break today's rules.** `scripts/rules.json` lists them. Copy the structure of old CSS, not its colours and sizes.
- **Two modes.** Hosted has billing and Envi Auth. Self-hosted has neither. Many bugs come from checking only one.
- **Migrations are run by hand**, and the deploy stops until someone says they ran.
- **The CLI is older than the server on many computers.** Don't remove an endpoint or a field that a released CLI reads.
- **API tests share one database, `envi_bun_test`.** Two runs on the same computer break each other, even from two copies of the repo.
  If many unrelated tests fail, check that nothing else runs them, then run them again.
- **Envi Send doesn't take .env files.** Those belong to Envi Secrets.

## Unfinished

- The privacy and terms pages are drafts.
- Nobody outside Envi has audited the security. Say so wherever it matters, and never claim otherwise.
- GitHub sign-in is switched off until its keys are set.

# Envi: rules for agents

These rules are for every agent and every model. Follow them even when the request doesn't mention them.
If a rule and a request disagree, stop and ask.

Envi Secrets keeps people's passwords and API keys. A mistake here can expose them, so a small correct change
beats a large clever one.

## Never

1. Never print, log, commit or paste a secret value, an API key, a token or a `.env` file.
2. Never run anything against production: the database, a deploy, a release, payments, real email. Hand over the
   commands. Do it yourself only when the maintainer asks for that exact thing in this conversation.
3. Never commit or push unless asked. **A pull request by the maintainer merges itself when the tests pass, and then goes live.**
   Opening one is a release. Ask first.
4. Never edit a migration that is on `main`. Add a new one.
5. Never make a check pass by weakening it. Don't delete or skip a test, switch off a lint rule or a type, raise a
   number in `scripts/rules.json`, or edit the expected value to match wrong output.
6. Never write your own cryptography, and never change how values are locked, without being asked to.
7. Never add a package. Write the few lines yourself, or ask.
8. Never say something works when you didn't run it. Say "not checked".
9. Never add AI attribution to a commit or pull request. Never use emoji.

## How to work

1. Read the rows for your task in the table below, and only those files. When the task grows, for example a page that turns out to need
   an endpoint, read the rows for the new part before you write it, and put it first in your report.
2. Find the most similar thing in the repo and copy its shape. `.agent/recipes.md` names a good example for each job.
3. Write the test first. Run it and see it fail. Then write the code.
4. Change only what the task needs. Don't rename, reformat or tidy other code.
5. Run the checks for the folders you touched. Then run `make rules`.
6. Report: what changed, the test counts, what you didn't check, and every new endpoint or migration.

If the same check fails twice, stop changing things. Read the whole error, read the code it names, and say what you think
the cause is before the next try. After three failed tries, stop and report what you know.

## What to read

| Your task | Read first |
|---|---|
| Anything | `.agent/state.md`: what is true today, and the traps |
| A page, a component, CSS or words people see | `.agent/ui.md`, then the part of `docs/DESIGN.md` about it |
| An endpoint, a table, a page, a CLI command, a release | the steps in `.agent/recipes.md` |
| Any file in `server/src`, and anything about sign-in, keys, sharing, payments or who may see what | `.agent/security.md` |
| Writing code in a language you haven't used here | that language in `.agent/writing-code.md` |
| How the folders fit together, running it locally | `docs/GUIDELINES.md` |
| Next.js | `web/AGENTS.md`. This version differs from the one you remember |
| A bug you can't explain | `.agent/how-to-think.md` and `.agent/mistakes.md` |

## Checks

| You touched | Run |
|---|---|
| anything | `make rules` |
| `server/` or `migrations/` | `make test-api` |
| `web/` | `make test-web` |
| `cli/` | `make test-cli` |
| `install/` | `make test-install` |
| a route, a table, a service file or the deployment | `make diagram`, then `make test-api` |

`make test-api` needs a local Postgres. It builds its own database and never uses a real one. If it can't connect, say so.
Don't point it anywhere else.

## Changes that wait for a person

A pull request that touches sign-in, keys, encryption, payments, migrations, installers, GitHub workflows or these rules doesn't
merge itself. The list is in `.github/workflows/auto-merge.yml`. Say in the pull request which of these it touches and why.

## Always update together

- **Endpoint** added, removed or changed: `docs/ENDPOINTS.md` (method, path, middleware, input, what it does) and `make diagram`.
  Report it with the same facts.
- **Schema**: a new numbered file, the same change in `migrations/schema.sql`, and `make diagram`. Put the SQL in your report.
- **New file in `server/src/services/`, new Go package**: the first line says what it does, as `// ...` or `// Package x ...`.
  The diagram shows that sentence.
- **Deployment** (a service, domain, port or outside provider): the architecture part of `scripts/diagram.py` and `make diagram`.
- **`install/instance.sh` or `selfhost/`**: `web/app/docs/secrets/self-hosting`, and run `shellcheck` on both scripts.
- **Anything people would notice**: an entry at the top of `web/lib/changelog.ts` and of `CHANGELOG.md`, with today's date.
- **A design token or shared component**: `docs/DESIGN.md`.
- **Work left unfinished, or a new trap**: `.agent/state.md`.

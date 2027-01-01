# Recipes

Steps for common jobs, each with a real example to copy. Do the steps in order. Don't skip the test that must fail first.

## Add an endpoint

Example to copy: `POST /billing/redeem` (`server/src/routes/billing.ts`, `server/src/services/coupons.ts`, `server/test/coupons.test.ts`).

1. Write the test in `server/test/`, using `testDeps()`, `newUser()` and `call()` from `server/test/helpers.ts`. Cover: it works, the wrong person is
   refused, bad input is refused, and signed out gets 401. Run `cd server && bun test test/<file>`. It must fail.
2. Put the logic and SQL in a service in `server/src/services/`. Throw the errors from `server/src/errors.ts`.
3. Put the handler in `server/src/routes/`. It reads the input, calls the service and turns errors into status codes. Nothing else.
4. Add the route in `server/src/app.ts` beside its neighbours, with the right middleware.
5. Add the row to `docs/ENDPOINTS.md`. Run `make diagram`.
6. Run `make test-api` and `make rules`.
7. Report method, path, middleware, input and what it does. Say whether the action should appear in the audit log.

## Change the database

Example to copy: `migrations/054_coupons.sql`.

1. Take the next number in `migrations/`. Start the file with a comment: what it's for, and whether it's safe while the API is live.
2. Write it so it can run twice: `IF NOT EXISTS`. No `BEGIN`, `COMMIT` or `CONCURRENTLY`.
3. The old code keeps running while yours goes live. Add columns as nullable or with a default. Never rename or drop something in
   the same release that stops using it.
4. Make the same change in `migrations/schema.sql`. Run `make diagram`, then `make test-api`.
5. Don't run it on a real database. Put the SQL in your report, and this order:
   run the SQL, merge, then start the Deploy workflow by hand with "migrated" ticked. The deploy stops by itself when `migrations/` changed.

## Add or change a dashboard page

Example to copy: `web/app/(app)/dashboard/billing/coupon-form.tsx` for a form.

1. Read `.agent/ui.md`. Open the nearest page and copy its structure.
2. Get data with `web/lib/server-api.ts` on the server, or `api()` in the browser.
3. Build loading, empty, error, busy and not-allowed states.
4. Put styles in the existing CSS file of that area. `web/app/(app)/ui-fixes/index.css` lists the areas.
5. Test what people see and do, next to the component (`web/app/(app)/dashboard/overview.test.tsx` is an example).
6. Run `make test-web` and `make rules`. Look at it at 390px and 1440px, light and dark.

## Add a CLI command

Example to copy: `cli/internal/cli/create.go`.

1. Check in `cli/internal/cli/app.go` that the name and its flags aren't taken.
2. Write the test with a fake API, as in `cli/internal/cli/origin_test.go`.
3. Take input and output as parameters, so a test can pass its own.
4. Every error ends with the command that fixes it.
5. Update `help()` in `cli/internal/cli/app.go` and `web/app/docs/secrets/cli/page.mdx`. Copy real output into the docs.
6. Run `gofmt`, then `make test-cli`. Try it with a scratch `ENVI_CONFIG_DIR`, never the maintainer's own.

## Fix a bug

1. Make it happen. Write down the exact input and what you saw.
2. Write a test that fails because of the bug, not because of a typo in the test.
3. Find the cause. Search for every caller and every copy of the same mistake.
4. Fix the cause in one place. Don't add a check that only hides it.
5. Run the checks. Add a changelog entry if people could have met the bug.

## Write docs

Pages are in `web/app/docs/`, and `web/lib/docs-nav.ts` lists them. Run every command you show and copy its output. Use made-up
names and values. Docs describe what works today, never what is planned.

## Ship

Only when asked, each time.

1. Commit on a branch. The message says what changed, in plain words: `fix(web): keep pages working while a deploy spreads`.
2. Open the pull request. It merges itself and goes live when the tests pass, unless it waits for a person.
3. A CLI release is a tag: `make release-patch` from a clean `main`.

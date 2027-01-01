# Security rules

Read this before you touch sign-in, keys, sharing, secrets, agents or payments. These changes wait for a person to review them.

## What we promise

People lock their secrets on their own device. Our servers store locked values. Any change that lets the server read more than it
can today breaks that promise. Stop and ask, even when it makes a feature easier.

## Who may do what

- Every route that isn't public starts with `signedIn`. `docs/ENDPOINTS.md` names the middleware, and a test compares the two.
- Signed in is not the same as allowed. Check in the service that **this person** may touch **this row**.
- Answer 404, not 403, when the person shouldn't know that the thing exists.
- Check and write in one transaction when two people could do it together. Claim one-time things with a single `UPDATE ... WHERE unused RETURNING`.
  `redeemCoupon` in `server/src/services/coupons.ts` shows how.
- Hiding a button is not a permission check. The server refuses too.

For each new route write these tests: it works for the right person, another workspace's member gets refused, a signed-out person gets
401, and a refused request changed nothing in the database.

## Input

- Values go into SQL as `$1`, `$2`. Never inside `${ }`.
- Check type, length and format on the server. A wrong id is a 404 or 400, not a Postgres error.
- Limit how often: `throttled()` on anything that guesses, sends email or costs money.
- Escape what people typed before it goes into an email (`escapeHtml`).
- Redirect only to addresses that `web/lib/safe-next.ts` accepts.

## Secrets in our own code

- Never in a URL, a log, an error message, an analytics event or a test snapshot.
- New setting: add it to `server/src/config.ts` and report its name and where it must be set. Never its value.
- Random values come from `crypto.getRandomValues`, never `Math.random`.
- Compare codes and signatures in constant time, with the helper the file already uses.

## Encryption

- Use `@envilabs/crypto` and the code in `server/src/envelope.ts`, `web/lib` and `cli/internal/cli/envelope.go`. Never invent a format.
- The server, the web app and the CLI must read the same bytes. A change to one is a change to all three, and to old values that
  are already stored.
- Never delete an old way of reading values while stored values may still need it.
- `docs/CRYPTO.md` describes what runs today.

## Payments

- Money is whole numbers in the smallest unit, never a decimal.
- The price and the amount come from the server, never from the browser.
- A webhook can arrive twice, late or out of order. Check its signature first, then make the second one do nothing.

## If you find a hole

Don't write it in an issue, a commit, a pull request or a file in this repo. All of them are public. Tell the maintainer in the conversation.

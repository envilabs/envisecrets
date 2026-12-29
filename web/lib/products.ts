import { AUTHENTICATOR_URL, CLOUD_URL, SEND_URL, VAULT_URL } from "./site";

// The products on the home page, in the header and in the footer. `href` is the one landing page of each. `url` opens
// the service itself, which never shows a landing page of its own. `job` is what someone comes
// for, and `start` the button that gets them going.
export const PRODUCTS = [
  { id: "vault", name: "Vault", href: "/vault", url: VAULT_URL, job: "Keep your passwords", start: { label: "Open Vault", href: VAULT_URL }, live: true },
  { id: "authenticator", name: "Authenticator", href: "/authenticator", url: AUTHENTICATOR_URL, job: "Get your sign-in codes", start: { label: "Get the app", href: "/authenticator#get" }, live: true },
  { id: "send", name: "Send", href: "/send", url: SEND_URL, job: "Share something secret", start: { label: "Send something", href: SEND_URL }, live: true },
  { id: "secrets", name: "Secrets", href: "/secrets", url: `${CLOUD_URL}/auth`, job: "Give agents your keys", start: { label: "Start free", href: `${CLOUD_URL}/auth` }, live: true },
] as const;

export type ProductId = (typeof PRODUCTS)[number]["id"];
export const productOf = (id: ProductId) => PRODUCTS.find((p) => p.id === id)!;

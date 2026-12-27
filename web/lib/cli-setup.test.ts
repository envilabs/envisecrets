import { expect, test } from "bun:test";
import { cliSetup } from "./cli-setup";
import { INSTALL_CLI } from "./site";

test("Envi Cloud signs in without an address", () => {
  expect(cliSetup({ sign_in: "email" }).signIn).toBe("envi auth");
});

test("a self-hosted instance signs in to its own API", () => {
  expect(cliSetup({ sign_in: "password", api_url: "https://api.envi.example.com" })).toEqual({ install: INSTALL_CLI, signIn: "envi auth --url https://api.envi.example.com", known: true });
});

test("a self-hosted instance that hasn't said its API address never falls back to Envi Cloud", () => {
  for (const api_url of [undefined, "", "not a url", "javascript:alert(1)"]) {
    expect(cliSetup({ sign_in: "password", api_url })).toEqual({ install: INSTALL_CLI, signIn: "envi auth --url https://your-api-address", known: false });
  }
});

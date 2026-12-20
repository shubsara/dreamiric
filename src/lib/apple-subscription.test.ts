import { execFileSync } from "node:child_process";
import { sign } from "node:crypto";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";

import appConfig from "../../expo/app.json";
import { AppleSignatureError, verifyAppleJws } from "./apple-jws.server";
import { APPLE_BUNDLE_ID, APPLE_PRO_PRODUCTS, subscriptionFromAppleTransaction } from "./apple-subscription";

const USER = "3a3eb5fd-5cfb-4757-9455-d4f9e3483898";
const OTHER = "11111111-2222-4333-8444-555555555555";
const EXPIRES = Date.parse("2027-01-20T10:00:00Z");

const transaction = (changes: Record<string, unknown> = {}) => ({
  bundleId: APPLE_BUNDLE_ID,
  productId: "dreamiric_pro_monthly",
  type: "Auto-Renewable Subscription",
  originalTransactionId: "2000000123456789",
  expiresDate: EXPIRES,
  appAccountToken: USER,
  environment: "Sandbox",
  price: 99000,
  currency: "INR",
  ...changes,
});

describe("what an App Store transaction grants", () => {
  it("sells the monthly and the annual plan", () => {
    expect(APPLE_PRO_PRODUCTS).toEqual({ dreamiric_pro_monthly: "monthly", dreamiric_pro_annual: "annual" });
  });
  it("expects the phone app's own bundle identifier", () => {
    expect(APPLE_BUNDLE_ID).toBe(appConfig.expo.ios.bundleIdentifier);
  });
  it("grants the buyer Pro until the subscription's end date", () => {
    const result = subscriptionFromAppleTransaction(transaction(), USER);
    expect(result).toEqual({
      ok: true,
      row: {
        user_id: USER,
        plan: "monthly",
        status: "active",
        expires_at: "2027-01-20T10:00:00.000Z",
        amount: 9900,
        currency: "INR",
        provider: "apple",
        apple_original_transaction_id: "2000000123456789",
        apple_product_id: "dreamiric_pro_monthly",
        apple_environment: "Sandbox",
      },
    });
  });
  it("grants the annual plan for the annual product", () => {
    const result = subscriptionFromAppleTransaction(transaction({ productId: "dreamiric_pro_annual" }), USER);
    expect(result.ok && result.row.plan).toBe("annual");
  });
  it("refuses a purchase made for another Dreamiric account", () => {
    expect(subscriptionFromAppleTransaction(transaction({ appAccountToken: OTHER }), USER)).toEqual({
      ok: false,
      reason: "other-account",
    });
  });
  it("refuses another app's purchase, an unknown product and a one-off purchase", () => {
    expect(subscriptionFromAppleTransaction(transaction({ bundleId: "com.someone.else" }), USER)).toMatchObject({ reason: "wrong-app" });
    expect(subscriptionFromAppleTransaction(transaction({ productId: "coins_100" }), USER)).toMatchObject({ reason: "unknown-product" });
    expect(subscriptionFromAppleTransaction(transaction({ type: "Consumable" }), USER)).toMatchObject({ reason: "not-a-subscription" });
  });
  it("takes Pro away when Apple refunds the purchase", () => {
    const result = subscriptionFromAppleTransaction(transaction({ revocationDate: EXPIRES - 1000 }), USER);
    expect(result.ok && result.row.status).toBe("revoked");
  });
  it("credits a notification from Apple to the account named in the purchase, and to nobody without one", () => {
    const named = subscriptionFromAppleTransaction(transaction({ appAccountToken: USER.toUpperCase() }), null);
    expect(named.ok && named.row.user_id).toBe(USER);
    expect(subscriptionFromAppleTransaction(transaction({ appAccountToken: undefined }), null)).toEqual({ ok: false, reason: "no-owner" });
  });
});

describe("checking that a transaction is signed by Apple", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "apple-chain-"));
  const file = (name: string) => path.join(dir, name);
  const openssl = (...args: string[]) => execFileSync("openssl", args, { stdio: "pipe" });
  const der = (name: string) => readFileSync(file(name)).toString("base64");
  const b64 = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
  let root = "";

  // A stand-in for Apple's chain: root -> intermediate -> signing certificate, with Apple's markers.
  function issue(name: string, issuer: string, curve: string, extensions: string) {
    openssl("ecparam", "-name", curve, "-genkey", "-noout", "-out", file(`${name}.key`));
    openssl("req", "-new", "-key", file(`${name}.key`), "-subj", `/CN=${name}`, "-out", file(`${name}.csr`));
    writeFileSync(file(`${name}.ext`), extensions);
    openssl(
      "x509", "-req", "-in", file(`${name}.csr`), "-CA", file(`${issuer}.pem`), "-CAkey", file(`${issuer}.key`),
      "-CAcreateserial", "-days", "30", "-sha384", "-extfile", file(`${name}.ext`), "-outform", "der", "-out", file(`${name}.der`),
    );
    openssl("x509", "-inform", "der", "-in", file(`${name}.der`), "-out", file(`${name}.pem`));
  }

  function signed(payload: unknown, chain: string[], key = "leaf") {
    const body = `${b64({ alg: "ES256", x5c: chain })}.${b64(payload)}`;
    const signature = sign("sha256", Buffer.from(body), { key: readFileSync(file(`${key}.key`), "utf8"), dsaEncoding: "ieee-p1363" });
    return `${body}.${signature.toString("base64url")}`;
  }

  beforeAll(() => {
    openssl("ecparam", "-name", "secp384r1", "-genkey", "-noout", "-out", file("root.key"));
    openssl("req", "-x509", "-new", "-key", file("root.key"), "-sha384", "-days", "30", "-subj", "/CN=root", "-out", file("root.pem"));
    openssl("x509", "-in", file("root.pem"), "-outform", "der", "-out", file("root.der"));
    issue("intermediate", "root", "secp384r1", "basicConstraints=critical,CA:TRUE\n1.2.840.113635.100.6.2.1=DER:0500\n");
    issue("leaf", "intermediate", "prime256v1", "1.2.840.113635.100.6.11.1=DER:0500\n");
    issue("plain", "intermediate", "prime256v1", "basicConstraints=CA:FALSE\n");
    root = der("root.der");
  });

  it("reads a transaction signed through the trusted chain", async () => {
    const jws = signed(transaction(), [der("leaf.der"), der("intermediate.der"), root]);
    await expect(verifyAppleJws(jws, { trustedRoots: [root] })).resolves.toMatchObject({ productId: "dreamiric_pro_monthly" });
  });
  it("refuses the same chain when it does not end at Apple's root", async () => {
    const jws = signed(transaction(), [der("leaf.der"), der("intermediate.der"), root]);
    await expect(verifyAppleJws(jws)).rejects.toBeInstanceOf(AppleSignatureError);
  });
  it("refuses a transaction whose content was changed after signing", async () => {
    const [header, , signature] = signed(transaction(), [der("leaf.der"), der("intermediate.der"), root]).split(".");
    const forged = `${header}.${b64(transaction({ expiresDate: EXPIRES + 1e12 }))}.${signature}`;
    await expect(verifyAppleJws(forged, { trustedRoots: [root] })).rejects.toBeInstanceOf(AppleSignatureError);
  });
  it("refuses a certificate that was not issued for App Store signing", async () => {
    const jws = signed(transaction(), [der("plain.der"), der("intermediate.der"), root], "plain");
    await expect(verifyAppleJws(jws, { trustedRoots: [root] })).rejects.toBeInstanceOf(AppleSignatureError);
  });
  it("refuses a self-signed transaction and plain text", async () => {
    const jws = signed(transaction(), [root, root, root], "root");
    await expect(verifyAppleJws(jws, { trustedRoots: [root] })).rejects.toBeInstanceOf(AppleSignatureError);
    await expect(verifyAppleJws("not-a-transaction")).rejects.toBeInstanceOf(AppleSignatureError);
  });
});

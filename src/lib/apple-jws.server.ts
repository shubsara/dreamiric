import { webcrypto, X509Certificate } from "node:crypto";

// Checks that a signed message (a StoreKit transaction or an App Store server notification) really comes from Apple:
// the certificate chain it carries must lead to Apple's root certificate, and its signature must match.

/** Apple Root CA - G3 (SHA-256 63:34:3A:BF…3E:91:79), from https://www.apple.com/certificateauthority/, valid until 2039. */
export const APPLE_ROOT_CA_G3 =
  "MIICQzCCAcmgAwIBAgIILcX8iNLFS5UwCgYIKoZIzj0EAwMwZzEbMBkGA1UEAwwSQXBwbGUgUm9vdCBDQSAtIEczMSYwJAYDVQQLDB1BcHBsZSBDZXJ0aWZpY2F0aW9uIEF1dGhvcml0eTETMBEGA1UECgwKQXBwbGUgSW5jLjELMAkGA1UEBhMCVVMwHhcNMTQwNDMwMTgxOTA2WhcNMzkwNDMwMTgxOTA2WjBnMRswGQYDVQQDDBJBcHBsZSBSb290IENBIC0gRzMxJjAkBgNVBAsMHUFwcGxlIENlcnRpZmljYXRpb24gQXV0aG9yaXR5MRMwEQYDVQQKDApBcHBsZSBJbmMuMQswCQYDVQQGEwJVUzB2MBAGByqGSM49AgEGBSuBBAAiA2IABJjpLz1AcqTtkyJygRMc3RCV8cWjTnHcFBbZDuWmBSp3ZHtfTjjTuxxEtX/1H7YyYl3J6YRbTzBPEVoA/VhYDKX1DyxNB0cTddqXl5dvMVztK517IDvYuVTZXpmkOlEKMaNCMEAwHQYDVR0OBBYEFLuw3qFYM4iapIqZ3r6966/ayySrMA8GA1UdEwEB/wQFMAMBAf8wDgYDVR0PAQH/BAQDAgEGMAoGCCqGSM49BAMDA2gAMGUCMQCD6cHEFl4aXTQY2e3v9GwOAEZLuN+yRhHFD/3meoyhpmvOwgPUnPWTxnS4at+qIxUCMG1mihDK1A3UT82NQz60imOlM27jbdoXt2QfyFMm+YhidDkLF1vLUagM6BgD56KyKA==";

// Markers Apple puts in its certificates: 1.2.840.113635.100.6.11.1 on the signing certificate,
// 1.2.840.113635.100.6.2.1 on the intermediate that issued it (DER-encoded object identifiers).
const SIGNING_MARKER = Buffer.from("060a2a864886f76364060b01", "hex");
const INTERMEDIATE_MARKER = Buffer.from("060a2a864886f76364060201", "hex");

export class AppleSignatureError extends Error {
  constructor(reason: string) {
    super(`Apple signature rejected: ${reason}`);
    this.name = "AppleSignatureError";
  }
}

function decodeJson(part: string): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(Buffer.from(part, "base64url").toString("utf8"));
    if (value && typeof value === "object" && !Array.isArray(value)) return value as Record<string, unknown>;
  } catch {
    // falls through to the rejection below
  }
  throw new AppleSignatureError("unreadable content");
}

/**
 * Returns the content of a message signed by Apple, or throws AppleSignatureError.
 * `trustedRoots` (base64 DER) replaces Apple's root certificate in tests only.
 */
export async function verifyAppleJws(
  jws: string,
  options: { now?: Date; trustedRoots?: string[] } = {},
): Promise<Record<string, unknown>> {
  const parts = jws.split(".");
  if (parts.length !== 3) throw new AppleSignatureError("not a signed message");
  const [headerPart, payloadPart, signaturePart] = parts as [string, string, string];
  const header = decodeJson(headerPart);
  const chain = header["x5c"];
  if (header["alg"] !== "ES256") throw new AppleSignatureError("unexpected algorithm");
  if (!Array.isArray(chain) || chain.length !== 3 || !chain.every((item) => typeof item === "string")) {
    throw new AppleSignatureError("missing certificate chain");
  }

  let certificates: X509Certificate[];
  try {
    certificates = (chain as string[]).map((item) => new X509Certificate(Buffer.from(item, "base64")));
  } catch {
    throw new AppleSignatureError("unreadable certificate");
  }
  const [leaf, intermediate, root] = certificates as [X509Certificate, X509Certificate, X509Certificate];

  const trustedRoots = options.trustedRoots ?? [APPLE_ROOT_CA_G3];
  if (!trustedRoots.includes(Buffer.from(root.raw).toString("base64"))) throw new AppleSignatureError("unknown root");
  if (!intermediate.verify(root.publicKey) || !leaf.verify(intermediate.publicKey)) {
    throw new AppleSignatureError("broken certificate chain");
  }
  if (!intermediate.ca) throw new AppleSignatureError("intermediate is not an authority");
  if (!Buffer.from(leaf.raw).includes(SIGNING_MARKER) || !Buffer.from(intermediate.raw).includes(INTERMEDIATE_MARKER)) {
    throw new AppleSignatureError("certificate not issued for App Store signing");
  }

  let valid = false;
  try {
    const key = await webcrypto.subtle.importKey(
      "spki",
      leaf.publicKey.export({ type: "spki", format: "der" }),
      { name: "ECDSA", namedCurve: "P-256" },
      false,
      ["verify"],
    );
    valid = await webcrypto.subtle.verify(
      { name: "ECDSA", hash: "SHA-256" },
      key,
      Buffer.from(signaturePart, "base64url"),
      Buffer.from(`${headerPart}.${payloadPart}`, "utf8"),
    );
  } catch {
    valid = false;
  }
  if (!valid) throw new AppleSignatureError("signature does not match");

  const payload = decodeJson(payloadPart);
  // A transaction stays valid after its signing certificate rotates, so the certificates are judged at signing time.
  const signedDate = payload["signedDate"];
  const at = typeof signedDate === "number" ? signedDate : (options.now ?? new Date()).getTime();
  for (const certificate of certificates) {
    if (at < Date.parse(certificate.validFrom) || at > Date.parse(certificate.validTo)) {
      throw new AppleSignatureError("certificate not valid at signing time");
    }
  }
  return payload;
}

import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export function createRandomToken(byteLength = 32): string {
  if (!Number.isInteger(byteLength) || byteLength < 16 || byteLength > 128) {
    throw new RangeError("Token length must be an integer between 16 and 128 bytes");
  }

  return randomBytes(byteLength).toString("base64url");
}

export function createSha256(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

export function constantTimeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left, "utf8");
  const rightBuffer = Buffer.from(right, "utf8");

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}

export function verifySha256(value: string, expectedHash: string): boolean {
  const actualHash = createSha256(value);

  if (!/^[a-f0-9]{64}$/i.test(expectedHash)) {
    return false;
  }

  return constantTimeEqual(actualHash, expectedHash.toLowerCase());
}
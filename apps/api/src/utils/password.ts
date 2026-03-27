import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password: string, storedHash: string) {
  const [algorithm, salt, originalHash] = storedHash.split("$");

  if (algorithm !== "scrypt" || !salt || !originalHash) {
    return false;
  }

  const hashedBuffer = Buffer.from(originalHash, "hex");
  const comparisonBuffer = scryptSync(password, salt, hashedBuffer.length);

  return timingSafeEqual(hashedBuffer, comparisonBuffer);
}

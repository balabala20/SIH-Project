import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

export async function comparePasswords(supplied: string, stored: string) {
  console.log("Comparing passwords:");
  console.log("Supplied password (first 5 chars):", supplied.substring(0, 5));
  console.log("Stored hash (first 5 chars):", stored.substring(0, 5));
  // a defensicve check to ensure the stored password is in the expected format
  if (!stored || !stored.includes(".")) {
    console.log("Stored password format invalid.");
    return false;
  }
  const [hashed, salt] = stored.split(".");
  // another defensive check to ensure the salt is not undefined
  if (!salt) {
    console.log("Salt is missing.");
    return false;
  }
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  // check for length equality to prevent timing attacks
  if (hashedBuf.length !== suppliedBuf.length) {
    console.log("Hashed buffer length mismatch.");
    return false;
  }
  const result = timingSafeEqual(hashedBuf, suppliedBuf);
  console.log("Timing safe equal result:", result);
  return result;
}

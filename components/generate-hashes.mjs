/**
 * Generate Password Hashes
 * Run this script to generate hashed versions of your default passwords
 * Usage: node generate-hashes.mjs
 */

const PBKDF2_ITERATIONS = 100000;
const HASH_ALGORITHM = "SHA-256";
const KEY_LENGTH = 256;

async function hashPassword(password, salt) {
  const encoder = new TextEncoder();
  const passwordBuffer = encoder.encode(password);
  const saltBuffer = encoder.encode(salt);

  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    passwordBuffer,
    { name: "PBKDF2" },
    false,
    ["deriveBits"]
  );

  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: saltBuffer,
      iterations: PBKDF2_ITERATIONS,
      hash: HASH_ALGORITHM,
    },
    keyMaterial,
    KEY_LENGTH
  );

  return Array.from(new Uint8Array(derivedBits))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function generateHashes() {
  console.log("Generating password hashes...\n");

  const passwords = {
    admin: { password: "1123581321", salt: "admin" },
    groupLeader: { password: "300200100", salt: "groupLeader" },
    leaders: { password: "100200300", salt: "leaders" },
  };

  for (const [role, { password, salt }] of Object.entries(passwords)) {
    const hash = await hashPassword(password, salt);
    console.log(`${role}:`);
    console.log(`  Password: ${password}`);
    console.log(`  Salt: ${salt}`);
    console.log(`  Hash: ${hash}`);
    console.log("");
  }

  console.log("\nCopy these hashes to your DEFAULT_PASSWORD_HASHES constant:");
  console.log("\nexport const DEFAULT_PASSWORD_HASHES = {");

  for (const [role, { password, salt }] of Object.entries(passwords)) {
    const hash = await hashPassword(password, salt);
    console.log(`  ${role}: '${hash}',`);
  }

  console.log("} as const;");
}

generateHashes().catch(console.error);

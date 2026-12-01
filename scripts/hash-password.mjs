// Generates the value for ADMIN_PASSWORD_HASH.
//
//   npm run hash-password            (prompts, input hidden)
//   npm run hash-password -- "pw"    (pass it directly)
//
// Format: scrypt:N:r:p:salt:hash  (base64url, colon-separated — no "$" so it
// survives .env files and Vercel's dashboard unchanged). Must match lib/auth.ts.
import { randomBytes, scryptSync } from "node:crypto";
import readline from "node:readline";

const N = 16384, r = 8, p = 1, KEYLEN = 64;

function hash(password) {
  const salt = randomBytes(16);
  const derived = scryptSync(password, salt, KEYLEN, { N, r, p });
  return ["scrypt", N, r, p, salt.toString("base64url"), derived.toString("base64url")].join(":");
}

function promptHidden(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    const write = rl._writeToOutput;
    rl.question(question, (answer) => {
      rl._writeToOutput = write;
      rl.close();
      process.stdout.write("\n");
      resolve(answer);
    });
    // Hide what's typed (but still show the prompt itself).
    rl._writeToOutput = (str) => {
      if (str.startsWith(question)) write.call(rl, str);
    };
  });
}

let password = process.argv[2];
if (!password) password = await promptHidden("New admin password (min 10 characters): ");

if (!password || password.length < 10) {
  console.error("Password must be at least 10 characters.");
  process.exit(1);
}

console.log("\nAdd this to your environment variables:\n");
console.log(`ADMIN_PASSWORD_HASH=${hash(password)}\n`);

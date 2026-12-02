// Creates the ADMIN_PASSWORD_HASH value for your .env file.
//
//   npm run admin:hash
//
// You'll be asked for the password twice (input is hidden). Paste the printed
// line into .env (or your host's environment settings) and restart the app.
import { randomBytes, scrypt } from "node:crypto";
import readline from "node:readline";

const N = 2 ** 15;
const r = 8;
const p = 1;

function ask(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    // Hide typed characters.
    rl._writeToOutput = (text) => {
      if (text.includes(question)) rl.output.write(text);
      else rl.output.write("*".repeat(text.length ? 1 : 0));
    };
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write("\n");
      resolve(answer);
    });
  });
}

const fromArg = process.argv[2];
let password = fromArg;
if (!password) {
  if (!process.stdin.isTTY) {
    console.error("Run this in an interactive terminal, or pass the password as an argument.");
    process.exit(1);
  }
  password = await ask("New admin password: ");
  const again = await ask("Repeat password:    ");
  if (password !== again) {
    console.error("Passwords did not match.");
    process.exit(1);
  }
}

if (password.length < 10) {
  console.error("Use at least 10 characters (a short passphrase is ideal).");
  process.exit(1);
}

const salt = randomBytes(16);
const hash = await new Promise((resolve, reject) =>
  scrypt(password.normalize("NFKC"), salt, 32, { N, r, p, maxmem: 256 * 1024 * 1024 }, (err, key) => (err ? reject(err) : resolve(key))),
);

console.log("\nAdd this line to your .env file:\n");
console.log(`ADMIN_PASSWORD_HASH=scrypt:${N}:${r}:${p}:${salt.toString("base64url")}:${hash.toString("base64url")}\n`);

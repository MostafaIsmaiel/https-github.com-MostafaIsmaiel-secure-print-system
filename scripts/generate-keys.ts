import { generateKeyPair } from "../src/security/signer.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const { privateKey, publicKey } = generateKeyPair();

console.log("✅ Keys generated successfully!\n");

// Save keys to files
const keysDir = path.join(__dirname, "..", "keys");
if (!fs.existsSync(keysDir)) {
    fs.mkdirSync(keysDir);
}

fs.writeFileSync(path.join(keysDir, "private.pem"), privateKey);
fs.writeFileSync(path.join(keysDir, "public.pem"), publicKey);

console.log("Keys saved to:");
console.log("  - keys/private.pem");
console.log("  - keys/public.pem");
console.log("\n🔐 Server is now ready to sign and verify documents!");

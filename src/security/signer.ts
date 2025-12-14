import crypto from "crypto";

// مؤقت: مفتاح خاص لكل موظف (بديل YubiKey)
export function signPayload(payload: string, privateKey: string): string {
    const sign = crypto.createSign("SHA256");
    sign.update(payload);
    sign.end();
    return sign.sign(
        {
            key: privateKey,
            format: "pem",
            type: "pkcs8",
        },
        "base64",
    );
}

export function verifySignature(
    payload: string,
    signature: string,
    publicKey: string,
): boolean {
    const verify = crypto.createVerify("SHA256");
    verify.update(payload);
    verify.end();
    return verify.verify(
        {
            key: publicKey,
            format: "pem",
            type: "spki",
        },
        signature,
        "base64",
    );
}

// Generate a key pair for testing/development
export function generateKeyPair(): {
    privateKey: string;
    publicKey: string;
} {
    const { privateKey, publicKey } = crypto.generateKeyPairSync("rsa", {
        modulusLength: 2048,
        publicKeyEncoding: {
            type: "spki",
            format: "pem",
        },
        privateKeyEncoding: {
            type: "pkcs8",
            format: "pem",
        },
    });
    return { privateKey, publicKey };
}

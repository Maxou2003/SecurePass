// --- WebCrypto helpers (AES-GCM + PBKDF2) ---
const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

// Derive a CryptoKey from a master password + salt (PBKDF2 → AES-GCM key)
export async function deriveKey(masterPassword, saltBytes) {
    const baseKey = await crypto.subtle.importKey(
        "raw",
        textEncoder.encode(masterPassword),
        "PBKDF2",
        false,
        ["deriveKey"]
    );
    return crypto.subtle.deriveKey(
        {
            name: "PBKDF2",
            salt: saltBytes,
            iterations: 210000,
            hash: "SHA-256"
        },
        baseKey,
        { name: "AES-GCM", length: 256 },
        false,
        ["encrypt", "decrypt"]
    );
}

// Encrypt a string; returns { iv(Base64), ct(Base64) }
export async function encryptString(key, plaintext) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const enc = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        key,
        textEncoder.encode(plaintext)
    );
    return {
        iv: btoa(String.fromCharCode(...iv)),
        ct: btoa(String.fromCharCode(...new Uint8Array(enc)))
    };
}

// Decrypt from { iv, ct } (both Base64 strings)
export async function decryptString(key, payload) {
    const iv = Uint8Array.from(atob(payload.iv), c => c.charCodeAt(0));
    const ct = Uint8Array.from(atob(payload.ct), c => c.charCodeAt(0));
    const dec = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv },
        key,
        ct
    );
    return textDecoder.decode(dec);
}

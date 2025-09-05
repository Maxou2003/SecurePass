// Abstractions de stockage chiffré pour chrome.storage.local
import { deriveKey, encryptString, decryptString } from "./crypto.js";

// Clé dérivée (gardée en mémoire dans le service worker)
let _key = null;

// Initialise/charge le sel; dérive la clé depuis masterPassword
export async function unlockWithPassword(masterPassword) {
    const { __salt } = await chrome.storage.local.get("__salt");
    let saltBytes;

    if (__salt) {
        saltBytes = Uint8Array.from(atob(__salt), c => c.charCodeAt(0));
    } else {
        saltBytes = crypto.getRandomValues(new Uint8Array(16));
        await chrome.storage.local.set({ "__salt": btoa(String.fromCharCode(...saltBytes)) });
    }
    _key = await deriveKey(masterPassword, saltBytes);
    return true;
}

export function isUnlocked() {
    return !!_key;
}

export async function saveAccount({ id, siteName, domain, username, password }) {
    console.log("Saving account:", { id, siteName, domain, username, password });
    // A REMETTRE, JUSTE POUR TEST
    // if (!_key) throw new Error("Locked");
    const { accounts = [] } = await chrome.storage.local.get("accounts");

    // A REMETTRE, JUSTE POUR TEST
    // const encPassword = await encryptString(_key, password);
    // const encUsername = await encryptString(_key, username);

    // A ENLEVER, JUSTE POUR TEST
    const encPassword = password;
    const encUsername = username;


    const newItem = {
        id, siteName, domain,
        username: encUsername,
        password: encPassword,
    };

    const idx = accounts.findIndex(a => a.id === id);
    if (idx >= 0) accounts[idx] = newItem;
    else accounts.push(newItem);

    await chrome.storage.local.set({ accounts });
    return newItem;
}

// Liste "sécurisée" (sans mots de passe/username en clair)
export async function listAccounts() {
    const { accounts = [] } = await chrome.storage.local.get("accounts");
    return accounts.map(a => ({
        id: a.id,
        siteName: a.siteName,
        domain: a.domain,
        username: a.username, // En clair pour l'affichage
    }));
}

// Récupère les secrets pour un item (décryptés)
export async function getAccount(id) {
    if (!_key) throw new Error("Locked");
    const { accounts = [] } = await chrome.storage.local.get("accounts");
    const item = accounts.find(a => a.id === id);
    if (!item) return null;

    const username = await decryptString(_key, item.usernameEnc);
    const password = await decryptString(_key, item.passwordEnc);
    return { username, password };
}

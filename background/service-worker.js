import { unlockWithPassword, isUnlocked, saveAccount, listAccounts, getAccount } from "../lib/storage.js";

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    console.log("Received message:", msg);
    (async () => {
        try {
            switch (msg.action) {
                case "getPassword": {
                    const account = await getAccount(msg.data.id);
                    if (account) {
                        sendResponse({ ok: true, password: account.password });
                    } else {
                        sendResponse({ ok: false, error: "Account not found" });
                    }
                    break;
                }
                case "addAccount": {
                    const id = crypto.randomUUID();
                    const account = {
                        id,
                        siteName: msg.data.siteName,
                        domain: msg.data.domain || "",
                        username: msg.data.username || "",
                        password: msg.data.password
                    };
                    const created = await saveAccount(account);
                    sendResponse({ ok: true, account: { id: created.id } });
                    break;
                }
                case "listAccounts": {
                    const items = await listAccounts();
                    console.log("Listed accounts:", items);
                    sendResponse({ ok: true, items });
                    break;
                }
                case "getSecretsBySite": {
                    const secrets = await getSecretsBySite(msg.data.siteName);
                    sendResponse({ ok: !!secrets, secrets });
                    break;
                }
                default:
                    sendResponse({ ok: false, error: "Unknown action" });
            }
        } catch (e) {
            console.error(e, "Error handling message");
            sendResponse({ ok: false, error: e.message });
        }
    })();
    return true;
});
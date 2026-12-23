/**
 * E2EE Crypto Utilities using Web Crypto API
 * Browser-only module — all functions must be called from client components only.
 */

const KEY_STORE_NAME = 'e2ee-keys';
const DB_NAME = 'DesAICryptoDB';
const PRIVATE_KEY_ALIAS = 'my-private-key';

// ─── IndexedDB helpers ────────────────────────────────────────────────────────

function openDB(): Promise<IDBDatabase> {
    return new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, 1);
        request.onupgradeneeded = () => {
            request.result.createObjectStore(KEY_STORE_NAME);
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

// ─── Key generation & storage ─────────────────────────────────────────────────

export async function generateKeyPair(): Promise<{ publicKey: string }> {
    const keyPair = await crypto.subtle.generateKey(
        {
            name: 'RSA-OAEP',
            modulusLength: 2048,
            publicExponent: new Uint8Array([1, 0, 1]),
            hash: 'SHA-256',
        },
        true,
        ['encrypt', 'decrypt']
    );

    const publicKeyJWK = await crypto.subtle.exportKey('jwk', keyPair.publicKey);

    // Persist private key in IndexedDB
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(KEY_STORE_NAME, 'readwrite');
        const req = tx.objectStore(KEY_STORE_NAME).put(keyPair.privateKey, PRIVATE_KEY_ALIAS);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
    });

    return { publicKey: JSON.stringify(publicKeyJWK) };
}

export async function getPrivateKey(): Promise<CryptoKey | undefined> {
    const db = await openDB();
    return new Promise<CryptoKey | undefined>((resolve, reject) => {
        const tx = db.transaction(KEY_STORE_NAME, 'readonly');
        const req = tx.objectStore(KEY_STORE_NAME).get(PRIVATE_KEY_ALIAS);
        req.onsuccess = () => resolve(req.result as CryptoKey | undefined);
        req.onerror = () => reject(req.error);
    });
}

// ─── Public key import ────────────────────────────────────────────────────────

export async function importPublicKey(jwkString: string): Promise<CryptoKey> {
    const jwk = JSON.parse(jwkString) as JsonWebKey;
    return crypto.subtle.importKey(
        'jwk',
        jwk,
        { name: 'RSA-OAEP', hash: 'SHA-256' },
        true,
        ['encrypt']
    );
}

// ─── Encryption ───────────────────────────────────────────────────────────────

export async function encryptMessage(
    plaintext: string,
    recipientPublicKeyJWK: string,
    senderPublicKeyJWK: string
): Promise<{ payload: string; iv: string; keyRecipient: string; keySender: string }> {
    // 1. Generate one-time AES-GCM key
    const aesKey = await crypto.subtle.generateKey(
        { name: 'AES-GCM', length: 256 },
        true,
        ['encrypt', 'decrypt']
    );

    // 2. Encrypt the plaintext
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encryptedContent = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        aesKey,
        new TextEncoder().encode(plaintext)
    );

    // 3. Export raw AES key for wrapping
    const exportedAesKey = await crypto.subtle.exportKey('raw', aesKey);

    // 4. Wrap for recipient
    const recipientPubKey = await importPublicKey(recipientPublicKeyJWK);
    const wrappedKeyRecipient = await crypto.subtle.encrypt(
        { name: 'RSA-OAEP' },
        recipientPubKey,
        exportedAesKey
    );

    // 5. Wrap for sender (so they can re-read sent messages)
    const senderPubKey = await importPublicKey(senderPublicKeyJWK);
    const wrappedKeySender = await crypto.subtle.encrypt(
        { name: 'RSA-OAEP' },
        senderPubKey,
        exportedAesKey
    );

    return {
        payload: bufToB64(encryptedContent),
        iv: bufToB64(iv),
        keyRecipient: bufToB64(wrappedKeyRecipient),
        keySender: bufToB64(wrappedKeySender),
    };
}

// ─── Decryption ───────────────────────────────────────────────────────────────

export async function decryptMessage(
    encryptedData: { payload: string; iv: string; keyRecipient?: string; keySender?: string },
    currentUserId: string,
    messageSenderId: string,
    privateKey: CryptoKey
): Promise<string> {
    const { payload, iv, keyRecipient, keySender } = encryptedData;

    // Choose the wrapped key that belongs to the current user
    const wrappedKeyB64 = currentUserId === messageSenderId ? keySender : keyRecipient;
    if (!wrappedKeyB64) throw new Error('No wrapped key available for this user');

    // 1. Unwrap AES key with private RSA key
    const aesKeyRaw = await crypto.subtle.decrypt(
        { name: 'RSA-OAEP' },
        privateKey,
        b64ToBuf(wrappedKeyB64)
    );

    // 2. Import AES key
    const aesKey = await crypto.subtle.importKey(
        'raw',
        aesKeyRaw,
        { name: 'AES-GCM' },
        false,
        ['decrypt']
    );

    // 3. Decrypt the payload
    const decryptedContent = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: b64ToBuf(iv) },
        aesKey,
        b64ToBuf(payload)
    );

    return new TextDecoder().decode(decryptedContent);
}

// ─── Base64 utilities ─────────────────────────────────────────────────────────

function bufToB64(buffer: ArrayBuffer | Uint8Array): string {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

function b64ToBuf(base64: string): ArrayBuffer {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
}

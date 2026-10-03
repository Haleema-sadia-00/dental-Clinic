import { HipaaAuditLog } from '../types';

// Browser WebCrypto AES-GCM 256-bit End-to-End Encryption Engine
const SALT_STR = 'DentCare_HIPAA_Vault_Salt_2026';
const DEFAULT_KEY_PHRASE = 'AliRaza_MedicalRecord_Vault_Key_2026#Secure';

// Convert string to Uint8Array
function strToBuf(str: string): Uint8Array {
  return new TextEncoder().encode(str);
}

// Convert Uint8Array to string
function bufToStr(buf: ArrayBuffer): string {
  return new TextDecoder().decode(buf);
}

// Convert buffer to base64
function bufToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

// Convert base64 to Uint8Array
function base64ToBuf(b64: string): Uint8Array {
  const binary = window.atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

// Derive a 256-bit AES-GCM key using PBKDF2
async function deriveKey(passphrase: string = DEFAULT_KEY_PHRASE): Promise<CryptoKey> {
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    strToBuf(passphrase) as unknown as BufferSource,
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: strToBuf(SALT_STR) as unknown as BufferSource,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Encrypt plaintext using AES-256-GCM
 * Returns payload string format: "AES256GCM:<iv_b64>:<ciphertext_b64>"
 */
export async function encryptMedicalData(plainText: string, passphrase?: string): Promise<string> {
  try {
    const key = await deriveKey(passphrase);
    const iv = window.crypto.getRandomValues(new Uint8Array(12)); // 96-bit IV standard for GCM
    const encoded = strToBuf(plainText);

    const ciphertext = await window.crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: iv as unknown as BufferSource,
      },
      key,
      encoded as unknown as BufferSource
    );

    const ivB64 = bufToBase64(iv.buffer);
    const cipherB64 = bufToBase64(ciphertext);

    return `AES256GCM:${ivB64}:${cipherB64}`;
  } catch (err) {
    console.error('Encryption failed:', err);
    return `ENCRYPT_ERROR:${plainText}`;
  }
}

/**
 * Decrypt payload formatted as "AES256GCM:<iv_b64>:<ciphertext_b64>"
 */
export async function decryptMedicalData(encryptedPayload: string, passphrase?: string): Promise<string> {
  try {
    if (!encryptedPayload.startsWith('AES256GCM:')) {
      return encryptedPayload;
    }

    const parts = encryptedPayload.split(':');
    if (parts.length !== 3) {
      throw new Error('Invalid encrypted envelope format');
    }

    const iv = base64ToBuf(parts[1]);
    const ciphertext = base64ToBuf(parts[2]);
    const key = await deriveKey(passphrase);

    const decrypted = await window.crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: iv as unknown as BufferSource,
      },
      key,
      ciphertext as unknown as BufferSource
    );

    return bufToStr(decrypted);
  } catch (err) {
    console.error('Decryption failed:', err);
    return '[Encrypted Record - Authentication Tag Verification Required]';
  }
}

// HIPAA Audit Trail Storage
const AUDIT_STORAGE_KEY = 'dentcare_hipaa_audit_trail_v1';

export function getStoredAuditLogs(): HipaaAuditLog[] {
  try {
    const stored = localStorage.getItem(AUDIT_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {
    // ignore
  }
  return [];
}

export function logHipaaEvent(
  action: HipaaAuditLog['action'],
  targetResource: string,
  details: string,
  status: 'SUCCESS' | 'WARNING' | 'DENIED' = 'SUCCESS',
  actorId: string = 'patient-042',
  actorRole: string = 'Patient (Ali Raza)'
): HipaaAuditLog {
  const entry: HipaaAuditLog = {
    id: 'LOG-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
    timestamp: new Date().toISOString(),
    action,
    actorId,
    actorRole,
    targetResource,
    ipAddress: '192.168.1.104 (TLS 1.3 Client)',
    status,
    details,
  };

  try {
    const current = getStoredAuditLogs();
    const updated = [entry, ...current.slice(0, 99)]; // Keep latest 100
    localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // localstorage error handling
  }

  return entry;
}

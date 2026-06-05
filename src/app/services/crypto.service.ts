import { Injectable } from '@angular/core';

// Key is in the bundle — stops casual localStorage editing, not a determined attacker.
const SECRET = 'g4ll3t4-cl1ck3r-s3cr3t-k3y-2024!'; // exactly 32 chars for AES-256

@Injectable({ providedIn: 'root' })
export class CryptoService {
  private cachedKey: CryptoKey | null = null;

  private async getKey(): Promise<CryptoKey> {
    if (this.cachedKey) return this.cachedKey;

    const raw = new TextEncoder().encode(SECRET);
    this.cachedKey = await crypto.subtle.importKey(
      'raw',
      raw,
      { name: 'AES-GCM' },
      false,
      ['encrypt', 'decrypt']
    );
    return this.cachedKey;
  }

  async encrypt(plaintext: string): Promise<string> {
    const key = await this.getKey();
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encoded = new TextEncoder().encode(plaintext);

    const cipherBuffer = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);

    const combined = new Uint8Array(iv.byteLength + cipherBuffer.byteLength);
    combined.set(iv, 0);
    combined.set(new Uint8Array(cipherBuffer), iv.byteLength);

    return btoa(String.fromCharCode(...combined));
  }

  async decrypt(ciphertext: string): Promise<string> {
    const key = await this.getKey();
    const combined = Uint8Array.from(atob(ciphertext), c => c.charCodeAt(0));
    const iv = combined.slice(0, 12);
    const data = combined.slice(12);

    const plainBuffer = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data);
    return new TextDecoder().decode(plainBuffer);
  }
}

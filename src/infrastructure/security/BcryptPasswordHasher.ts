import bcrypt from 'bcryptjs';

import { IPasswordHasher } from '@/src/domain/repositories/IPasswordHasher';

let isFallbackRegistered = false;

/**
 * bcryptjs szuka modułu `crypto` z Node.js, którego w React Native nie ma.
 * Podajemy mu źródło losowości z expo-crypto. `require` zamiast statycznego
 * importu, bo brak natywnego modułu ExpoCrypto nie może wywrócić aplikacji.
 */
function ensureRandomFallback(): void {
  if (isFallbackRegistered) return;

  bcrypt.setRandomFallback((len: number) => {
    const array = new Uint8Array(len);
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const Crypto = require('expo-crypto');
      if (typeof Crypto.getRandomValues === 'function') {
        Crypto.getRandomValues(array);
        return Array.from(array);
      }
    } catch {
      // brak modułu natywnego: niżej awaryjnie Math.random()
    }
    for (let i = 0; i < len; i++) array[i] = Math.floor(Math.random() * 256);
    return Array.from(array);
  });

  isFallbackRegistered = true;
}

export class BcryptPasswordHasher implements IPasswordHasher {
  private readonly saltRounds = 10;

  hash(plainText: string): string {
    ensureRandomFallback();
    const salt = bcrypt.genSaltSync(this.saltRounds);
    return bcrypt.hashSync(plainText, salt);
  }

  verify(plainText: string, hash: string): boolean {
    ensureRandomFallback();
    return bcrypt.compareSync(plainText, hash);
  }
}

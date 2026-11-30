/** Port: haszowanie haseł. Domena nie wie, że pod spodem jest bcrypt. */
export interface IPasswordHasher {
  hash(plainText: string): string;
  verify(plainText: string, hash: string): boolean;
}

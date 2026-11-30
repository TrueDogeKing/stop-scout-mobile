import { User } from '@/src/domain/entities/User';
import { IAuthRepository } from '@/src/domain/repositories/IAuthRepository';
import { IPasswordHasher } from '@/src/domain/repositories/IPasswordHasher';

export class RegisterUserUseCase {
  constructor(
    private readonly authRepo: IAuthRepository,
    private readonly passwordHasher: IPasswordHasher
  ) {}

  async execute(username: string, password: string): Promise<User> {
    const trimmed = username.trim();
    if (!trimmed || password.length < 4) {
      throw new Error('Hasło musi mieć co najmniej 4 znaki, a login nie może być pusty.');
    }

    const existing = await this.authRepo.findByUsername(trimmed);
    if (existing) throw new Error('Użytkownik o podanym loginie już istnieje.');

    const user: User = {
      id: Date.now().toString(),
      username: trimmed,
      passwordHash: this.passwordHasher.hash(password),
    };
    await this.authRepo.createUser(user);
    return user;
  }
}

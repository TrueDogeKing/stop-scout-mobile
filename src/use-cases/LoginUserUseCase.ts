import { User } from '@/src/domain/entities/User';
import { IAuthRepository } from '@/src/domain/repositories/IAuthRepository';
import { IPasswordHasher } from '@/src/domain/repositories/IPasswordHasher';

export class LoginUserUseCase {
  constructor(
    private readonly authRepo: IAuthRepository,
    private readonly passwordHasher: IPasswordHasher
  ) {}

  async execute(username: string, password: string): Promise<User> {
    const user = await this.authRepo.findByUsername(username.trim());
    // Jeden komunikat dla obu przypadków: nie zdradzamy, czy login istnieje.
    if (!user || !this.passwordHasher.verify(password, user.passwordHash)) {
      throw new Error('Nieprawidłowy login lub hasło.');
    }
    return user;
  }
}

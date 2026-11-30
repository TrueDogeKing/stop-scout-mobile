import { User } from '@/src/domain/entities/User';
import { IAuthRepository } from '@/src/domain/repositories/IAuthRepository';
import { IPasswordHasher } from '@/src/domain/repositories/IPasswordHasher';
import { LoginUserUseCase } from '../LoginUserUseCase';
import { RegisterUserUseCase } from '../RegisterUserUseCase';

/** Repozytorium w pamięci: test sprawdza logikę use case'ów bez SQLite. */
class InMemoryAuthRepo implements IAuthRepository {
  users: User[] = [];
  async findByUsername(username: string) {
    return this.users.find((u) => u.username === username) ?? null;
  }
  async createUser(user: User) {
    this.users.push(user);
  }
}

/** Atrapa hashera: deterministyczna, ale hash różni się od hasła. */
const fakeHasher: IPasswordHasher = {
  hash: (plain) => `hashed:${plain}`,
  verify: (plain, hash) => hash === `hashed:${plain}`,
};

describe('RegisterUserUseCase i LoginUserUseCase', () => {
  let repo: InMemoryAuthRepo;

  beforeEach(() => {
    repo = new InMemoryAuthRepo();
  });

  it('rejestruje użytkownika i zapisuje tylko hash hasła', async () => {
    const user = await new RegisterUserUseCase(repo, fakeHasher).execute('  jan  ', 'tajne1');
    expect(user.username).toBe('jan');
    expect(repo.users[0].passwordHash).toBe('hashed:tajne1');
    expect(repo.users[0].passwordHash).not.toBe('tajne1');
  });

  it('odrzuca za krótkie hasło, pusty login i duplikat', async () => {
    const register = new RegisterUserUseCase(repo, fakeHasher);
    await expect(register.execute('jan', 'abc')).rejects.toThrow('co najmniej 4 znaki');
    await expect(register.execute('   ', 'abcd')).rejects.toThrow('co najmniej 4 znaki');
    await register.execute('jan', 'abcd');
    await expect(register.execute('jan', 'efgh')).rejects.toThrow('już istnieje');
  });

  it('loguje przy poprawnym haśle i odrzuca złe hasło oraz nieznany login', async () => {
    await new RegisterUserUseCase(repo, fakeHasher).execute('jan', 'abcd');
    const login = new LoginUserUseCase(repo, fakeHasher);

    await expect(login.execute('jan', 'abcd')).resolves.toMatchObject({ username: 'jan' });
    await expect(login.execute('jan', 'zle')).rejects.toThrow('Nieprawidłowy login lub hasło.');
    await expect(login.execute('ktos', 'abcd')).rejects.toThrow('Nieprawidłowy login lub hasło.');
  });
});

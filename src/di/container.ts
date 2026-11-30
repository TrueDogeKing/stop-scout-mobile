import { IAuthRepository } from '@/src/domain/repositories/IAuthRepository';
import { ILocationService } from '@/src/domain/repositories/ILocationService';
import { IPasswordHasher } from '@/src/domain/repositories/IPasswordHasher';
import { IStopRepository } from '@/src/domain/repositories/IStopRepository';
import { IZtmApiRepository } from '@/src/domain/repositories/IZtmApiRepository';
import { ZtmApiClient } from '@/src/infrastructure/api/ZtmApiClient';
import { ExpoLocationService } from '@/src/infrastructure/location/ExpoLocationService';
import { BcryptPasswordHasher } from '@/src/infrastructure/security/BcryptPasswordHasher';
import { SqliteAuthRepository } from '@/src/infrastructure/storage/SqliteAuthRepository';
import { SqliteStopRepository } from '@/src/infrastructure/storage/SqliteStopRepository';
import { GetLiveDeparturesUseCase } from '@/src/use-cases/GetLiveDeparturesUseCase';
import { LoginUserUseCase } from '@/src/use-cases/LoginUserUseCase';
import { RegisterUserUseCase } from '@/src/use-cases/RegisterUserUseCase';
import { SyncStopsUseCase } from '@/src/use-cases/SyncStopsUseCase';

/**
 * Composition Root: jedyne miejsce, które zna konkretne implementacje.
 * Reszta aplikacji zależy od interfejsów (portów) z warstwy domeny.
 */
class AppContainer {
  private _authRepo?: IAuthRepository;
  private _stopRepo?: IStopRepository;
  private _apiRepo?: IZtmApiRepository;
  private _passwordHasher?: IPasswordHasher;
  private _locationService?: ILocationService;

  get authRepository(): IAuthRepository {
    return (this._authRepo ??= new SqliteAuthRepository());
  }

  get stopRepository(): IStopRepository {
    return (this._stopRepo ??= new SqliteStopRepository());
  }

  get ztmApiRepository(): IZtmApiRepository {
    return (this._apiRepo ??= new ZtmApiClient());
  }

  get passwordHasher(): IPasswordHasher {
    return (this._passwordHasher ??= new BcryptPasswordHasher());
  }

  get locationService(): ILocationService {
    return (this._locationService ??= new ExpoLocationService());
  }

  get registerUserUseCase(): RegisterUserUseCase {
    return new RegisterUserUseCase(this.authRepository, this.passwordHasher);
  }

  get loginUserUseCase(): LoginUserUseCase {
    return new LoginUserUseCase(this.authRepository, this.passwordHasher);
  }

  get syncStopsUseCase(): SyncStopsUseCase {
    return new SyncStopsUseCase(this.stopRepository, this.ztmApiRepository);
  }

  get liveDeparturesUseCase(): GetLiveDeparturesUseCase {
    return new GetLiveDeparturesUseCase(this.ztmApiRepository);
  }
}

export const container = new AppContainer();

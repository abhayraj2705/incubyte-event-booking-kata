import { AuthService } from "../../src/modules/auth/auth.service.js";
import type { PasswordHasher } from "../../src/modules/auth/passwordHasher.js";
import type { TokenIssuer } from "../../src/modules/auth/tokenIssuer.js";
import {
  DuplicateEmailError,
  type NewUser,
  type User,
  type UserCredentials,
  type UserRepository,
} from "../../src/modules/auth/user.repository.js";
import { ConflictError } from "../../src/shared/errors/AppError.js";

/*
 * Service-level tests with hand-written fakes. They cover paths a real database
 * cannot reach on demand, such as the race between the duplicate check and the
 * insert. Fakes are test doubles only: the app and all integration tests use the
 * real MongoDB.
 */

/** Base fake: every method fails loudly unless a test's subclass overrides it. */
class StubUserRepository implements UserRepository {
  async existsByEmail(_email: string): Promise<boolean> {
    throw new Error("existsByEmail not used in this test");
  }

  async create(_user: NewUser): Promise<User> {
    throw new Error("create not used in this test");
  }

  async findCredentialsByEmail(_email: string): Promise<UserCredentials | null> {
    throw new Error("findCredentialsByEmail not used in this test");
  }
}

/** Simulates another request inserting the same email between our check and our insert. */
class RacingUserRepository extends StubUserRepository {
  override async existsByEmail(): Promise<boolean> {
    return false;
  }

  override async create(): Promise<User> {
    throw new DuplicateEmailError();
  }
}

class FailingUserRepository extends StubUserRepository {
  constructor(private readonly failure: Error) {
    super();
  }

  override async existsByEmail(): Promise<boolean> {
    return false;
  }

  override async create(): Promise<User> {
    throw this.failure;
  }
}

const fakeHasher: PasswordHasher = {
  hash: async (plain) => `hashed:${plain}`,
  verify: async (plain, hash) => hash === `hashed:${plain}`,
};
const fakeTokens: TokenIssuer = { issue: (user) => `token-for-${user.id}` };

const input = { name: "Asha Rao", email: "asha@example.com", password: "Secret@123" };

describe("AuthService.register", () => {
  it("reports a conflict when a concurrent registration wins the race for the same email", async () => {
    const service = new AuthService(new RacingUserRepository(), fakeHasher, fakeTokens);

    const attempt = service.register(input);

    await expect(attempt).rejects.toBeInstanceOf(ConflictError);
    await expect(attempt).rejects.toMatchObject({ code: "EMAIL_ALREADY_REGISTERED", httpStatus: 409 });
  });

  it("lets unexpected persistence errors propagate unchanged", async () => {
    const outage = new Error("database unavailable");
    const service = new AuthService(new FailingUserRepository(outage), fakeHasher, fakeTokens);

    await expect(service.register(input)).rejects.toBe(outage);
  });
});

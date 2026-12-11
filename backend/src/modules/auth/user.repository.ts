import { UserModel, type UserDocument, type UserRole } from "./user.model.js";

/** A user as the rest of the app sees it: never includes the password hash. */
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface NewUser {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
}

/** A user together with their stored hash; only the login flow ever needs this. */
export interface UserCredentials {
  user: User;
  passwordHash: string;
}

/** Persistence port for users; services depend on this, not on Mongoose. */
export interface UserRepository {
  existsByEmail(email: string): Promise<boolean>;
  /** Throws DuplicateEmailError if the email is already taken. */
  create(user: NewUser): Promise<User>;
  findCredentialsByEmail(email: string): Promise<UserCredentials | null>;
}

/** Raised by the repository when the unique email index rejects an insert. */
export class DuplicateEmailError extends Error {}

const MONGO_DUPLICATE_KEY = 11000;

function toUser(doc: UserDocument): User {
  return { id: doc.id as string, name: doc.name, email: doc.email, role: doc.role };
}

export class MongoUserRepository implements UserRepository {
  async existsByEmail(email: string): Promise<boolean> {
    return (await UserModel.exists({ email })) !== null;
  }

  async create(user: NewUser): Promise<User> {
    try {
      return toUser(await UserModel.create(user));
    } catch (error) {
      if ((error as { code?: number }).code === MONGO_DUPLICATE_KEY) throw new DuplicateEmailError();
      throw error;
    }
  }

  async findCredentialsByEmail(email: string): Promise<UserCredentials | null> {
    // passwordHash is excluded by default (select: false), so it must be requested explicitly.
    const doc = await UserModel.findOne({ email }).select("+passwordHash");
    return doc ? { user: toUser(doc), passwordHash: doc.passwordHash } : null;
  }
}

import { Schema, model, type HydratedDocument } from "mongoose";

export const USER_ROLES = ["user", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export interface UserRecord {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
}

export type UserDocument = HydratedDocument<UserRecord>;

const userSchema = new Schema<UserRecord>(
  {
    name: { type: String, required: true, trim: true },
    // The unique index is the race-safe guard against duplicate registrations.
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: USER_ROLES, default: "user", required: true },
  },
  { timestamps: true },
);

export const UserModel = model<UserRecord>("User", userSchema);

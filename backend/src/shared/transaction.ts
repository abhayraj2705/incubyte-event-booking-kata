import mongoose, { type ClientSession } from "mongoose";

/** Handle passed to every repository call that must be part of the same transaction. */
export type TransactionSession = ClientSession;

/** Runs a unit of work so that all of its writes succeed or fail together. */
export interface TransactionRunner {
  run<T>(work: (session: TransactionSession) => Promise<T>): Promise<T>;
}

/**
 * MongoDB multi-document transaction (requires a replica set, see docker-compose.yml).
 * `withTransaction` retries the whole unit of work on transient errors such as a
 * write conflict with a concurrent booking, so the work must be safe to repeat.
 */
export class MongoTransactionRunner implements TransactionRunner {
  async run<T>(work: (session: TransactionSession) => Promise<T>): Promise<T> {
    const session = await mongoose.startSession();
    try {
      return await session.withTransaction(() => work(session));
    } finally {
      await session.endSession();
    }
  }
}

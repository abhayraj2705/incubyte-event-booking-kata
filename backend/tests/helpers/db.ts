import mongoose from "mongoose";

/**
 * Removes every document from every collection in the test database.
 * Collections (and their indexes) are kept, so unique constraints still apply.
 */
export async function clearDatabase(): Promise<void> {
  const collections = Object.values(mongoose.connection.collections);
  await Promise.all(collections.map((collection) => collection.deleteMany({})));
}

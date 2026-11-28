// The free-generation counter's rules, kept free of Prisma and Clerk so that
// `npm test` can run them directly. lib/api-limit.ts supplies the database.

// The database operations the rules need. Each one must be a single atomic
// statement, so that requests running at the same time cannot interleave
// inside it.
export type FreeCountStore = {
    // Adds 1 to the user's count if it is below `max`. False when the count
    // is already at `max` or the user has no row yet.
    incrementIfBelow: (userId: string, max: number) => Promise<boolean>;
    // Creates the user's row with a count of 1. False when the row exists.
    createWithOne: (userId: string) => Promise<boolean>;
    // Takes 1 off the user's count if it is above 0.
    decrementIfAboveZero: (userId: string) => Promise<void>;
};

// Takes one free generation before the paid call. Checking the count first
// and adding to it after the call let parallel requests at the limit all
// pass the check; here the database decides each request in one statement.
export const reserveFreeGeneration = async (
    store: FreeCountStore,
    userId: string,
    max: number,
): Promise<boolean> => {
    if (max <= 0) {
        return false;
    }
    if (await store.incrementIfBelow(userId, max)) {
        return true;
    }
    if (await store.createWithOne(userId)) {
        return true;
    }
    // The row exists: the limit is reached, or another request created the
    // row after our first attempt. Try the conditional increment once more.
    return store.incrementIfBelow(userId, max);
};

// Gives a reserved generation back when the paid call failed.
export const releaseFreeGeneration = (store: FreeCountStore, userId: string): Promise<void> =>
    store.decrementIfAboveZero(userId);

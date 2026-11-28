import { auth } from "@clerk/nextjs/server";
import prismadb from "./prismadb";
import { MAX_FREE_COUNTS } from "@/constants";
import { releaseFreeGeneration, reserveFreeGeneration, type FreeCountStore } from "./free-limit";
import { logError } from "./log-error";

// Each operation is a single SQL statement. Postgres re-checks an UPDATE's
// WHERE clause after waiting for a row that another request is updating, so
// `count < max` holds however many requests run at once. The updates are raw
// SQL (parameterised by the tagged template) because Prisma's updateMany
// selects the matching ids first and then updates by id without the filter,
// which lets parallel requests past the limit.
const prismaStore: FreeCountStore = {
    incrementIfBelow: async (userId, max) => {
        const updated = await prismadb.$executeRaw`
            UPDATE "UserApiLimit"
            SET "count" = "count" + 1, "updatedAt" = CURRENT_TIMESTAMP
            WHERE "userId" = ${userId} AND "count" < ${max}`;
        return updated === 1;
    },
    createWithOne: async (userId) => {
        // INSERT ... ON CONFLICT DO NOTHING: when two first requests race, one
        // creates the row and the other gets 0 instead of a unique-key error.
        const { count } = await prismadb.userApiLimit.createMany({
            data: [{ userId, count: 1 }],
            skipDuplicates: true,
        });
        return count === 1;
    },
    decrementIfAboveZero: async (userId) => {
        await prismadb.$executeRaw`
            UPDATE "UserApiLimit"
            SET "count" = "count" - 1, "updatedAt" = CURRENT_TIMESTAMP
            WHERE "userId" = ${userId} AND "count" > 0`;
    },
};

// Takes one of the signed-in user's free generations before a paid call.
// False when they are used up (or nobody is signed in).
export const reserveApiLimit = async () => {
    const { userId } = await auth();
    if (!userId) {
        return false;
    }
    return reserveFreeGeneration(prismaStore, userId, MAX_FREE_COUNTS);
};

// Runs a paid call. If it throws and a free generation was reserved for it,
// gives that generation back before rethrowing.
export const refundOnFailure = async <T>(reserved: boolean, generate: () => Promise<T>): Promise<T> => {
    try {
        return await generate();
    } catch (error) {
        if (reserved) {
            // A failed refund is logged; the caller still gets the original error.
            await auth()
                .then(({ userId }) => (userId ? releaseFreeGeneration(prismaStore, userId) : undefined))
                .catch((releaseError: unknown) => logError("[API_LIMIT_RELEASE_ERROR]", releaseError));
        }
        throw error;
    }
};

export const getApiLimitCount = async () => {
    const { userId } = await auth();
    if(!userId){
        return 0;
    }
    const userApiLimit = await prismadb.userApiLimit.findUnique({
        where: {
            userId
        }
    });
    if(!userApiLimit){
        return 0;
    }
    return userApiLimit.count;
}

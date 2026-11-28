import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { releaseFreeGeneration, reserveFreeGeneration, type FreeCountStore } from "./free-limit.ts";

const USER = "user_test123";
const MAX = 10;

// An in-memory store. Each operation is atomic, like the SQL statements it
// stands for, and waits a tick first so that parallel callers interleave
// between operations.
const memoryStore = (initial?: number) => {
    const counts = new Map<string, number>();
    if (initial !== undefined) {
        counts.set(USER, initial);
    }
    const tick = () => new Promise<void>((resolve) => setImmediate(resolve));
    const store: FreeCountStore = {
        incrementIfBelow: async (userId, max) => {
            await tick();
            const count = counts.get(userId);
            if (count === undefined || count >= max) {
                return false;
            }
            counts.set(userId, count + 1);
            return true;
        },
        createWithOne: async (userId) => {
            await tick();
            if (counts.has(userId)) {
                return false;
            }
            counts.set(userId, 1);
            return true;
        },
        decrementIfAboveZero: async (userId) => {
            await tick();
            const count = counts.get(userId);
            if (count !== undefined && count > 0) {
                counts.set(userId, count - 1);
            }
        },
    };
    return { store, count: () => counts.get(USER) };
};

describe("reserveFreeGeneration", () => {
    it("creates the counter at 1 for a new user", async () => {
        const { store, count } = memoryStore();
        assert.equal(await reserveFreeGeneration(store, USER, MAX), true);
        assert.equal(count(), 1);
    });

    it("reserves up to the limit, then refuses without counting", async () => {
        const { store, count } = memoryStore(MAX - 1);
        assert.equal(await reserveFreeGeneration(store, USER, MAX), true);
        assert.equal(count(), MAX);
        assert.equal(await reserveFreeGeneration(store, USER, MAX), false);
        assert.equal(count(), MAX);
    });

    it("lets exactly the remaining requests through when they run in parallel", async () => {
        const { store, count } = memoryStore(MAX - 3);
        const results = await Promise.all(Array.from({ length: 20 }, () => reserveFreeGeneration(store, USER, MAX)));
        assert.equal(results.filter(Boolean).length, 3);
        assert.equal(count(), MAX);
    });

    it("handles parallel first requests: one creates the row, the others count on it", async () => {
        const { store, count } = memoryStore();
        const results = await Promise.all(Array.from({ length: 25 }, () => reserveFreeGeneration(store, USER, MAX)));
        assert.equal(results.filter(Boolean).length, MAX);
        assert.equal(count(), MAX);
    });

    it("refuses everything when there are no free generations", async () => {
        const { store, count } = memoryStore();
        assert.equal(await reserveFreeGeneration(store, USER, 0), false);
        assert.equal(count(), undefined);
    });
});

describe("releaseFreeGeneration", () => {
    it("gives a reserved generation back", async () => {
        const { store, count } = memoryStore(MAX - 1);
        assert.equal(await reserveFreeGeneration(store, USER, MAX), true);
        await releaseFreeGeneration(store, USER);
        assert.equal(count(), MAX - 1);
        assert.equal(await reserveFreeGeneration(store, USER, MAX), true);
    });

    it("never takes the count below zero", async () => {
        const { store, count } = memoryStore(0);
        await releaseFreeGeneration(store, USER);
        assert.equal(count(), 0);
    });
});

import { auth } from "@clerk/nextjs/server";
import prismadb from "./prismadb";
import { MAX_FREE_COUNTS } from "@/constants";

export const increaseApiLimit = async () => {
    const { userId } = await auth();
    if(!userId){
        return;
    }
    // Count in the database, in one statement. Reading the count and writing
    // count + 1 back loses increments when a user's requests overlap (each
    // request saw the same count), and two first requests both tried to create
    // the row, so one failed on the unique userId after its generation ran.
    await prismadb.userApiLimit.upsert({
        where: { userId },
        create: { userId, count: 1 },
        update: { count: { increment: 1 } },
    });
};

export const checkApiLimit = async () => {
    const { userId } = await auth();
    if(!userId){
        return false;
    }
    const userApiLimit = await prismadb.userApiLimit.findUnique({
        where: {
            userId: userId
        }
    });
    if(!userApiLimit || userApiLimit.count < MAX_FREE_COUNTS){
        return true;
    } else {
        return false;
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
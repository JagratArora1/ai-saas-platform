import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/lib/generated/prisma/client";

declare global {
    var prisma: PrismaClient | undefined;
}

// Prisma 7 connects through a driver adapter. DATABASE_URL is Neon's pooled URL.
const createPrismaClient = () =>
    new PrismaClient({
        adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
    });

const prismadb = globalThis.prisma ?? createPrismaClient();
if (process.env.NODE_ENV !== "production") {
    globalThis.prisma = prismadb;
}

export default prismadb;

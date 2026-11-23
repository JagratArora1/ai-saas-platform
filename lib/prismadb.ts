import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/lib/generated/prisma/client";

declare global {
    var prisma: PrismaClient | undefined;
}

// node-postgres already treats sslmode=require as verify-full, but warns about
// it on every cold start. Asking for verify-full directly keeps the same
// behaviour without the warning.
const connectionString = () => {
    const raw = process.env.DATABASE_URL;
    if (!raw) {
        return raw;
    }
    const url = new URL(raw);
    if (url.searchParams.get("sslmode") === "require") {
        url.searchParams.set("sslmode", "verify-full");
    }
    return url.toString();
};

// Prisma 7 connects through a driver adapter. DATABASE_URL is Neon's pooled URL.
const createPrismaClient = () =>
    new PrismaClient({
        adapter: new PrismaPg({ connectionString: connectionString() }),
    });

const prismadb = globalThis.prisma ?? createPrismaClient();
if (process.env.NODE_ENV !== "production") {
    globalThis.prisma = prismadb;
}

export default prismadb;

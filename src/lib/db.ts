import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

const prismaOptions: any = { log: ['query'] };

// Use conditional sqlite file for Netlify if DATABASE_URL points to file:
if (process.env.DATABASE_URL && process.env.DATABASE_URL.startsWith('file:')) {
  // no-op: Prisma will read DATABASE_URL from env during runtime
}

export const db = globalForPrisma.prisma ?? new PrismaClient(prismaOptions);

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db
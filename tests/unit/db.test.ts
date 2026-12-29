jest.mock("@prisma/adapter-pg", () => ({ PrismaPg: jest.fn() }));
jest.mock("@/generated/prisma/client", () => ({ PrismaClient: jest.fn() }));

test("doesn't start online without the certificate of the database", async () => {
  process.env.VERCEL = "1";
  await expect(import("@/lib/db")).rejects.toThrow(
    "DATABASE_CERTIFICATE is missing",
  );
});

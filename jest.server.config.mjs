import nextJest from "next/jest.js";

const createJestConfig = nextJest({ dir: "./" });

export default createJestConfig({
  testEnvironment: "node",
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
    "^(@prisma/client/runtime/.*)\\.mjs$": "$1.js",
  },
  setupFiles: ["<rootDir>/tests/server/use-local-database.ts"],
  maxWorkers: 4,
  testMatch: ["<rootDir>/tests/server/*.test.ts"],
});

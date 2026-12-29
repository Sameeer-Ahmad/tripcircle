import { config } from "dotenv";

config({ path: ".env.local", quiet: true });

if (!process.env.DATABASE_URL?.includes("@127.0.0.1:"))
  throw new Error("These tests only run with the database on this computer.");

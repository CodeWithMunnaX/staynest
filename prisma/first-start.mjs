// Runs before `npm run dev` (see "predev" in package.json).
// On the first start it creates .env, the database tables and the sample data.
// It never changes a database that already has users or listings, and it does
// not run with `npm run build` or `npm start`.
// Turn it off with SEED_DEMO=false in .env.
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const envFile = join(root, ".env");

if (process.env.NODE_ENV === "production") process.exit(0);

if (!existsSync(envFile) && !process.env.DATABASE_URL) {
  const example = readFileSync(join(root, ".env.example"), "utf8");
  const secret = randomBytes(32).toString("hex");
  writeFileSync(envFile, example.replace(/^SESSION_SECRET=.*$/m, `SESSION_SECRET="${secret}"`));
  console.log("First start: created .env with a new SESSION_SECRET.");
}
// Values already set in the terminal win over the file.
if (existsSync(envFile)) process.loadEnvFile(envFile);

if (process.env.SEED_DEMO === "false") process.exit(0);

function run(script, ...args) {
  const result = spawnSync(process.execPath, [join(root, "node_modules", script), ...args], {
    cwd: root,
    stdio: "inherit",
  });
  if (result.status !== 0) {
    console.error("\nFirst start stopped. Fix the error above, then run: npm run db:seed");
    process.exit(result.status ?? 1);
  }
}

const { PrismaClient } = await import("@prisma/client");
const prisma = new PrismaClient({ log: [] });

/** true: has rows, false: tables are empty, null: tables are not there yet */
async function hasData() {
  try {
    return (await prisma.user.count()) + (await prisma.listing.count()) > 0;
  } catch (error) {
    // P2021: table does not exist. P1003: database does not exist.
    if (error.code === "P2021" || error.errorCode === "P1003" || error.code === "P1003") return null;
    throw error;
  }
}

let filled = await hasData();
if (filled === null) {
  console.log("First start: creating the database tables.");
  run("prisma/build/index.js", "migrate", "deploy");
  filled = await hasData();
}
await prisma.$disconnect();

if (!filled) {
  console.log("First start: adding the sample data.");
  run("tsx/dist/cli.mjs", "prisma/seed.ts");
}

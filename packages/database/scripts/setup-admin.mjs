/**
 * One-time CMS setup: creates the six user roles and a SUPER_ADMIN account,
 * so someone can log in to the CMS for the first time.
 *
 *   pnpm --filter @dbc/database setup:admin
 *
 * Asks for the admin's name, email and password (the password is not shown
 * as you type and is never printed). For non-interactive use, set
 * ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD instead.
 *
 * Safe to re-run:
 * - roles that already exist are left alone;
 * - if the email already has an account, it is given the SUPER_ADMIN role and
 *   its password is left unchanged (use the CMS's password reset for that).
 *
 * Needs DATABASE_URL (read from the repo-root .env if not set). Passwords are
 * hashed with bcrypt (cost 12), exactly as the backend does.
 */
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "../../..");
// postgres is a dependency of this package; bcryptjs of the backend.
const postgres = createRequire(resolve(here, "../package.json"))("postgres");
const bcrypt = createRequire(resolve(repoRoot, "apps/backend/package.json"))("bcryptjs");

const rootEnv = resolve(repoRoot, ".env");
if (!process.env.DATABASE_URL && existsSync(rootEnv)) process.loadEnvFile(rootEnv);
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set (and no repo-root .env provides it).");
  process.exit(1);
}

const ROLES = [
  ["SUPER_ADMIN", "Full access, including users and settings"],
  ["ADMIN", "Manages content, users and site settings"],
  ["EDITOR", "Creates, edits and publishes content"],
  ["FINANCE", "Views donations, pledges and payments"],
  ["AUTHOR", "Writes content for review"],
  ["VIEWER", "Read-only access to the CMS"],
];

const MIN_PASSWORD = 8; // the backend's own minimum (packages/validation)

/** Ask a question; with `hidden`, typed characters are not echoed. */
function ask(question, { hidden = false } = {}) {
  return new Promise((done) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) {
      rl._writeToOutput = (s) => {
        // Echo the prompt and the final newline, nothing the user types.
        if (s.startsWith(question) || s === "\r\n" || s === "\n") rl.output.write(s);
      };
    }
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write("\n");
      done(answer.trim());
    });
  });
}

async function readInput() {
  let name = process.env.ADMIN_NAME?.trim();
  let email = process.env.ADMIN_EMAIL?.trim();
  let password = process.env.ADMIN_PASSWORD;

  if (!name) name = await ask("Admin full name: ");
  if (!email) email = await ask("Admin email: ");
  if (!password) {
    password = await ask(`Password (at least ${MIN_PASSWORD} characters, hidden): `, { hidden: true });
    const again = await ask("Repeat password (hidden): ", { hidden: true });
    if (password !== again) throw new Error("The two passwords do not match.");
  }

  email = email.toLowerCase();
  if (!name) throw new Error("A name is required.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("That email address does not look valid.");
  if (!password || password.length < MIN_PASSWORD) {
    throw new Error(`The password must be at least ${MIN_PASSWORD} characters.`);
  }
  return { name, email, password };
}

async function main() {
  const { name, email, password } = await readInput();
  const sql = postgres(process.env.DATABASE_URL, { prepare: false, max: 1, connect_timeout: 15 });

  try {
    const result = await sql.begin(async (tx) => {
      for (const [role, description] of ROLES) {
        await tx`insert into roles (name, description) values (${role}, ${description})
                 on conflict (name) do nothing`;
      }

      const [existing] = await tx`select id from users where email = ${email}`;
      let userId = existing?.id;
      if (!userId) {
        const passwordHash = await bcrypt.hash(password, 12);
        const [created] = await tx`
          insert into users (email, name, password_hash, is_active, email_verified_at)
          values (${email}, ${name}, ${passwordHash}, true, now())
          returning id`;
        userId = created.id;
      }

      await tx`
        insert into user_roles (user_id, role_id)
        select ${userId}, id from roles where name = 'SUPER_ADMIN'
        on conflict do nothing`;

      return { created: !existing };
    });

    console.log(
      result.created
        ? `Created SUPER_ADMIN account for ${email}.`
        : `${email} already had an account: SUPER_ADMIN role ensured, password unchanged.`,
    );
    console.log("Roles ready: " + ROLES.map(([r]) => r).join(", ") + ".");
    console.log("You can now log in to the CMS at /cms/login.");
  } finally {
    await sql.end({ timeout: 2 });
  }
}

main().catch((err) => {
  console.error("Setup failed: " + (err?.message ?? err));
  process.exit(1);
});

import { createClient, type Client } from "@libsql/client";
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";
import { mkdirSync } from "node:fs";
import { dataDir } from "@/lib/paths";
import * as schema from "./schema";

export type DB = LibSQLDatabase<typeof schema>;

export function createDatabase(url?: string): { client: Client; db: DB } {
  let resolved = url || process.env.DATABASE_URL;
  if (!resolved) {
    mkdirSync(dataDir(), { recursive: true });
    resolved = `file:${dataDir()}/app.db`;
  }
  const client = createClient({ url: resolved });
  return { client, db: drizzle(client, { schema }) };
}

// Created on first use, so importing this module never touches the disk.
let connection: ReturnType<typeof createDatabase> | undefined;

export function getDb(): DB {
  return (connection ??= createDatabase()).db;
}

/** Tests swap in an in-memory database. */
export function setDatabase(next: ReturnType<typeof createDatabase>) {
  connection = next;
}

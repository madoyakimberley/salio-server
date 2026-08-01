// db/index.ts
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  pool: mysql.Pool | undefined;
};

const pool =
  globalForDb.pool ??
  mysql.createPool({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "salio_db",

    // Connection pool limits
    waitForConnections: true,
    connectionLimit: 10,
    maxIdle: 5, // Maximum idle connections to keep ready
    idleTimeout: 30000, // Drop idle connections after 30 seconds before MySQL kills them
    queueLimit: 0,

    // Keep-alive settings to prevent ETIMEDOUT
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
    connectTimeout: 10000,

    // UNCOMMENT THIS if using a Cloud Database (TiDB, Aiven, RDS, Railway, etc.):
    // ssl: {
    //   rejectUnauthorized: true,
    // },
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.pool = pool;
}

export const db = drizzle(pool, { schema, mode: "default" });

import { Pool } from "pg";
import { env } from "./env.js";

const pool = new Pool({ connectionString: env.DATABASE_URL });

pool.on("connect", () => console.info("Connected to the database"));
pool.on("error", (err) => console.error("Database error", err));

export default pool;

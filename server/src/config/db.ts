import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.on("connect", () => console.info("Connected to the database"));
pool.on("error", (err) => console.error("Database error", err));

export default pool;

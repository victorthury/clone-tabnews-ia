import { Client } from "pg";

// Abre uma conexão por consulta e sempre a fecha, mesmo em caso de erro.
export async function query(text, values) {
  const client = new Client({
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
  });

  await client.connect();
  try {
    return await client.query(text, values);
  } finally {
    await client.end();
  }
}

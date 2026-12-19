import { Client } from "pg";

// A DATABASE_URL, quando existe (Neon no Preview da Vercel), tem prioridade
// sobre as credenciais separadas (banco local, que não usa SSL).
export function getClientConfig() {
  if (process.env.DATABASE_URL) {
    // Um `sslmode` na própria URL prevalece sobre o `ssl` daqui.
    return { connectionString: process.env.DATABASE_URL, ssl: true };
  }

  return {
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
  };
}

// Abre uma conexão por consulta e sempre a fecha, mesmo em caso de erro.
export async function query(text, values) {
  const client = new Client(getClientConfig());

  await client.connect();
  try {
    return await client.query(text, values);
  } finally {
    await client.end();
  }
}

import { Client } from "pg";
import { expect, inject, test } from "vitest";

const baseUrl = inject("baseUrl");

async function connect() {
  const client = new Client({
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
  });
  await client.connect();
  return client;
}

async function getStatus() {
  const response = await fetch(`${baseUrl}/api/v1/status`);
  expect(response.status).toBe(200);
  return response.json();
}

test("GET /api/v1/status retorna a data e a hora atual", async () => {
  const before = Date.now();
  const { updated_at } = await getStatus();
  const after = Date.now();

  expect(new Date(updated_at).toISOString()).toBe(updated_at);
  expect(Date.parse(updated_at)).toBeGreaterThanOrEqual(before);
  expect(Date.parse(updated_at)).toBeLessThanOrEqual(after);
});

test("GET /api/v1/status retorna os dados do banco de dados", async () => {
  // Conexões extras mantidas abertas, que a rota precisa contar.
  const clients = await Promise.all([connect(), connect(), connect()]);

  try {
    const { rows } = await clients[0].query("SHOW max_connections");
    const { database } = (await getStatus()).dependencies;

    expect(database.version).toBe("19.0");
    expect(database.max_connections).toBe(Number(rows[0].max_connections));
    // As 3 do teste mais a da própria rota.
    expect(database.opened_connections).toBeGreaterThanOrEqual(4);
  } finally {
    await Promise.all(clients.map((client) => client.end()));
  }
});

// Teste sem expect de propósito, para testar o CI.
test("GET /api/v1/status responde", async () => {
  await fetch(`${baseUrl}/api/v1/status`);
});

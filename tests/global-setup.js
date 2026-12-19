import { spawn } from "node:child_process";
import { once } from "node:events";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { setTimeout as sleep } from "node:timers/promises";

// Chama o Next direto com o Node (sem npm no meio) para que o sinal de
// encerramento chegue ao próprio processo do servidor.
const nextBin = createRequire(import.meta.url).resolve("next/dist/bin/next");

function runNext(args) {
  return spawn(process.execPath, [nextBin, ...args], {
    stdio: "inherit",
    // O Vitest define NODE_ENV=test, que o build do Next não aceita.
    env: { ...process.env, NODE_ENV: "production" },
  });
}

// Porta livre escolhida pelo sistema, para não conflitar com o `npm run dev`.
async function getFreePort() {
  const server = createServer().listen(0);
  await once(server, "listening");
  const { port } = server.address();
  server.close();
  await once(server, "close");
  return port;
}

const hasExited = (child) =>
  child.exitCode !== null || child.signalCode !== null;

async function stop(child) {
  if (hasExited(child)) return;
  const exited = once(child, "exit");
  child.kill("SIGTERM");
  await exited;
}

async function waitForServer(url, server) {
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    if (hasExited(server)) {
      throw new Error("O servidor encerrou antes de ficar disponível.");
    }
    try {
      await fetch(url, { signal: AbortSignal.timeout(5000) });
      return;
    } catch {
      await sleep(200);
    }
  }
  throw new Error(`O servidor não respondeu em ${url} dentro de 30s.`);
}

export default async function setup(project) {
  // O servidor de teste roda em modo produção, em que o Next não lê o
  // .env.development. Variáveis já definidas no ambiente têm prioridade.
  process.loadEnvFile(".env.development");

  const [code] = await once(runNext(["build"]), "exit");
  if (code !== 0) throw new Error("O build falhou.");

  const port = await getFreePort();
  const baseUrl = `http://localhost:${port}`;
  const server = runNext(["start", "-p", String(port)]);

  try {
    await waitForServer(baseUrl, server);
  } catch (error) {
    await stop(server);
    throw error;
  }

  project.provide("baseUrl", baseUrl);

  return () => stop(server);
}

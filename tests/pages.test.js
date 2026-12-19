import { expect, inject, test } from "vitest";

const baseUrl = inject("baseUrl");

test('a home retorna 200 e mostra "Em construção"', async () => {
  const response = await fetch(baseUrl);

  expect(response.status).toBe(200);
  expect(await response.text()).toMatch(/<h1[^>]*>em construção<\/h1>/i);
});

test("um endereço que não existe retorna 404", async () => {
  const response = await fetch(`${baseUrl}/endereco-que-nao-existe`);

  expect(response.status).toBe(404);
});

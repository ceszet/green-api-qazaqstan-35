import { test } from "node:test";
import assert from "node:assert/strict";
import { buildEndpoint, chatIdFromPhone, messagePayload, filePayload, requestApi } from "../api.mjs";

const credentials = { apiUrl: "https://api.green-api.com", idInstance: "1234567890", apiTokenInstance: "example-token" };

test("формирование URL и проверка хоста", () => {
  assert.equal(buildEndpoint(credentials, "getStateInstance"), "https://api.green-api.com/waInstance1234567890/getStateInstance/example-token");
  assert.throws(() => buildEndpoint({ ...credentials, apiUrl: "https://green-api.com.evil.example" }, "getSettings"));
  assert.throws(() => buildEndpoint({ ...credentials, idInstance: "12/34" }, "getSettings"));
  assert.throws(() => buildEndpoint(credentials, "unknown"));
});

test("формирование chatId и текстового сообщения", () => {
  assert.equal(chatIdFromPhone("+7 (777) 123-45-67"), "77771234567@c.us");
  assert.deepEqual(messagePayload("77771234567", "Hello!"), { chatId: "77771234567@c.us", message: "Hello!" });
  assert.throws(() => messagePayload("77771234567", " "));
  assert.throws(() => chatIdFromPhone("invalid"));
});

test("формирование тела sendFileByUrl", () => {
  assert.deepEqual(filePayload("77771234567", "https://example.com/image.png"), {
    chatId: "77771234567@c.us", urlFile: "https://example.com/image.png", fileName: "image.png"
  });
  assert.equal(filePayload("77771234567", "https://example.com/download", "image.png").fileName, "image.png");
  assert.throws(() => filePayload("77771234567", "https://example.com/download"));
});

test("все четыре метода: HTTP, JSON и тело запроса", async () => {
  const cases = [
    ["getSettings", undefined, "GET"],
    ["getStateInstance", undefined, "GET"],
    ["sendMessage", messagePayload("77771234567", "Hello!"), "POST"],
    ["sendFileByUrl", filePayload("77771234567", "https://example.com/image.png"), "POST"],
  ];
  for (const [method, payload, expectedHttp] of cases) {
    const mockFetch = async (url, options) => {
      assert.equal(url, buildEndpoint(credentials, method));
      assert.equal(options.method, expectedHttp);
      if (payload) assert.deepEqual(JSON.parse(options.body), payload);
      else assert.equal(options.body, undefined);
      return new Response(JSON.stringify({ example: true }), { status: 200 });
    };
    assert.deepEqual(await requestApi(credentials, method, payload, mockFetch), { ok: true, status: 200, data: { example: true } });
  }
});

test("HTTP-ошибка и не-JSON ответ", async () => {
  const mockFetch = async () => new Response("Forbidden", { status: 403 });
  assert.deepEqual(await requestApi(credentials, "getSettings", undefined, mockFetch), { ok: false, status: 403, data: "Forbidden" });
});

// Работа с GREEN-API: валидация, URL и HTTP-запросы.
const METHODS = {
  getSettings: "GET",
  getStateInstance: "GET",
  sendMessage: "POST",
  sendFileByUrl: "POST",
};

export function chatIdFromPhone(value) {
  const input = value.trim().replace(/[\s()+-]/g, "");
  if (!/^[1-9]\d{6,14}$/.test(input)) {
    throw new Error("Введи номер в международном формате (7–15 цифр).");
  }
  return input + "@c.us";
}

export function buildEndpoint({ apiUrl, idInstance, apiTokenInstance }, method) {
  if (!Object.hasOwn(METHODS, method)) throw new Error("Неизвестный метод API.");
  let host;
  try { host = new URL(apiUrl.trim()); }
  catch { throw new Error("Укажи корректный apiUrl из личного кабинета."); }
  const allowed = /^(?:[0-9]+\.)?api\.green-api\.com$/.test(host.hostname);
  if (host.protocol !== "https:" || !allowed || host.username || host.password ||
      host.port || host.search || host.hash || host.pathname !== "/") {
    throw new Error("apiUrl должен быть HTTPS-адресом хоста GREEN-API без дополнительных путей.");
  }
  const id = idInstance.trim();
  const token = apiTokenInstance.trim();
  if (!/^\d+$/.test(id)) throw new Error("idInstance должен содержать только цифры.");
  if (!/^[A-Za-z0-9_-]{1,256}$/.test(token)) throw new Error("Укажите корректный apiTokenInstance.");
  return host.origin + "/waInstance" + id + "/" + method + "/" + encodeURIComponent(token);
}

export function messagePayload(phone, message) {
  if (!message.trim()) throw new Error("Введи текст сообщения.");
  if (message.length > 20000) throw new Error("Сообщение превышает 20 000 символов.");
  return { chatId: chatIdFromPhone(phone), message };
}

export function filePayload(phone, fileUrl, providedName = "") {
  let url;
  try { url = new URL(fileUrl.trim()); }
  catch { throw new Error("Введи прямую ссылку на файл."); }
  if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) {
    throw new Error("Ссылка на файл должна использовать HTTP или HTTPS.");
  }
  let basename = url.pathname.split("/").pop();
  try { basename = decodeURIComponent(basename); } catch { /* оставляем исходное имя */ }
  const fileName = providedName.trim() || basename;
  if (!fileName || !/\.[a-zA-Z0-9]{1,12}$/.test(fileName) || /[\\/]/.test(fileName)) {
    throw new Error("Укажи имя файла с расширением, например image.png.");
  }
  return { chatId: chatIdFromPhone(phone), urlFile: fileUrl.trim(), fileName };
}

// fetchImpl позволяет тестировать HTTP-логику без реального инстанса.
export async function requestApi(credentials, method, payload, fetchImpl = fetch) {
  const url = buildEndpoint(credentials, method);
  const options = {
    method: METHODS[method],
    credentials: "omit",
    redirect: "error",
    signal: AbortSignal.timeout(45000),
    cache: "no-store",
    referrerPolicy: "no-referrer",
  };
  if (options.method === "POST") {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(payload);
  }
  const response = await fetchImpl(url, options);
  const raw = await response.text();
  let data;
  try { data = JSON.parse(raw); } catch { data = raw; }
  return { ok: response.ok, status: response.status, data };
}

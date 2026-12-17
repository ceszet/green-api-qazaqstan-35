import { requestApi, messagePayload, filePayload } from "./api.mjs";

const $ = id => document.getElementById(id);
const output = $("response");
const methodButtons = [...document.querySelectorAll("[data-method]")];
let running = false;

function setStatus(text, kind = "") {
  $("status").textContent = text;
  $("consoleIndicator").className = "console-indicator " + kind;
}
function setBusy(busy) {
  running = busy;
  methodButtons.forEach(button => { button.disabled = busy; });
  $("copyResponse").disabled = busy || !output.value;
  $("clearResponse").disabled = busy || !output.value;
}
function credentials() {
  return {
    apiUrl: $("apiUrl").value,
    idInstance: $("idInstance").value,
    apiTokenInstance: $("apiTokenInstance").value,
  };
}
function formatResponse(data, token) {
  // Не выводим ключ доступа и webhook-токен в открытом виде.
  const text = typeof data === "string" ? data : JSON.stringify(data, (key, value) => (
    ["apiTokenInstance", "webhookUrlToken"].includes(key) && value ? "[скрыто]" : value
  ), 2);
  return token ? text.split(token).join("[скрыто]") : text;
}

async function execute(method, buildPayload = () => undefined) {
  if (running || !$("connection").reportValidity()) return;

  output.value = "";
  $("deliveryNote").hidden = true;

  setStatus("Выполняется запрос", "pending");
  setBusy(true);

  try {
    const access = credentials();
    const result = await requestApi(access, method, buildPayload());

    output.value = formatResponse(
      result.data,
      access.apiTokenInstance.trim()
    );

    setStatus(
      "GREEN-API · HTTP " + result.status,
      result.ok ? "success" : "error"
    );

    if (result.ok && method.startsWith("send") && result.data?.idMessage) {
      $("deliveryNote").hidden = false;
    }

  } catch (error) {
    let message = error.message;

    if (error.name === "TimeoutError" || error.name === "AbortError") {
      message = "Превышено время ожидания. Перед повторной отправкой проверьте WhatsApp.";
    } else if (error instanceof TypeError) {
      message = "Не удалось получить ответ. Проверьте интернет, apiUrl и CORS в DevTools. Перед повторной отправкой проверьте WhatsApp.";
    }

    output.value = JSON.stringify({ error: message }, null, 2);
    setStatus("Ошибка запроса", "error");

  } finally {
    setBusy(false);
  }
}

document.querySelectorAll("[data-method][type='button']").forEach(button => {
  button.addEventListener("click", () => execute(button.dataset.method));
});
$("connection").addEventListener("submit", event => event.preventDefault());
$("messageForm").addEventListener("submit", event => {
  event.preventDefault();
  execute("sendMessage", () => messagePayload($("messagePhone").value, $("messageText").value));
});
$("fileForm").addEventListener("submit", event => {
  event.preventDefault();
  execute("sendFileByUrl", () => filePayload(
    $("filePhone").value,
    $("fileUrl").value,
    $("fileName").value
  ));
});
$("revealToken").addEventListener("click", () => {
  const token = $("apiTokenInstance");
  const visible = token.type === "password";
  token.type = visible ? "text" : "password";
  $("revealToken").textContent = visible ? "Скрыть" : "Показать";
  $("revealToken").setAttribute("aria-pressed", String(visible));
  $("revealToken").setAttribute("aria-label", visible ? "Скрыть токен" : "Показать токен");
});
$("clearResponse").addEventListener("click", () => {
  output.value = "";
  $("deliveryNote").hidden = true;
  setStatus("Ожидание запроса");
  setBusy(false);
});
$("copyResponse").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(output.value);
    $("copyResponse").textContent = "Скопировано";
  } catch {
    output.focus(); output.select();
    $("copyResponse").textContent = "Выделено";
  }
  setTimeout(() => $("copyResponse").textContent = "Копировать", 1500);
});

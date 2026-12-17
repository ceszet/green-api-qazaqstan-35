# GREEN-API QAZAQSTAN 35

Статическое веб-приложение для проверки методов WhatsApp GREEN-API, реализованное в рамках тестового задания.

## Интерфейс

![GREEN-API QAZAQSTAN 35](docs/screenshots/interface.png)

## Возможности

| Метод GREEN-API | HTTP | Назначение |
| :-- | :-- | :-- |
| `getSettings` | GET | Получение настроек инстанса |
| `getStateInstance` | GET | Получение состояния инстанса |
| `sendMessage` | POST | Отправка текстового сообщения |
| `sendFileByUrl` | POST | Отправка файла по URL |

- Ввод `apiUrl`, `idInstance` и `apiTokenInstance`.
- Проверка входных параметров и формирование `chatId` из номера телефона.
- Отображение ответа API в поле только для чтения и HTTP-статуса.
- Обработка сетевых ошибок и ошибок API.
- Адаптивный интерфейс без внешних библиотек и собственного серверного приложения.

## Технологии и архитектура

HTML5, CSS3, JavaScript (ES Modules), Fetch API. Браузер отправляет HTTPS-запросы напрямую в GREEN-API; локальный HTTP-сервер или статический хостинг раздаёт файлы интерфейса. Сборка проекта и установка зависимостей не требуются.

## Структура проекта

```text
green-api-qazaqstan-35/
├── assets/
│   ├── qazaqstan-ornament.png
│   └── qazaqstan-skyline.png
├── docs/
│   └── screenshots/
│       └── interface.png
├── tests/
│   └── api.test.mjs
├── .gitignore
├── .nojekyll
├── api.mjs
├── app.js
├── index.html
├── README.md
└── styles.css
```

`app.js` отвечает за взаимодействие с интерфейсом, `api.mjs` - за валидацию и HTTP-запросы, `tests/api.test.mjs` - за автоматическую проверку функций API-модуля.

## Локальный запуск

Клонируйте репозиторий и перейдите в каталог проекта:

```bash
git clone https://github.com/ceszet/green-api-qazaqstan-35.git
cd green-api-qazaqstan-35
```

Запустите локальный HTTP-сервер:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Откройте в браузере [http://127.0.0.1:8000/](http://127.0.0.1:8000/).

Для остановки сервера нажмите `Ctrl+C`. Установка дополнительных зависимостей не требуется.

## Работа с приложением

1. Создайте инстанс в [личном кабинете GREEN-API](https://console.green-api.com/auth) и авторизуйте его в WhatsApp согласно документации сервиса.
2. Укажите `apiUrl`, `idInstance` и `apiTokenInstance` из личного кабинета.
3. Вызовите `getSettings` и `getStateInstance` для проверки параметров и состояния инстанса.
4. Для `sendMessage` укажите номер получателя в международном формате и текст сообщения.
5. Для `sendFileByUrl` укажите номер получателя и прямую ссылку на файл. Имя файла определяется автоматически из URL.
6. Проверьте ответы API в правой части страницы и фактическую доставку тестовых сообщений в WhatsApp. `idMessage` означает принятие сообщения в очередь, а не подтверждение доставки.

Используйте собственный или согласованный тестовый номер. Если браузер не получает ответ, проверьте параметры подключения, доступ к сети и наличие ошибок CORS в инструментах разработчика.

## Автоматические тесты

Для запуска тестов необходим Node.js 20 или новее:

```bash
node --test tests/api.test.mjs
```

Тестируются формирование URL и payload, выбор HTTP-метода, валидация и обработка ошибок. Сетевые запросы подменяются тестовой функцией; действующие учётные данные GREEN-API не требуются. Реальную доставку сообщений необходимо проверить отдельно.

## Безопасность

Ключ доступа вводится в интерфейсе и не записывается приложением в локальное хранилище или исходные файлы. Запросы выполняются на разрешённые HTTPS-хосты GREEN-API. Не публикуйте реальные токены, URL запросов с токенами, персональные данные и содержимое ответов API. В браузерных инструментах разработчика ключ может быть виден в URL запроса.

## Документация

- [Начало работы с GREEN-API](https://green-api.com/docs/before-start/)
- [GetSettings](https://green-api.com/docs/api/account/GetSettings/)
- [GetStateInstance](https://green-api.com/docs/api/account/GetStateInstance/)
- [SendMessage](https://green-api.com/docs/api/sending/SendMessage/)
- [SendFileByUrl](https://green-api.com/docs/api/sending/SendFileByUrl/)

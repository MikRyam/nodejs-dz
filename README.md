# 🎓 Node.js — домашние задания

Учебные задания по курсу Node.js. Каждое задание — отдельная папка
со своим `README.md` и запуском. Большинству заданий хватает
установленного Node.js; в заданиях 7 и 8 зависимости ставятся через `npm`.

## 📁 Задания

| № | Задание | Папка | Что внутри |
|---|---------|-------|------------|
| 3.1 | Калькулятор, модульная версия | [`3_calc/`](3_calc/) | `index.js` разбирает аргументы, операции вынесены в `add.js`, `subtract.js`, `multiply.js`, `divide.js` |
| 3.2 | Калькулятор на событиях | [`3_calcevents/`](3_calcevents/) | То же плюс `emitter.js`: операции вызываются через `EventEmitter`, события идут в обе стороны |
| 4 | Таймер обратного отсчёта | [`4_dfiz_timer/`](4_dfiz_timer/) | `setTimeout` + разбор времени вида `1 час 5 минут 10 секунд`, `1ч5м` и `1h 5m 10s` |
| 7 | Таймер с системными уведомлениями | [`7_timer_notifications/`](7_timer_notifications/) | `package.json`, зависимость `node-notifier`, модуль `notify.js` с текстом, иконкой и звуком |
| 8 | Погодный CLI | [`8_weather-cli/`](8_weather-cli/) | `package.json`, `axios`, `chalk`, `dedent-js`; погода в одном городе через OpenWeatherMap, настройки в `~/weather-data.json` |
| 8+ | Погодный CLI: несколько городов и выбор языка | [`8_weather_extended/`](8_weather_extended/) | Список городов и вывод погоды по всем сохранённым, языки `en`/`ru` (по умолчанию `en`) |
| 9 | Погодный REST API на Express | [`9_weather-api/`](9_weather-api/) | `GET /weather`, `GET/PUT /settings`; город и язык хранятся в `data/settings.json`, токен — в `.env` или переменной окружения `TOKEN` |

## 🚀 Как запускать

```bash
cd 3_calc
node index.js 5 6 add

cd ../4_dfiz_timer
node index.js 1 минута 30 секунд

cd ../7_timer_notifications
npm install
npm start -- 5

cd ../8_weather-cli
npm install
node weather.js -s Москва
node weather.js -t API_KEY
node weather.js

cd ../8_weather_extended
npm install
node weather.js -s Москва "Санкт-Петербург" Лондон
node weather.js -l ru
node weather.js

cd ../9_weather-api
npm install
TOKEN=API_KEY npm start
curl "http://localhost:3000/weather?city=Москва&lang=ru"
```

Подробности по каждому заданию — в `README.md` внутри его папки.

## 🗂️ История

Задания 3.x изначально велись отдельными репозиториями, теперь они
перенесены сюда и заархивированы:

- [MikRyam/3_calc](https://github.com/MikRyam/3_calc)
- [MikRyam/3_calcevents](https://github.com/MikRyam/3_calcevents)

## 🧠 Пройденные темы

- модули CommonJS (`require` / `module.exports`);
- `process.argv` — аргументы командной строки;
- `EventEmitter` — события и подписки;
- таймеры `setTimeout` и event loop;
- инициализация NPM-проекта и управление зависимостями;
- системные уведомления через `node-notifier`;
- HTTP-запросы к API через `axios`;
- хранение настроек в JSON в домашней папке;
- разбор флагов CLI и переменные окружения;
- передача параметров запроса и локализация ответа API;
- валидация входных данных и коды возврата (`process.exit`);
- создание REST API на Express: маршруты, middleware, роутеры, обработка ошибок;
- исходящие HTTP-запросы через встроенный `fetch` и переменные окружения из `.env`.

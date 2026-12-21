# 🌤️ Погодный REST API

Express-сервер, который выступает прослойкой между клиентами и OpenWeatherMap API.
Принимает название города и возвращает данные о погоде в структурированном JSON.

## 📁 Структура проекта

```
9_weather-api/
├── index.js                     # точка входа: middleware, роутеры, обработка ошибок
├── weather/
│   └── weather.js               # GET /weather
├── settings/
│   └── settings.js              # GET /settings, PUT /settings
├── services/
│   ├── api.service.js           # запрос к OpenWeatherMap через fetch
│   └── storage.service.js       # хранение настроек в data/settings.json
├── data/
│   └── settings.json            # создаётся при первом сохранении города
├── package.json
└── package-lock.json
```

## 🚀 Запуск

Требуется Node.js 22+ (используются встроенный `fetch` и флаг
`--env-file-if-exists`).

Ключ OpenWeatherMap задаётся в файле `.env` в корне проекта:

```env
TOKEN=ваш_ключ_OpenWeatherMap
```

Затем:

```bash
npm install
npm start
```

Сервер запускается на `http://localhost:3000`. Порт можно изменить
переменной окружения `PORT`:

```bash
PORT=8000 npm start
```

Токен также можно передать напрямую через переменную окружения — она имеет
приоритет над `.env`:

```bash
TOKEN=ваш_ключ_OpenWeatherMap npm start
```

Файл `.env` добавлен в `.gitignore`, чтобы ключ не попал в репозиторий.

## 🔌 Эндпоинты

### `GET /weather`

Возвращает погоду для города:

- `city` — необязательный query-параметр. Если передан, используется он;
  если нет — берётся город, сохранённый через `PUT /settings`.
- `lang` — необязательный язык описания погоды: `en` или `ru`. Приоритет:
  query-параметр `lang` → язык из `PUT /settings` → `en`. Параметр в запросе
  действует разово и не меняет сохранённую настройку.

```bash
curl "http://localhost:3000/weather?city=Москва&lang=ru"
curl "http://localhost:3000/weather"
```

Ответ:

```json
{
  "success": true,
  "data": {
    "city": "Москва",
    "description": "пасмурно",
    "temperature": 3,
    "feelsLike": 1,
    "humidity": 80,
    "windSpeed": 2,
    "icon": "04d"
  }
}
```

### `GET /settings`

Показывает сохранённые город и язык.

```bash
curl "http://localhost:3000/settings"
```

Ответ:

```json
{
  "success": true,
  "data": {
    "city": "Москва",
    "lang": "ru"
  }
}
```

Если город ещё не задан, `city` будет `null`. Язык по умолчанию — `en`.

### `PUT /settings`

Сохраняет город и/или язык по умолчанию для `GET /weather` без
соответствующих query-параметров. Тело запроса — JSON; можно передать одно
поле или оба, непереданные настройки сохраняются:

```bash
curl -X PUT "http://localhost:3000/settings" \
  -H "Content-Type: application/json" \
  -d '{"city":"Москва","lang":"ru"}'

curl -X PUT "http://localhost:3000/settings" \
  -H "Content-Type: application/json" \
  -d '{"lang":"en"}'
```

Ответ:

```json
{
  "success": true,
  "data": {
    "city": "Москва",
    "lang": "ru"
  }
}
```

Допустимые значения `lang` — `en` и `ru`. Если тело пустое или не содержит
`city`/`lang`, возвращается `400`.

## 🛡️ Ошибки

Все ошибки возвращаются в виде JSON:

```json
{
  "success": false,
  "message": "Неверно указан город: Атлантида"
}
```

| Статус | Когда возникает |
| --- | --- |
| `400` | не передан город, неподдерживаемый язык, некорректный JSON |
| `401` | неверный токен OpenWeatherMap |
| `404` | город не найден или маршрут не существует |
| `500` | не задан `TOKEN` или внутренняя ошибка |
| `502` | недоступен сервис погоды или прочая ошибка внешнего API |

# AI Services Client

React SPA для работы с AI API сервисами: ChatterBlast (чат), DreamWeaver (генерация изображений), MindReader (распознавание объектов).

## Структура проекта

```
ai-client/
├── public/
│   └── index.html
├── src/
│   ├── context/
│   │   └── TokenContext.js      # Хранение API токена в localStorage
│   ├── components/
│   │   ├── Navbar.js            # Навигация
│   │   ├── TokenModal.js        # Модал ввода токена
│   │   └── ErrorBanner.js       # Отображение ошибок
│   ├── pages/
│   │   ├── Home.js              # Главная страница
│   │   ├── ChatterBlast.js      # Чат-бот
│   │   ├── DreamWeaver.js       # Генератор изображений
│   │   └── MindReader.js        # Распознавание объектов
│   ├── services/
│   │   └── api.js               # Все API вызовы
│   ├── App.js
│   └── index.js
└── package.json
```

## Быстрый старт

### 1. Установить зависимости
```bash
npm install
```

### 2. Настроить URL сервера

В файле `src/services/api.js`, первая строка:
```js
const BASE_URL = '';
```
По умолчанию запросы идут на тот же хост (прокси или production).
Для разработки с отдельным сервером:
- Либо укажи `const BASE_URL = 'https://testuser1-task1-3847.infra.wsk17.dev';`
- Либо добавь в `package.json` проксирование:
```json
"proxy": "https://testuser1-task1-3847.infra.wsk17.dev"
```

### 3. Запустить dev-сервер
```bash
npm start
```
Откроется на http://localhost:3000

### 4. Сборка для деплоя
```bash
npm run build
```
Папка `build/` готова к деплою на статический хостинг.

## Получение API токена

1. Зайди на сервер: https://testuser1-task1-3847.infra.wsk17.dev
2. Открой **Admin Panel** (логин: demo1, пароль: skills2023d1)
3. Сгенерируй API токен в разделе управления пользователями/токенами
4. В приложении нажми **"Введите токен"** в шапке и вставь токен

Токен хранится в `localStorage` — не нужно вводить повторно после перезагрузки.

## Деплой на сервер

### Вариант А — статические файлы (nginx/apache)
```bash
npm run build
# Скопируй содержимое папки build/ в /var/www/html/ или аналог
```

Для React Router необходимо настроить сервер, чтобы все маршруты возвращали index.html.

**nginx:**
```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

### Вариант Б — запуск через serve
```bash
npm install -g serve
npm run build
serve -s build -l 80
```

## Загрузка на GitHub

```bash
git init
git add .
git commit -m "Initial commit: AI Services SPA"
git remote add origin https://github.com/ВАШ_АККАУНТ/ai-client.git
git push -u origin main
```

## Реализованные требования

| Требование | Статус |
|---|---|
| SPA на React с маршрутизацией | ✅ |
| Токен в localStorage, не сбрасывается при перезагрузке | ✅ |
| Главная: список сервисов в алфавитном порядке | ✅ |
| Обработка ошибок 400/401/403/503 | ✅ |
| ChatterBlast: анимация печатающей машинки | ✅ |
| ChatterBlast: опрос сервера каждые 1 сек | ✅ |
| ChatterBlast: кнопка отправки отключена пока идёт ответ | ✅ |
| ChatterBlast: кнопка нового диалога | ✅ |
| DreamWeaver: прогресс-бар в % | ✅ |
| DreamWeaver: fade-in предварительных изображений | ✅ |
| DreamWeaver: опрос каждые 2 сек | ✅ |
| DreamWeaver: сохранение изображения | ✅ |
| DreamWeaver: upscale / zoom in / zoom out | ✅ |
| DreamWeaver: кнопка увеличения/уменьшения (scale) | ✅ |
| MindReader: загрузка файла | ✅ |
| MindReader: отображение bounding boxes с метками | ✅ |
| MindReader: счётчик объектов | ✅ |
| MindReader: кнопка отключена во время загрузки | ✅ |

## Что НЕ могу сделать за тебя (требует ручных действий)

1. **Создать GitHub репозиторий** — нужен твой GitHub аккаунт. Зайди на github.com → New Repository → назови `ai-client` → следуй инструкциям выше
2. **Загрузить на сервер** — нужен доступ к хостингу/серверу по SSH или FTP
3. **Получить реальный API токен** — зайди в админ панель сервера вручную
4. **Тестировать с живым сервером** — я не могу обращаться к серверу напрямую из этой среды

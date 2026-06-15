# Travel Marketplace — Frontend

React + TypeScript + Tailwind CSS. Интерфейс маркетплейса туров.

## Запуск

1. Убедитесь, что backend запущен на `http://localhost:3000` (см. `backend/`).
2. Скопируйте `.env.example` в `.env` при необходимости.
3. Установите зависимости и запустите dev-сервер:

```bash
npm install
npm run dev
```

Приложение откроется на [http://localhost:5173](http://localhost:5173).

## Возможности

- **Гость:** каталог туров, поиск и фильтры по категориям и цене, карточка тура с отзывами, регистрация и вход.
- **Пользователь:** бронирование, история заказов, профиль с аватаром, отзывы.
- **Администратор:** CRUD туров, категорий и провайдеров, управление бронированиями, модерация отзывов.

Swagger API: [http://localhost:3000/api](http://localhost:3000/api)

### Изображения (аватары, логотипы)

1. `POST /files/upload` — файл сохраняется на сервере, в ответе `{ fileName }`.
2. URL для БД и отображения: `{VITE_API_URL}/files/{fileName}` (см. `src/lib/media.ts`).

## Сборка

```bash
npm run build
npm run preview
```

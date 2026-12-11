# Электронная очередь КФУ — фронтенд-база

React 18 + TypeScript + Vite + Redux Toolkit + Ant Design 5 + Tailwind CSS + React Router v6.


## Запуск

```bash
npm install
npm start        # dev-сервер Vite
npm run build    # сборка (tsc + vite build)
```

## Структура

```
src/
  api/
    mockApi.ts   — мок-API (имитирует будущий Spring backend: CRUD услуги/кабинеты/операторы, талоны, табло)
  layouts/       — общий каркас с боковым меню
  pages/
    KioskPage.tsx    — киоск самозаписи: выбор услуги, талон, авто-возврат через 60 с
    OperatorPage.tsx — панель оператора: вход по логину, вызвать/завершить/отменить, пауза
    BoardPage.tsx    — общее табло: крупный номер + кабинет, звуковой сигнал
    AdminPage.tsx    — админка: CRUD услуг, кабинетов, операторов (связь M:N с услугами)
  mocks/data.ts  — мок-данные (услуги A–D, кабинеты, операторы ivanov/petrova/sidorov/smirnova)
  store/         — Redux Toolkit (сессия оператора)
  types/         — типы сущностей из ТЗ (Service, Cabinet, Operator, Ticket)
```


## Демо-режим

Все данные замоканы в памяти и сбрасываются при перезагрузке страницы.
Талоны генерируются с префиксом услуги и инкрементом в рамках дня (A-001, A-002, …).

# Copilot Instructions for AI Coding Agents

## Project Overview
This project appears to be a Node.js application with a focus on user management, statistics, and task display. The architecture is organized into several key directories:
- `routes/`: Contains API route definitions (see `api.js`).
- `public/`: Frontend assets, including JS for UI components (`task-cards.js`, `user-cards.js`) and styles (`style.css`).
- `views_hbs/`: Handlebars templates for rendering pages (`index.hbs`, `tasks.hbs`).
- `user-stats/`: JSON files storing per-user statistics.
- `users.json`: Central user data file.

## Key Patterns & Conventions
- **User Data**: All user information is stored in `users.json`. Individual statistics are kept in separate files under `user-stats/`.
- **Frontend/Backend Separation**: UI logic is in `public/`, while server/API logic is in `routes/`.
- **Templating**: Uses Handlebars (`.hbs`) for server-side rendering.
- **API Design**: All API endpoints are defined in `routes/api.js`. Follow existing patterns for new endpoints.
- **Static Assets**: Place new JS/CSS in `public/` and reference them from templates in `views_hbs/`.

## Developer Workflows
- **Start Server**: Use `nodemon` for development. Run with `npx nodemon` or `npm start` if defined in `package.json`.
- **Edit Data**: Update `users.json` for user changes; add new stats files in `user-stats/` for new users.
- **Frontend Changes**: Edit JS/CSS in `public/`, update templates in `views_hbs/`.
- **API Changes**: Modify or add routes in `routes/api.js`.

## Integration Points
- **No external database**: All data is file-based (JSON).
- **No explicit test framework detected**: If adding tests, document the convention in this file.
- **No build step required**: Directly run with Node.js.

## Examples
- To add a new user: Update `users.json` and create a corresponding stats file in `user-stats/`.
- To add a new API endpoint: Edit `routes/api.js` following the existing structure.
- To update UI: Edit JS in `public/` and update Handlebars templates in `views_hbs/`.

## Recommendations for AI Agents
- Always validate changes to `users.json` and `user-stats/` for correct JSON format.
- Follow the file-based data management pattern; do not introduce a database unless requested.
- Reference existing API and UI patterns when extending functionality.
- Document any new conventions or workflows in this file for future agents.

---
_If any section is unclear or missing important details, please provide feedback to improve these instructions._

# Інструкції Copilot для AI агентів (українською)

## Огляд проєкту
Це Node.js застосунок, основна мета якого — керування користувачами, статистикою та відображенням завдань. Архітектура містить такі основні директорії:
- `routes/`: API маршрути (див. `api.js`).
- `public/`: Фронтенд-асети, JS для UI (`task-cards.js`, `user-cards.js`), стилі (`style.css`).
- `views_hbs/`: Шаблони Handlebars (`index.hbs`, `tasks.hbs`).
- `user-stats/`: JSON-файли зі статистикою користувачів.
- `users.json`: Основний файл даних користувачів.

## Ключові патерни та конвенції
- **Дані користувачів**: Вся інформація зберігається у `users.json`. Статистика — у файлах `user-stats/`.
- **Розділення фронтенду/бекенду**: UI — у `public/`, логіка сервера/API — у `routes/`.
- **Шаблони**: Використовується Handlebars (`.hbs`).
- **API**: Всі ендпоінти — у `routes/api.js`. Дотримуйтесь існуючих патернів.
- **Статичні файли**: Нові JS/CSS — у `public/`, підключати через шаблони у `views_hbs/`.

## Робочі процеси розробника
- **Запуск сервера**: Використовуйте `nodemon`. Запуск — `npx nodemon` або `npm start` (якщо є у `package.json`).
- **Редагування даних**: Оновлюйте `users.json`, додавайте нові файли у `user-stats/` для нових користувачів.
- **Зміни у фронтенді**: Редагуйте JS/CSS у `public/`, шаблони у `views_hbs/`.
- **Зміни API**: Додавайте/редагуйте маршрути у `routes/api.js`.

## Точки інтеграції
- **Без зовнішньої БД**: Всі дані — у JSON-файлах.
- **Тестів не виявлено**: Якщо додаєте тести, опишіть конвенцію у цьому файлі.
- **Без build-етапу**: Запуск напряму через Node.js.

## Приклади
- Додати користувача: Оновіть `users.json` + створіть файл у `user-stats/`.
- Додати API-ендпоінт: Редагуйте `routes/api.js` за існуючим шаблоном.
- Оновити UI: Редагуйте JS у `public/`, шаблони у `views_hbs/`.

## Рекомендації для AI агентів
- Завжди перевіряйте коректність JSON у `users.json` та `user-stats/`.
- Дотримуйтесь файлової моделі даних, не додавайте БД без запиту.
- Орієнтуйтесь на існуючі патерни API та UI.
- Документуйте нові конвенції у цьому файлі для майбутніх агентів.

---
_Якщо щось незрозуміло або бракує деталей — повідомте для покращення інструкцій._

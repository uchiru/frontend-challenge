# Cat Pinterest

Тестовое frontend-приложение для просмотра котиков из [TheCatAPI](https://thecatapi.com) с вкладками:
- `Все котики`
- `Любимые котики`

Реализовано:
- загрузка котиков пачками из API;
- бесконечная прокрутка (`IntersectionObserver`);
- добавление/удаление из избранного;
- хранение избранных котиков в `localStorage`;
- состояния загрузки / ошибки / пустого списка;
- адаптивная сетка карточек;
- деплой на GitHub Pages через GitHub Actions.

## Технологии

- React 19
- TypeScript
- Vite
- ESLint

## Локальный запуск

```bash
npm install
npm run dev
```

По умолчанию приложение будет доступно на [http://localhost:5173](http://localhost:5173).

## Сборка

```bash
npm run build
```

Собранный production-бандл попадет в директорию `dist/`.

## Линтинг

```bash
npm run lint
```

## Настройка API-ключа (опционально)

Приложение работает без ключа, но при желании можно добавить ключ TheCatAPI:

1. Создайте файл `.env.local`
2. Добавьте переменную:

```bash
VITE_CAT_API_KEY=your_api_key_here
```

## Деплой на GitHub Pages

В репозитории настроен workflow [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml).

Как работает деплой:
1. На `push` в `master` или `main` запускается GitHub Actions pipeline.
2. Выполняются `npm ci`, `npm run lint`, `npm run build`.
3. Артефакт `dist` публикуется в GitHub Pages.

Ожидаемый URL опубликованного сайта:

`https://<github-username>.github.io/<repository-name>/`

Для этого нужно включить в настройках репозитория:
- `Settings -> Pages -> Build and deployment -> Source: GitHub Actions`.

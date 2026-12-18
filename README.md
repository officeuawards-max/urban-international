# URBAN International

[Открыть сайт](https://animated--urban-international-preview-14dec.netlify.app/)

Двуязычный сайт международной премии в сфере недвижимости. Включает анимированную презентацию награды, критерии оценки, категории, пакеты участия и форму запроса приглашения.

## Локальный запуск

Понадобятся Node.js 22.12+ и npm.

~~~sh
npm ci
npm run dev
~~~

## Сборка для сервера

Выполните `npm run build`. Скопируйте `index.html`, `assets/` и `media/` из `dist/` в корень домена. Используйте HTTPS. Файл `dist/URBAN International.html` можно открыть автономно.

## Подключение заявок

Сейчас форма проверяет данные локально. Перед приёмом заявок подключите серверный обработчик в функции `submit` файла `src/Application.jsx` после проверки полей. Подтверждайте отправку только после успешного ответа сервера.

Передавайте пакет участия из `formRef.current.elements.namedItem("package").value`, регион `regionId`, страну `country`, поля `values`, согласия `consent` и `marketing`, язык `language`. Тексты формы находятся в `src/content.js`.

## Файлы проекта

- `src/animated.jsx` и `src/animated.css` — структура и оформление страницы.
- `src/Packages.jsx` и `src/packages.css` — условия пакетов и их анимация.
- `src/useSectionMotion.js` — анимации разделов.
- `public/media/` — фотографии, шрифты и GIF регионов.

## Анимации регионов

Готовые GIF уже входят в сайт. Для повторной генерации из `public/media/regions.webp` установите `npm install --no-save --package-lock=false sharp@0.35.5` и выполните `node scripts/region-loops.cjs`. Скрипт перезапишет шесть файлов `living-*.gif`.

## Загрузка для размещения на сервере

[Готовая сборка и инструкция для IT](https://github.com/officeuawards-max/urban-international/releases/latest) доступны в разделе Releases. Для загрузки на сервер достаточно содержимого папки `site` из архива.

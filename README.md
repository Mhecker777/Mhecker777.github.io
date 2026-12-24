# Сайт Марка Воронова

Обычные HTML, CSS и JS, ставить ничего не нужно. Открывается двойным кликом по `index.html`.

**Docker:** из этой папки

```bash
docker compose up -d --build    # запустить, сайт будет на http://localhost:8080
docker compose down             # остановить
PORT=3000 docker compose up -d  # другой порт, если 8080 занят
```

После правок снова выполнить первую команду, она пересоберёт образ.

**Фото:** вырезанное для первого экрана в `img/mark.webp` (без фона), селфи в `img/selfie.webp`, команда НТО в `img/team.jpg`.

**Тексты:** русский прямо в `index.html`, английский рядом, в `data-en`. Ответы чата в начале `js/main.js`.

**История «Кто я такой»:** тексты шагов в `index.html` (`<ol class="beats">`), фигуры из точек в `js/main.js` (`SHAPES`, в том же порядке). Портрет из точек записан строкой `FACE`.

**Порядок проектов:** блоки `<article class="slide">` в `index.html`, цвета карточек в `css/style.css` (`data-tone`).

**Версии:** папка под git. Список версий: `git log --oneline`. Сохранить свои правки: `git add -A && git commit -m "что поменял"`. Посмотреть старую версию с Новосибирском: `git switch --detach v2-s-novosibirskom`, вернуться: `git switch main`.

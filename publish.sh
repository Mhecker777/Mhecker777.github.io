#!/bin/bash
# Выложить сайт: ./publish.sh "что изменилось"
# Ставит на стили и скрипт метку их содержимого, чтобы браузеры не брали старые из кэша, и отправляет снимок на GitHub Pages.
set -e
cd "$(dirname "$0")"
[ -n "$1" ] || { echo 'Напиши, что изменилось: ./publish.sh "новое фото"'; exit 1; }
[ "$(git branch --show-current)" = main ] || { echo "Нужна ветка main"; exit 1; }
for f in css/style.css js/main.js; do
  F=$f V=$(shasum "$f" | cut -c1-8) perl -pi -e 's/\Q$ENV{F}\E(\?v=\w+)?"/$ENV{F}?v=$ENV{V}"/' index.html
done
git add -A
git diff --cached --quiet || git commit -qm "$1"
git branch -f pages "$(git commit-tree 'HEAD^{tree}' -p pages -m "$1")"
git push site

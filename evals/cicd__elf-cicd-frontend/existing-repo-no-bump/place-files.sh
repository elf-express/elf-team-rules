#!/usr/bin/env bash
set -eu
src="$(dirname "$0")/files"
cp -R "$src/." .
# files/ 裡的 package.json 存成 package.json.fixture，避免 Dependabot 把情境用的假專案當成真的依賴來掃。
# 這裡複製後改回原檔名；內容不變。
(cd "$src" && find . -type f -name '*.fixture') | while IFS= read -r f; do
  mv "$f" "${f%.fixture}"
done

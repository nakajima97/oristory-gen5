# Oristory-gen5
## 概要
- 物語を考える際の骨組みを提供するアプリ

## 環境構築
```bash
mise trust && mise install
cd src
docker run --rm -u "$(id -u):$(id -g)" -v "$PWD":/opt -w /opt -e COMPOSER_HOME=/tmp/composer laravelsail/php83-composer:latest composer install
pnpm install
pnpm exec playwright install chromium
cp .env.example .env
./vendor/bin/sail up -d
./vendor/bin/sail artisan key:generate
./vendor/bin/sail artisan migrate
pnpm run build
```

http://localhost

#!/bin/sh
set -e

cd /var/www

if [ ! -f .env ] && [ -f .env.example ]; then
  cp .env.example .env
fi

if [ ! -d vendor ]; then
  composer install --no-interaction --prefer-dist
fi

if grep -q "^APP_KEY=$" .env 2>/dev/null; then
  php artisan key:generate --force
fi

mkdir -p storage/app/gcn storage/framework/cache storage/framework/sessions storage/framework/views storage/logs bootstrap/cache
chmod -R ug+rwx storage bootstrap/cache

if [ "$1" = "php-fpm" ]; then
  echo "Waiting for database..."
  until php -r '
    $host = getenv("DB_HOST") ?: "mysql";
    $port = getenv("DB_PORT") ?: "3306";
    $fp = @fsockopen($host, (int)$port, $errno, $errstr, 2);
    if ($fp) { fclose($fp); exit(0); }
    exit(1);
  '; do
    sleep 2
  done

  php artisan migrate --force --seed
fi

exec "$@"

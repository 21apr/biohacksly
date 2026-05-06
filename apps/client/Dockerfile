# Stage 1: Build
FROM node:20-alpine AS build

WORKDIR /app

# Копируем файлы для установки зависимостей всего монорепозитория
COPY package*.json ./
COPY apps/client/package*.json ./apps/client/
# Если есть shared пакеты, добавь их сюда:
# COPY packages/shared ./packages/shared

RUN npm install

# Копируем исходный код
COPY apps/client ./apps/client

# Собираем проект
WORKDIR /app/apps/client
RUN npm run build

# Stage 2: Serve
FROM nginx:stable-alpine

# Копируем конфиг для Nginx (опционально, если нужен роутинг React)
# COPY apps/client/nginx.conf /etc/nginx/conf.d/default.conf

# Копируем билд из первого этапа
COPY --from=build /app/apps/client/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
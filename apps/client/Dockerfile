# Stage 1: Build
FROM node:20-alpine AS build

WORKDIR /app

# Копируем файлы для установки зависимостей всего монорепозитория
COPY package*.json ./
COPY apps/client/package*.json ./apps/client/
COPY packages/shared/package*.json ./packages/shared/

RUN npm install

# Копируем исходный код
COPY apps/client ./apps/client
COPY packages/shared ./packages/shared

# Собираем проект
WORKDIR /app/apps/client
RUN npm run build

# Stage 2: Serve
FROM nginx:stable-alpine

# Копируем наш кастомный конфиг
COPY apps/client/nginx.conf /etc/nginx/conf.d/default.conf

# Копируем билд
COPY --from=build /app/apps/client/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
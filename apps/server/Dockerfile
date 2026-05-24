# Этап 1: Сборка (Build)
FROM node:20-alpine AS builder

WORKDIR /app

# Копируем package.json всего монорепозитория, серверной части и shared-пакета
COPY package*.json ./
COPY apps/server/package*.json ./apps/server/
COPY packages/shared/package*.json ./packages/shared/

# Устанавливаем все зависимости (включая devDependencies для компиляции TS)
RUN npm install

# Копируем исходный код сервера и shared-пакет
COPY apps/server ./apps/server
COPY packages/shared ./packages/shared

# Переходим в директорию сервера и билдим TS в JS
WORKDIR /app/apps/server
RUN npm run build

# Этап 2: Запуск (Production)
FROM node:20-alpine

WORKDIR /app

# Копируем только package.json сервера
COPY apps/server/package*.json ./

# Устанавливаем только production зависимости (без TS, nodemon и т.д.)
RUN npm install --omit=dev

# Копируем скомпилированный код из первого этапа
COPY --from=builder /app/apps/server/dist ./dist

# Открываем порт
EXPOSE 3000

# Запуск сервера
CMD ["node", "dist/index.js"]
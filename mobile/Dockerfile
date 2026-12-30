# Stage 1: Build Expo Web bundle tĩnh hiệu năng cao
FROM node:20-alpine AS builder

WORKDIR /app

ARG EXPO_PUBLIC_API_URL=http://localhost:8000/api/v1
ENV EXPO_PUBLIC_API_URL=${EXPO_PUBLIC_API_URL}

COPY package.json package-lock.json* ./
RUN npm install --legacy-peer-deps

COPY . .
RUN npx expo export --platform web

# Stage 2: Phục vụ giao diện người dùng qua Nginx Alpine siêu nhẹ
FROM nginx:1.27-alpine

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 8081

CMD ["nginx", "-g", "daemon off;"]

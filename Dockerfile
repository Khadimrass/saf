# 1. Le site React (TypeScript, Vite, three.js)
FROM node:22-slim AS front
WORKDIR /front
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# 2. L'API Python, qui sert aussi le site. Le modèle est déjà entraîné : numpy et scipy ne sont pas nécessaires ici
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY saf ./saf
COPY --from=front /front/dist ./frontend/dist

ENV WEB_DIR=/app/frontend/dist PYTHONUNBUFFERED=1
EXPOSE 8000
CMD ["sh", "-c", "uvicorn saf.api:app --host 0.0.0.0 --port ${PORT:-8000} --proxy-headers --forwarded-allow-ips='*'"]

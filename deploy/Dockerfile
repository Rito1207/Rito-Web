# syntax=docker/dockerfile:1
FROM node:22-bookworm-slim AS tools
WORKDIR /rito
COPY package*.json ./
RUN npm ci
COPY scripts/demo-database.cjs scripts/

FROM tools AS build
COPY src src
COPY public public
COPY scripts scripts
COPY index.html vite.config.js demoPorts.js ./
RUN npm run build -- --mode hosted

FROM nginx:stable-alpine AS web
COPY --from=build /rito/dist /usr/share/nginx/html
COPY deploy/site.conf.template /etc/nginx/templates/default.conf.template

FROM tools AS chatbot
WORKDIR /app
COPY --from=chat_src package*.json ./
RUN npm ci --omit=dev
COPY --from=chat_src server.js ./
COPY --from=chat_src handlers handlers
COPY --from=chat_src services services
COPY --from=chat_src knowledge knowledge
COPY --from=chat_src public public
COPY --from=chat_src database database
USER node
CMD ["node","--require","/rito/scripts/demo-database.cjs","server.js"]

FROM tools AS loan
WORKDIR /app
COPY --from=loan_src package*.json ./
RUN npm ci --omit=dev
COPY --from=loan_src server.js ./
COPY --from=loan_src routes routes
COPY --from=loan_src services services
COPY --from=loan_src database database
USER node
CMD ["node","--require","/rito/scripts/demo-database.cjs","server.js"]

FROM node:22-bookworm-slim AS dashboard
WORKDIR /app
COPY --from=dash_src package*.json ./
RUN npm ci --omit=dev
COPY --from=dash_src server.js ./
COPY --from=dash_src public public
COPY --from=dash_src assets assets
RUN mkdir -p config data documents && echo '{}' > config/master-data.json && chown -R node:node data documents
USER node
CMD ["node","server.js"]

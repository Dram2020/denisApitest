FROM node:18-alpine

ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

WORKDIR /app

COPY package*.json ./
RUN if [ "$NODE_ENV" = "development" ]; then npm install; else npm install --omit=dev; fi

COPY . .

EXPOSE 4100

CMD ["node", "src/index.js"]

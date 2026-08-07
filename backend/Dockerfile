FROM node:18-alpine
WORKDIR /app
COPY package.json tsconfig.json ./
COPY src ./src
RUN npm install
RUN npm run build
ENV NODE_ENV=production
CMD ["node","dist/index.js"]

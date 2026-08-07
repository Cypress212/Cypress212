FROM node:18-alpine
WORKDIR /app
COPY package.json ./
COPY src ./src
RUN npm install
CMD ["npm","start"]

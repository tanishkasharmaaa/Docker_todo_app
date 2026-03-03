FROM node:18-alpine
WORKDIR /todo_app
COPY ./package.json ./
COPY . .
RUN npm install
EXPOSE 3000
CMD ["npm","run","dev"]
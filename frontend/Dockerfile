FROM node:20

WORKDIR /app

# Копіюємо package.json і ставимо залежності
COPY package*.json ./
RUN npm install

# Копіюємо решту коду
COPY . .

# Запускаємо дев-сервер на 3000 порту
CMD ["npm", "start"]

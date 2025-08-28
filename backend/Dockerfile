FROM python:3.11


WORKDIR /app


# Встановлюємо залежності
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt


# Копіюємо код
COPY . .


# Створимо директорію для вкладень
RUN mkdir -p /app/uploads


# Запуск
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
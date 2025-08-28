import os
import sys
from logging.config import fileConfig
from sqlalchemy import create_engine, pool
from alembic import context

# Додаємо шлях до проекту
sys.path.insert(0, os.path.realpath(os.path.join(os.path.dirname(__file__), '..')))

# Імпортуємо Base і всі моделі
from app.models import Base, User, Message, File
print("Models imported:", User, Message, File)
# Alembic config
config = context.config

# Логування
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Мета дані моделей
target_metadata = Base.metadata

# Беремо URL з оточення (Docker Compose)
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@db:5432/mydb")


def run_migrations_offline():
    context.configure(
        url=DATABASE_URL,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )
    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online():
    connectable = create_engine(DATABASE_URL, poolclass=pool.NullPool)
    with connectable.connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata)
        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()

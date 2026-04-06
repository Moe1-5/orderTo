import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv(
    "DATABASE_URL", "postgresql://orderto:orderto_db_pass@localhost:5432/orderto"
)
SECRET_KEY = os.getenv("SECRET_KEY", "changeme-super-secret-key-64-chars-long-here")
CORS_ORIGIN = os.getenv("CORS_ORIGIN", "http://localhost")

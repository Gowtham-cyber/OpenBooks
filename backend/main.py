
import os

import psycopg
from psycopg.rows import dict_row
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

DB_CONFIG = {
    "host": os.getenv("DB_HOST"),
    "port": os.getenv("DB_PORT", "5432"),
    "dbname": os.getenv("DB_NAME"),
    "user": os.getenv("DB_USER"),
    "password": os.getenv("DB_PASSWORD"),
}

app = FastAPI(
    title="OpenBooks API",
    description="Backend API for the OpenBooks digital library",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=["*"],
)


def get_db_connection():
    try:
        return psycopg.connect(**DB_CONFIG, row_factory=dict_row)
    except psycopg.Error:
        raise HTTPException(
            status_code=503,
            detail="Database connection unavailable",
        )


@app.get("/")
def home():
    return {
        "message": "Welcome to OpenBooks API",
        "status": "running",
        "version": "1.0.0",
    }


@app.get("/health")
def health_check():
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("SELECT 1")
        return {
            "status": "healthy",
            "service": "openbooks-backend",
            "database": "connected",
        }
    except HTTPException:
        raise
    except psycopg.Error:
        raise HTTPException(
            status_code=503,
            detail="Database health check failed",
        )


@app.get("/api/books")
def get_books(search: str = ""):
    with get_db_connection() as conn:
        with conn.cursor() as cur:
            if search:
                cur.execute(
                    """
                    SELECT id, title, author, category,
                           cover, description, read_url
                    FROM books
                    WHERE title ILIKE %s
                       OR author ILIKE %s
                       OR category ILIKE %s
                    ORDER BY id
                    """,
                    (f"%{search}%", f"%{search}%", f"%{search}%"),
                )
            else:
                cur.execute(
                    """
                    SELECT id, title, author, category,
                           cover, description, read_url
                    FROM books
                    ORDER BY id
                    """
                )

            return cur.fetchall()


@app.get("/api/books/{book_id}")
def get_book(book_id: int):
    with get_db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT id, title, author, category,
                       cover, description, read_url
                FROM books
                WHERE id = %s
                """,
                (book_id,),
            )

            book = cur.fetchone()

            if book is None:
                raise HTTPException(
                    status_code=404,
                    detail="Book not found",
                )

            return book


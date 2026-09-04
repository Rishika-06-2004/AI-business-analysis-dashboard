import os
import psycopg
from dotenv import load_dotenv

load_dotenv("backend/.env")

database_url = os.getenv("DATABASE_URL")

try:
    connection = psycopg.connect(database_url)

    print("✅ PostgreSQL connection successful!")

    with connection.cursor() as cursor:
        cursor.execute("""
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = 'public'
            ORDER BY table_name;
        """)

        tables = cursor.fetchall()

        print("\n📋 Tables in ai_business_dashboard:")

        for table in tables:
            print(" -", table[0])

    connection.close()

except Exception as error:
    print("❌ Database connection failed!")
    print(error)
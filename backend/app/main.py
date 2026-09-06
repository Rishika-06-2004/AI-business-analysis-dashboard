from fastapi import FastAPI

app = FastAPI()


@app.get("/")
def home():
    return {"message": "AI Business Analysis Dashboard Backend is running!"}
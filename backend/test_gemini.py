import os
from dotenv import load_dotenv
from google import genai
from google.genai import errors

load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)

try:
    response = client.models.generate_content(
        model="gemini-3-flash-preview",
        contents="Explain business analysis in simple words."
    )
    print(response.text)

except errors.APIError as e:
    print(f"Gemini API error: {e}")
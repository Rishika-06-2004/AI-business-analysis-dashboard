from pydantic import BaseModel, field_validator


class ChatRequest(BaseModel):
    file_id: str
    question: str

    @field_validator("question")
    @classmethod
    def question_must_not_be_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Question must not be empty.")
        return value


class ChatResponse(BaseModel):
    file_id: str
    answer: str
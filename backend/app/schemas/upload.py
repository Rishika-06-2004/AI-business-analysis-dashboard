from typing import Literal
from uuid import UUID

from pydantic import BaseModel


class UploadResponse(BaseModel):
    file_id: UUID
    filename: str
    file_type: Literal["pdf", "csv", "xlsx", "xls", "txt", "md"]
    status: Literal["uploaded"]
    size_bytes: int
    file_token: str
from typing import Literal
from uuid import UUID

from pydantic import BaseModel


FileType = Literal["pdf", "csv", "xlsx", "xls", "txt", "md"]


class UploadResponse(BaseModel):
    file_id: UUID
    filename: str
    file_type: FileType
    status: Literal["uploaded"]
    size_bytes: int
    file_token: str


class UploadUrlRequest(BaseModel):
    filename: str


class UploadUrlResponse(BaseModel):
    file_id: UUID
    filename: str
    file_type: FileType
    upload_url: str


class UploadCompleteRequest(BaseModel):
    file_id: UUID
    filename: str
    organization_id: UUID | None = None

from pydantic import BaseModel, EmailStr
from typing import Optional, Literal


class SignupRequest(BaseModel):
    # Personal information
    first_name: str
    last_name: str
    email: EmailStr
    gender: str
    country: str
    password: str

    # Organization information
    in_organization: Literal["yes", "no"] = "no"

    organization_name: Optional[str] = None
    industry: Optional[str] = None
    org_address: Optional[str] = None
    org_country: Optional[str] = None
    org_state: Optional[str] = None
    org_city: Optional[str] = None
    org_zip_code: Optional[str] = None

class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class ProfileUpdateRequest(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    gender: Optional[str] = None
    country: Optional[str] = None

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class VerifyResetOTPRequest(BaseModel):
    email: EmailStr
    otp: str

class ResetPasswordRequest(BaseModel):
    email: EmailStr
    otp: str
    new_password: str
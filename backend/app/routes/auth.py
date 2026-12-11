from app.utils.email import send_password_reset_otp_email
from fastapi import APIRouter, Depends, HTTPException
from uuid import UUID
from app.dependencies import require_user_id
from app.schemas.auth import (
    SignupRequest,
    LoginRequest,
    ProfileUpdateRequest,
    ForgotPasswordRequest,
    VerifyResetOTPRequest,
    ResetPasswordRequest,
)
from app.connection import get_connection
from app.utils.security import hash_password, verify_password, generate_otp
from app.utils.tokens import SESSION_TOKEN, create_token
from datetime import datetime, timedelta, timezone

router = APIRouter()


def ensure_organization_columns(cursor):
    cursor.execute(
        """
        ALTER TABLE organizations ADD COLUMN IF NOT EXISTS industry VARCHAR(100);
        ALTER TABLE organizations ADD COLUMN IF NOT EXISTS address TEXT;
        ALTER TABLE organizations ADD COLUMN IF NOT EXISTS country VARCHAR(100);
        ALTER TABLE organizations ADD COLUMN IF NOT EXISTS state VARCHAR(100);
        ALTER TABLE organizations ADD COLUMN IF NOT EXISTS city VARCHAR(100);
        ALTER TABLE organizations ADD COLUMN IF NOT EXISTS zip_code VARCHAR(30);
        """
    )


@router.post("/signup")
def signup(data: SignupRequest):

    connection = get_connection()

    try:
        with connection.cursor() as cursor:
            ensure_organization_columns(cursor)

            # 1. Create organization if the user selected "yes"
            organization_id = None

            if data.in_organization == "yes":

                if not data.organization_name:
                    raise HTTPException(
                        status_code=400,
                        detail="Organization name is required."
                    )

                cursor.execute(
                    """
                    INSERT INTO organizations
                    (name, slug, industry, address, country, state, city, zip_code)
                    VALUES
                    (%s, %s, %s, %s, %s, %s, %s, %s)
                    RETURNING id
                    """,
                    (
                        data.organization_name,
                        data.organization_name.lower().replace(" ", "-"),
                        data.industry,
                        data.org_address,
                        data.org_country,
                        data.org_state,
                        data.org_city,
                        data.org_zip_code,
                    )
                )

                organization_id = cursor.fetchone()[0]

            # 2. Hash the password
            password_hashed = hash_password(data.password)

            # 3. Create the user
            full_name = f"{data.first_name} {data.last_name}"

            cursor.execute(
                """
                INSERT INTO users
                (
                    organization_id,
                    first_name,
                    last_name,
                    full_name,
                    email,
                    gender,
                    country,
                    password_hash,
                    role
                )
                VALUES
                (%s, %s, %s, %s, %s, %s, %s, %s, %s)
                RETURNING id
                """,
                (
                    organization_id,
                    data.first_name,
                    data.last_name,
                    full_name,
                    data.email,
                    data.gender,
                    data.country,
                    password_hashed,
                    "owner" if data.in_organization == "yes" else "member",
                )
            )

            user_id = cursor.fetchone()[0]

        connection.commit()

        return {
            "message": "Signup successful!",
            "user_id": str(user_id),
            "organization_id": (
                str(organization_id)
                if organization_id
                else None
            ),
            "access_token": create_token(str(user_id), SESSION_TOKEN),
            "token_type": "bearer",
        }

    except HTTPException:
        connection.rollback()
        raise

    except Exception as error:
        connection.rollback()

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )
    

    finally:
        connection.close()

@router.post("/login")
def login(data: LoginRequest):

    connection = get_connection()

    try:
        with connection.cursor() as cursor:
            ensure_organization_columns(cursor)

            # 1. Find user by email with organization info
            cursor.execute(
                """
                SELECT u.id, u.organization_id, u.email, u.password_hash, u.first_name, u.last_name, u.gender, u.country, u.role,
                       o.name as organization_name, o.industry, o.address as org_address, o.country as org_country,
                       o.state as org_state, o.city as org_city, o.zip_code as org_zip_code
                FROM users u
                LEFT JOIN organizations o ON u.organization_id = o.id
                WHERE LOWER(u.email) = LOWER(%s)
                """,
                (data.email.strip(),)
            )

            user = cursor.fetchone()

            # 2. Check if user exists
            if not user:
                raise HTTPException(
                    status_code=401,
                    detail="Invalid email or password."
                )

            (
                user_id,
                organization_id,
                email,
                password_hash,
                first_name,
                last_name,
                gender,
                country,
                role,
                org_name,
                industry,
                org_address,
                org_country,
                org_state,
                org_city,
                org_zip_code,
            ) = user

            # 3. Verify password
            if not verify_password(data.password, password_hash):
                raise HTTPException(
                    status_code=401,
                    detail="Invalid email or password."
                )

            # 4. Update last login timestamp
            cursor.execute(
                """
                UPDATE users
                SET last_login_at = NOW()
                WHERE id = %s
                """,
                (user_id,)
            )

        connection.commit()

        return {
            "message": "Login successful!",
            "user_id": str(user_id),
            "organization_id": str(organization_id) if organization_id else None,
            "email": email,
            "first_name": first_name,
            "last_name": last_name,
            "gender": gender,
            "country": country,
            "role": role,
            "in_organization": "yes" if org_name else "no",
            "organization_name": org_name,
            "industry": industry,
            "org_address": org_address,
            "org_country": org_country,
            "org_state": org_state,
            "org_city": org_city,
            "org_zip_code": org_zip_code,
            "access_token": create_token(str(user_id), SESSION_TOKEN),
            "token_type": "bearer",
        }

    except HTTPException:
        connection.rollback()
        raise

    except Exception as error:
        connection.rollback()

        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

    finally:
        connection.close()


def ensure_password_reset_table(cursor):
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS password_reset_otps (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            otp_hash TEXT NOT NULL,
            expires_at TIMESTAMPTZ NOT NULL,
            attempts INTEGER NOT NULL DEFAULT 0,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS idx_password_reset_otps_user ON password_reset_otps(user_id);
        """
    )


@router.put("/profile")
def update_profile(
    data: ProfileUpdateRequest,
    user_id: str = Depends(require_user_id),
):
    connection = get_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                UPDATE users
                SET
                    first_name = COALESCE(NULLIF(%s, ''), first_name),
                    last_name = COALESCE(NULLIF(%s, ''), last_name),
                    gender = COALESCE(NULLIF(%s, ''), gender),
                    country = COALESCE(NULLIF(%s, ''), country),
                    updated_at = NOW()
                WHERE id = %s
                RETURNING id, first_name, last_name, gender, country, email
                """,
                (
                    (data.first_name or "").strip(),
                    (data.last_name or "").strip(),
                    (data.gender or "").strip(),
                    (data.country or "").strip(),
                    UUID(user_id),
                ),
            )

            updated = cursor.fetchone()

            if not updated:
                raise HTTPException(status_code=404, detail="User account not found.")

            updated_id, first_name, last_name, gender, country, email = updated

            cursor.execute(
                "UPDATE users SET full_name = %s WHERE id = %s",
                (f"{first_name or ''} {last_name or ''}".strip(), updated_id),
            )

        connection.commit()

        return {
            "message": "Profile updated successfully.",
            "user_id": str(updated_id),
            "first_name": first_name,
            "last_name": last_name,
            "gender": gender,
            "country": country,
            "email": email,
        }

    except HTTPException:
        connection.rollback()
        raise

    except Exception as error:
        connection.rollback()
        raise HTTPException(status_code=500, detail=str(error))

    finally:
        connection.close()


@router.post("/forgot-password")
def forgot_password(data: ForgotPasswordRequest):
    connection = get_connection()

    try:
        with connection.cursor() as cursor:
            ensure_password_reset_table(cursor)

            # 1. Find user by email
            cursor.execute(
                """
                SELECT id, email, first_name
                FROM users
                WHERE LOWER(email) = LOWER(%s)
                """,
                (data.email.strip(),)
            )

            user = cursor.fetchone()

            if not user:
                raise HTTPException(
                    status_code=404,
                    detail="No account found with this email address. Please check your email or sign up."
                )

            user_id, email, first_name = user

            # 2. Generate 6-digit OTP
            otp = generate_otp()
            otp_hashed = hash_password(otp)
            expires_at = datetime.now(timezone.utc) + timedelta(minutes=5)

            # 3. Invalidate previous reset OTPs for this user
            cursor.execute(
                """
                DELETE FROM password_reset_otps
                WHERE user_id = %s
                """,
                (user_id,)
            )

            # 4. Save new reset OTP
            cursor.execute(
                """
                INSERT INTO password_reset_otps
                (user_id, otp_hash, expires_at)
                VALUES
                (%s, %s, %s)
                """,
                (user_id, otp_hashed, expires_at)
            )

        connection.commit()

        # 5. Dispatch email
        send_password_reset_otp_email(email, otp)

        return {
            "message": "Password reset OTP sent successfully to your email.",
            "email": email
        }

    except HTTPException:
        connection.rollback()
        raise

    except Exception as error:
        connection.rollback()
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

    finally:
        connection.close()


@router.post("/verify-reset-otp")
def verify_reset_otp(data: VerifyResetOTPRequest):
    connection = get_connection()

    try:
        with connection.cursor() as cursor:
            ensure_password_reset_table(cursor)

            cursor.execute(
                """
                SELECT id
                FROM users
                WHERE LOWER(email) = LOWER(%s)
                """,
                (data.email.strip(),)
            )

            user = cursor.fetchone()

            if not user:
                raise HTTPException(
                    status_code=404,
                    detail="User account not found."
                )

            user_id = user[0]

            cursor.execute(
                """
                SELECT id, otp_hash, expires_at, attempts
                FROM password_reset_otps
                WHERE user_id = %s
                ORDER BY created_at DESC
                LIMIT 1
                """,
                (user_id,)
            )

            otp_record = cursor.fetchone()

            if not otp_record:
                raise HTTPException(
                    status_code=400,
                    detail="No active password reset request found. Please request a new OTP."
                )

            otp_id, otp_hash, expires_at, attempts = otp_record

            if attempts >= 5:
                raise HTTPException(
                    status_code=400,
                    detail="Too many incorrect attempts. Please request a new OTP code."
                )

            if datetime.now(timezone.utc) > expires_at:
                cursor.execute(
                    "DELETE FROM password_reset_otps WHERE id = %s",
                    (otp_id,)
                )
                connection.commit()

                raise HTTPException(
                    status_code=400,
                    detail="The OTP has expired. Please request a new code."
                )

            if not verify_password(data.otp.strip(), otp_hash):
                cursor.execute(
                    """
                    UPDATE password_reset_otps
                    SET attempts = attempts + 1
                    WHERE id = %s
                    """,
                    (otp_id,)
                )
                connection.commit()

                raise HTTPException(
                    status_code=400,
                    detail="Invalid OTP code. Please check your email and try again."
                )

        return {
            "message": "OTP verified successfully.",
            "email": data.email.strip()
        }

    except HTTPException:
        raise

    except Exception as error:
        connection.rollback()
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

    finally:
        connection.close()


@router.post("/reset-password")
def reset_password(data: ResetPasswordRequest):
    if len(data.new_password) < 6:
        raise HTTPException(
            status_code=400,
            detail="Password must be at least 6 characters long."
        )

    connection = get_connection()

    try:
        with connection.cursor() as cursor:
            ensure_password_reset_table(cursor)

            cursor.execute(
                """
                SELECT id
                FROM users
                WHERE LOWER(email) = LOWER(%s)
                """,
                (data.email.strip(),)
            )

            user = cursor.fetchone()

            if not user:
                raise HTTPException(
                    status_code=404,
                    detail="User account not found."
                )

            user_id = user[0]

            cursor.execute(
                """
                SELECT id, otp_hash, expires_at
                FROM password_reset_otps
                WHERE user_id = %s
                ORDER BY created_at DESC
                LIMIT 1
                """,
                (user_id,)
            )

            otp_record = cursor.fetchone()

            if not otp_record:
                raise HTTPException(
                    status_code=400,
                    detail="Reset session not found or expired. Please request a new OTP."
                )

            otp_id, otp_hash, expires_at = otp_record

            if datetime.now(timezone.utc) > expires_at:
                cursor.execute(
                    "DELETE FROM password_reset_otps WHERE id = %s",
                    (otp_id,)
                )
                connection.commit()

                raise HTTPException(
                    status_code=400,
                    detail="The OTP has expired. Please request a new code."
                )

            if not verify_password(data.otp.strip(), otp_hash):
                raise HTTPException(
                    status_code=400,
                    detail="Invalid verification code. Please start the reset process again."
                )

            # Hash new password
            new_password_hashed = hash_password(data.new_password)

            # Update user password
            cursor.execute(
                """
                UPDATE users
                SET password_hash = %s, updated_at = NOW()
                WHERE id = %s
                """,
                (new_password_hashed, user_id)
            )

            # Delete OTP record
            cursor.execute(
                """
                DELETE FROM password_reset_otps
                WHERE user_id = %s
                """,
                (user_id,)
            )

        connection.commit()

        return {
            "message": "Password has been successfully reset! You can now sign in with your new password.",
            "email": data.email.strip()
        }

    except HTTPException:
        connection.rollback()
        raise

    except Exception as error:
        connection.rollback()
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

    finally:
        connection.close()
from app.utils.email import send_otp_email
from fastapi import APIRouter, HTTPException
from app.schemas.auth import SignupRequest, LoginRequest, OTPVerifyRequest
from app.connection import get_connection
from app.utils.security import hash_password, verify_password, generate_otp
from datetime import datetime, timedelta, timezone

router = APIRouter()


@router.post("/signup")
def signup(data: SignupRequest):

    connection = get_connection()

    try:
        with connection.cursor() as cursor:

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
            )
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

            # 1. Find user by email
            cursor.execute(
                """
                SELECT id, email, password_hash, first_name, last_name, role
                FROM users
                WHERE email = %s
                """,
                (data.email,)
            )

            user = cursor.fetchone()

            # 2. Check if user exists
            if not user:
                raise HTTPException(
                    status_code=401,
                    detail="Invalid email or password."
                )

            user_id, email, password_hash, first_name, last_name, role = user

            # 3. Verify password
            if not verify_password(data.password, password_hash):
                raise HTTPException(
                    status_code=401,
                    detail="Invalid email or password."
                )

            # 4. Generate OTP
            otp = generate_otp()

            # 5. Hash OTP before storing it
            otp_hashed = hash_password(otp)

            # 6. Set OTP expiry to 5 minutes
            expires_at = datetime.now(timezone.utc) + timedelta(minutes=5)

            # 7. Delete previous OTPs for this user
            cursor.execute(
                """
                DELETE FROM login_otps
                WHERE user_id = %s
                """,
                (user_id,)
            )

            # 8. Store new OTP
            cursor.execute(
                """
                INSERT INTO login_otps
                (user_id, otp_hash, expires_at)
                VALUES
                (%s, %s, %s)
                """,
                (user_id, otp_hashed, expires_at)
            )

        connection.commit()

        # Send OTP to user's email
        send_otp_email(email, otp)

        return {
            "message": "OTP sent successfully to your email.",
            "user_id": str(user_id),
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


@router.post("/verify-otp")
def verify_otp(data: OTPVerifyRequest):

    connection = get_connection()

    try:
        with connection.cursor() as cursor:

            # 1. Find the user
            cursor.execute(
                """
                SELECT id
                FROM users
                WHERE email = %s
                """,
                (data.email,)
            )

            user = cursor.fetchone()

            if not user:
                raise HTTPException(
                    status_code=401,
                    detail="Invalid OTP."
                )

            user_id = user[0]

            # 2. Get the latest OTP
            cursor.execute(
                """
                SELECT id, otp_hash, expires_at, attempts
                FROM login_otps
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
                    detail="OTP not found. Please request a new OTP."
                )

            otp_id, otp_hash, expires_at, attempts = otp_record

            # 3. Check expiry
            if datetime.now(timezone.utc) > expires_at:
                cursor.execute(
                    "DELETE FROM login_otps WHERE id = %s",
                    (otp_id,)
                )
                connection.commit()

                raise HTTPException(
                    status_code=400,
                    detail="OTP has expired. Please request a new OTP."
                )

            # 4. Check OTP
            if not verify_password(data.otp, otp_hash):

                cursor.execute(
                    """
                    UPDATE login_otps
                    SET attempts = attempts + 1
                    WHERE id = %s
                    """,
                    (otp_id,)
                )

                connection.commit()

                raise HTTPException(
                    status_code=401,
                    detail="Invalid OTP."
                )

            # 5. OTP is correct → delete it
            cursor.execute(
                """
                DELETE FROM login_otps
                WHERE id = %s
                """,
                (otp_id,)
            )

            # 6. Update last login time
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
            "message": "OTP verified successfully. Login successful!",
            "user_id": str(user_id),
            "email": data.email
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
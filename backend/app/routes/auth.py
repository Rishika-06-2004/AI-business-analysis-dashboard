from fastapi import APIRouter, HTTPException
from app.schemas.auth import SignupRequest
from app.connection import get_connection
from app.utils.security import hash_password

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
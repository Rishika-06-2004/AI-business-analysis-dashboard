import os
import smtplib
from email.message import EmailMessage
from dotenv import load_dotenv

load_dotenv()


def send_otp_email(receiver_email, otp):

    sender_email = os.getenv("SMTP_EMAIL")
    app_password = os.getenv("SMTP_APP_PASSWORD")

    if not sender_email or not app_password:
        raise Exception("SMTP email configuration is missing.")

    message = EmailMessage()

    message["Subject"] = "Your InsightFlow Login OTP"
    message["From"] = sender_email
    message["To"] = receiver_email

    message.set_content(
        f"""
Hello,

Your OTP for logging into InsightFlow is:

{otp}

This OTP is valid for 5 minutes.

If you did not request this OTP, please ignore this email.

Regards,
InsightFlow Team
"""
    )

    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as smtp:
        smtp.login(sender_email, app_password)

        print("Sending OTP to:", receiver_email)

        smtp.send_message(message)

        print("OTP email sent successfully to:", receiver_email)


def send_password_reset_otp_email(receiver_email, otp):
    sender_email = os.getenv("SMTP_EMAIL")
    app_password = os.getenv("SMTP_APP_PASSWORD")

    if not sender_email or not app_password:
        raise Exception("SMTP email configuration is missing.")

    message = EmailMessage()

    message["Subject"] = "InsightFlow - Password Reset OTP Code"
    message["From"] = sender_email
    message["To"] = receiver_email

    message.set_content(
        f"""Hello,

We received a request to reset the password for your InsightFlow account ({receiver_email}).

Your 6-digit OTP code is:

{otp}

This code is valid for 5 minutes. Please enter it in the verification screen to reset your password.

If you did not request this password reset, please disregard this email. Your password will remain unchanged.

Best regards,
InsightFlow Security Team
"""
    )

    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as smtp:
        smtp.login(sender_email, app_password)
        print("Sending Password Reset OTP to:", receiver_email)
        smtp.send_message(message)
        print("Password Reset OTP email sent successfully to:", receiver_email)
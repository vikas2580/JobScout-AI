
import smtplib
from email.message import EmailMessage

from twilio.rest import Client

from app.config import settings


def send_email_notification(
    recipient: str,
    subject: str,
    body: str,
) -> None:
    if not settings.SMTP_HOST or not settings.SMTP_FROM_EMAIL:
        raise RuntimeError("SMTP is not configured.")

    message = EmailMessage()
    message["Subject"] = subject
    message["From"] = settings.SMTP_FROM_EMAIL
    message["To"] = recipient
    message.set_content(body)

    with smtplib.SMTP(
        settings.SMTP_HOST,
        settings.SMTP_PORT,
        timeout=20,
    ) as server:
        if settings.SMTP_USE_TLS:
            server.starttls()

        if settings.SMTP_USERNAME:
            server.login(
                settings.SMTP_USERNAME,
                settings.SMTP_PASSWORD,
            )

        server.send_message(message)


def send_sms_notification(
    recipient: str,
    body: str,
) -> str:
    if not all([
        settings.TWILIO_ACCOUNT_SID,
        settings.TWILIO_AUTH_TOKEN,
        settings.TWILIO_FROM_NUMBER,
    ]):
        raise RuntimeError("Twilio is not configured.")

    client = Client(
        settings.TWILIO_ACCOUNT_SID,
        settings.TWILIO_AUTH_TOKEN,
    )

    message = client.messages.create(
        body=body[:1500],
        from_=settings.TWILIO_FROM_NUMBER,
        to=recipient,
    )

    return message.sid

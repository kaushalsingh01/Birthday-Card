from io import BytesIO
from flask_mail import Mail, Message

from flask import current_app

from services.birthday_card import generate_card_html

mail = Mail()

def send_birthday_email(friend):
    name = friend["name"]
    html_card = generate_card_html(name)

    message = Message(
        subject=f"🎂 Birthday Reminder - {name}",
        sender=current_app.config["MAIL_USERNAME"],
        recipients=[current_app.config["ADMIN_EMAIL"]]
    )
    message.body = f"""
    Hello,

    Today is {name}'s birthday.

    Attached is the personalized birthday card.

    Have a wonderful day!
    """

    message.attach(
        filename=f"{name}_birthday_card.html",
        content_type="text/html",
        data=html_card.encode("utf-8")
    )

    try:
        mail.send(message)
        print(f"Birthday email sent for {name}")
    except Exception as e:
        print(f"Failed to send email: {e}")

        print(e)
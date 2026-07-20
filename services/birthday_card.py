from flask import render_template

def generate_card_html(friend_name):
    return render_template(
        "birthday_card.html",
        friend_name=friend_name
    )
from datetime import datetime

from flask import (
    Blueprint,
    render_template, 
    request,
    redirect,
    url_for,
    flash
)

from database.db import(
    get_all_friends,
    get_friend,
    add_friend,
    delete_friend
)

from services.birthday_card import generate_card_html
from services.scheduler import birthday_job
from flask import current_app

main = Blueprint("main", __name__)

@main.route("/")
def index():

    friends = get_all_friends()

    today = datetime.now()

    friend_list = []

    for friend in friends:

        dob = datetime.strptime(friend["dob"], "%Y-%m-%d")

        next_birthday = dob.replace(year=today.year)

        if next_birthday.date() < today.date():
            next_birthday = next_birthday.replace(year=today.year + 1)

        friend_list.append({
            "id": friend["id"],
            "name": friend["name"],
            "dob": friend["dob"],
            "next_birthday": next_birthday.strftime("%b %d, %Y"),
            "is_today": (
                next_birthday.month == today.month
                and next_birthday.day == today.day
            )
        })

        return render_template(
            "index.html",
            friends=friend_list,
            admin_email=current_app.config["ADMIN_EMAIL"]
        )

@main.route("/add", methods=["POST"])
def create_friend():
    name = request.form.get("name", "").strip()
    dob = request.form.get("dob", "").strip()

    if not name or not dob:
        flash(
            "Name and Date of Birth are required.",
            "error"
        )

        return redirect(url_for("main.index"))
    
    try:
        datetime.strptime(dob, "%Y-%m-%d")
    
    except ValueError:

        flash(
            "Date must be in YYYY-MM-DD format.",
            "error"
        )

        return redirect(url_for("main.index"))
    
    add_friend(name, dob)

    flash(
        f"{name} added successffully!",
        "success"
    )

    return redirect(url_for("main.index"))

@main.route("/delete/<int:friend_id>")
def remove_friend(friend_id):
    
    friend = get_friend(friend_id)

    if friend is None:

        flash(
            "Friend not found.",
            "error"
        )

        return redirect(url_for("main.index"))
    
    delete_friend(friend_id=friend_id)
    
    flash(
        f"Deletion successffully!",
        "success"
    )

    return redirect(url_for("main.index"))
    
@main.route("/generate/<int:friend_id>")
def generate_card(friend_id):

    friend = get_friend(friend_id)

    if friend is None:
        flash("Friend not found.", "error")
        return redirect(url_for("main.index"))

    return generate_card_html(friend["name"])

@main.route("/run-job")
def run_job():

    birthday_job()

    flash("Birthday job executed.", "success")

    return redirect(url_for("main.index"))
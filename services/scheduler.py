from datetime import datetime
from apscheduler.schedulers.background import BackgroundScheduler
from database.db import get_today_birthdays
from services.email_service import send_birthday_email

scheduler = BackgroundScheduler()

def birthday_job():
    today = datetime.now()
    month_day = today.strftime("%m-%d")
    friends = get_today_birthdays(month_day)
    if not friends:
        print("No Birthday today.")
        return
    print(f"Found {len(friends)} birthday(s).")

    for friend in friends:
        send_birthday_email(friend)

def start_scheduler(job=None):

    if scheduler.running:
        return

    scheduler.add_job(
        func=job or birthday_job,
        trigger="cron",
        hour = 9,
        minute= 0,
        id = "birthday-job",
        replace_existing=True
    )

    scheduler.start()
    print(f"Schedular started.")
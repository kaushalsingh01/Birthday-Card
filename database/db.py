import sqlite3
from flask import current_app

def get_db():
    conn = sqlite3.connect(current_app.config["DATABASE"])
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with get_db() as conn:

        conn.execute('''
            CREATE TABLE IF NOT EXISTS friends (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                dob TEXT NOT NULL
            )
        ''')

        conn.commit()

def get_all_friends():

    with get_db() as conn:

        friends = conn.execute("""
            SELECT *
            FROM friends
            ORDER BY dob
        """).fetchall()

    return friends

def get_friend(friend_id):

    with get_db() as conn:

        friend = conn.execute("""
            SELECT *
            FROM friends
            WHERE id = ?
        """, (friend_id,)).fetchone()

    return friend

def add_friend(name, dob):

    with get_db() as conn:

        conn.execute("""
            INSERT INTO friends(name, dob)
            VALUES(?, ?)
        """, (name, dob))

        conn.commit()

def delete_friend(friend_id):

    with get_db() as conn:

        conn.execute("""
            DELETE FROM friends
            WHERE id = ?
        """, (friend_id,))

        conn.commit()

def get_today_birthdays(month_day):

    with get_db() as conn:

        friends = conn.execute("""
            SELECT *
            FROM friends
            WHERE strftime('%m-%d', dob)=?
        """, (month_day,)).fetchall()

    return friends
from flask import Flask

from config import Config
from database.db import init_db
from routes.main import main
from services.email_service import mail
from services.scheduler import start_scheduler


def create_app():

    app = Flask(__name__)

    app.config.from_object(Config)

    mail.init_app(app)

    app.register_blueprint(main)

    with app.app_context():
        init_db()

    start_scheduler()

    return app


app = create_app()


if __name__ == "__main__":
    app.run(
        debug=True,
        host="0.0.0.0",
        port=8000
    )
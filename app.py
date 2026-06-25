from flask import Flask, render_template, request, jsonify, send_from_directory
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime, timedelta
import traceback

app = Flask(__name__)

# Configure SQLite database
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///database.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
db = SQLAlchemy(app)

# Database model
class SleepSetting(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    wake_time = db.Column(db.String(10))
    sleep_time = db.Column(db.String(10))

# Create tables
with app.app_context():
    db.create_all()

# Function to calculate sleep times (90-min cycles)
def calculate_sleep_times(wake_time_str):
    wake_time = datetime.strptime(wake_time_str, "%H:%M")
    options = []
    for cycles in [4, 5, 6]:
        sleep_time = wake_time - timedelta(minutes=90*cycles)
        options.append(sleep_time.strftime("%H:%M"))
    return options

# Routes for pages
@app.route("/")
def home():
    return render_template("home.html")

@app.route("/reminder")
def reminder():
    return render_template("reminder.html")

@app.route("/repeat")
def repeat():
    return render_template("repeat.html")

@app.route("/timeSetter")
def timeSetter():
    return render_template("timeSetter.html")


@app.route('/<string:filename>')
def html(filename):
    try:
        return render_template(filename)
    except:
        return render_template(f'{filename}.html')

# static
@app.route('/js/<path:filename>')
def js(filename):
    return send_from_directory('static/js', filename)

@app.route('/css/<path:filename>')
def css(filename):
    return send_from_directory('static/css', filename)

@app.route('/scss/<path:filename>')
def scss(filename):
    return send_from_directory('static/scss', filename)

# static/img
@app.route('/img/<path:filename>')
def img_home(filename):
    return send_from_directory('static/img/', filename)

@app.route('/img/reminder/<path:filename>')
def img_reminder(filename):
    return send_from_directory('static/img/reminder', filename)

@app.route('/img/timeSetter/<path:filename>')
def img_timeSetter(filename):
    return send_from_directory('static/img/timeSetter', filename)

# API: calculate schedule
@app.route("/api/schedule", methods=["GET"])
def api_schedule():
    wake = request.args.get("wake")
    if not wake:
        return jsonify({"error": "Please provide wake time, e.g. wake=07:00"}), 400
    options = calculate_sleep_times(wake)
    return jsonify({"wake": wake, "options": options})

# API: save chosen sleep time
@app.route("/api/save", methods=["POST"])
def api_save():
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "No JSON received"}), 400

        wake = data.get("wake_time")
        sleep = data.get("sleep_time")
        if not wake or not sleep:
            return jsonify({"error": "Need wake_time and sleep_time"}), 400

        # Save to database
        fake_sleep_time = (datetime.now() + timedelta(minutes=1)).strftime("%H:%M")
        setting = SleepSetting(wake_time=wake, sleep_time=fake_sleep_time)
        #setting = SleepSetting(wake_time=wake, sleep_time=sleep)
        db.session.add(setting)
        db.session.commit()

        return jsonify({
            "message": "Saved!",
            "id": setting.id,          # id
            "wake_time": wake,
            "sleep_time": sleep
        })
    except Exception:
        traceback.print_exc()
        return jsonify({"error": "Internal server error"}), 500


# API: get all saved notifications for Reminder page
@app.route("/api/notifications", methods=["GET"])
def api_notifications():
    settings = SleepSetting.query.all()
    notifications = []
    for s in settings:
        sleep_time = datetime.strptime(s.sleep_time, "%H:%M")
        notifications.append({
            "id": s.id,   
            "message": "Stop drinking caffeine",
            "time": (sleep_time - timedelta(hours=5)).strftime("%H:%M")
        })
        notifications.append({
            "id": s.id,   
            "message": "Turn off screens",
            "time": (sleep_time - timedelta(hours=1)).strftime("%H:%M")
        })
        notifications.append({
            "id": s.id,
            "message": "Time to sleep",
            "time": s.sleep_time
        })
    return jsonify(notifications)

# API: delete a saved sleep setting by ID
@app.route("/api/delete/<int:id>", methods=["DELETE"])
def api_delete(id):
    setting = SleepSetting.query.get(id)
    if not setting:
        return jsonify({"error": "Setting not found"}), 404
    db.session.delete(setting)
    db.session.commit()
    return jsonify({"message": "Deleted successfully"})

if __name__ == "__main__":
    app.run(debug=True)

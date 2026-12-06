"""BINDU – Drone Show website (Flask server for Render / PythonAnywhere / any WSGI host).

The whole experience is static (HTML + CSS + JS in /static), Flask only serves it.
Run locally:  python app.py   ->  http://localhost:5000
"""
import os
from flask import Flask, send_from_directory

app = Flask(__name__, static_folder="static", static_url_path="")


@app.route("/")
def index():
    return send_from_directory(app.static_folder, "index.html")


@app.route("/healthz")
def healthz():
    return "ok", 200


@app.after_request
def add_headers(resp):
    # cache images/fonts a day, always revalidate html/js/css so edits show up
    path = resp.headers.get("Content-Type", "")
    if path.startswith("image/"):
        resp.headers["Cache-Control"] = "public, max-age=86400"
    else:
        resp.headers["Cache-Control"] = "no-cache"
    return resp


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)

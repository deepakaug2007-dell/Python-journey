from flask import Flask, request, jsonify
from flask_cors import CORS
import random

app = Flask(__name__)
CORS(app)

secret = random.randint(1, 100)
attamts = 0

@app.route("/new", methods=["POST"])
def new_game():
    global secret, attamts
    secret = random.randint(1, 100)
    attamts = 0
    return jsonify({"ok": True})

@app.route("/guess", methods=["POST"])
def check():
    global attamts
    guess = int(request.get_json()["guess"])
    attamts += 1
    if guess < secret:
        result = "higher"
    elif guess > secret:
        result = "lower"
    else:
        result = "correct"
    return jsonify({"result": result, "attempts": attamts})

if __name__ == "__main__":
    app.run(port=5000)

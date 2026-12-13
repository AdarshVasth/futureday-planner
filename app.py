from flask import Flask, jsonify, render_template, request

from model import FollowThroughModel

app = Flask(__name__)
predictor = FollowThroughModel()


@app.get("/")
def home():
    return render_template("index.html")


@app.post("/api/predict")
def predict():
    payload = request.get_json(silent=True) or {}
    try:
        result = predictor.predict(
            hours_per_week=float(payload.get("hours_per_week", 4)),
            task_minutes=float(payload.get("task_minutes", 30)),
            consistency=float(payload.get("consistency", 0.65)),
            confidence=float(payload.get("confidence", 0.6)),
        )
    except (TypeError, ValueError):
        return jsonify({"error": "Please enter valid numbers."}), 400
    return jsonify(result)


@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "model": "synthetic-demo-logistic-regression"})


if __name__ == "__main__":
    app.run(debug=True)

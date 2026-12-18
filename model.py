"""A small, explainable ML demo trained on generated planning examples.


The model is for demonstrating a workflow, not for making validated forecasts
about a real person's behavior. Its training labels are synthetic.


"""

import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler


class FollowThroughModel:
    def __init__(self):
        rng = np.random.default_rng(17)
        count = 1800
        hours = rng.uniform(0.5, 14, count)
        task_minutes = rng.uniform(10, 150, count)
        consistency = rng.uniform(0.15, 1, count)
        confidence = rng.uniform(0.15, 1, count)
        weekly_load = np.minimum(hours * 60 / np.maximum(task_minutes, 1), 1.5)
        signal = (
            -1.0
            + 2.1 * consistency
            + 1.25 * confidence
            + 0.65 * weekly_load
            - 0.25 * (task_minutes / 60)
        )
        probability = 1 / (1 + np.exp(-signal))
        labels = rng.binomial(1, probability)
        features = np.column_stack([hours, task_minutes, consistency, confidence])
        self.pipeline = make_pipeline(
            StandardScaler(), LogisticRegression(random_state=17, max_iter=500)
        )
        self.pipeline.fit(features, labels)

    def predict(self, hours_per_week, task_minutes, consistency, confidence):
        values = [hours_per_week, task_minutes, consistency, confidence]
        if any(not np.isfinite(value) for value in values):
            raise ValueError("Inputs must be finite numbers.")
        hours_per_week = float(np.clip(hours_per_week, 0.5, 14))
        task_minutes = float(np.clip(task_minutes, 10, 150))
        consistency = float(np.clip(consistency, 0, 1))
        confidence = float(np.clip(confidence, 0, 1))
        probability = float(
            self.pipeline.predict_proba(
                [[hours_per_week, task_minutes, consistency, confidence]]
            )[0, 1]
        )
        if probability >= 0.68:
            advice = "This plan looks manageable in the demo model. Keep the first step small."
        elif probability >= 0.42:
            advice = "Try shortening each session or adding a weekly buffer."
        else:
            advice = "The plan may be too demanding. Reduce the weekly load and review it."
        return {
            "probability": round(probability, 3),
            "advice": advice,
            "inputs": {
                "hours_per_week": round(hours_per_week, 1),
                "task_minutes": int(task_minutes),
                "consistency": round(consistency, 2),
                "confidence": round(confidence, 2),
            },
            "limitation": "Demo estimate only; trained on generated examples, not personal data.",
        }

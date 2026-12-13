# Future Day

**Turn a distant goal into a visual path you can review today.** Future Day is a small AI/ML planning experiment: it lays out a 3–12 month horizon as milestones, helps you rehearse the next action, and uses a scikit-learn logistic regression model to estimate whether a weekly study pace looks manageable.

The app is a planning and memory aid. It does not predict the future, alter time perception, hypnotize anyone, or manipulate the brain. Its “future view” is a compact visualization of a plan you can revise.

## Run locally

Python 3.10 or newer is recommended.

```bash
python -m venv .venv
source .venv/bin/activate       # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

Open http://127.0.0.1:5000. Your goal and settings are stored in that browser's local storage. The server does not save personal plans.

## What the model does

`model.py` generates a reproducible synthetic dataset, fits a `StandardScaler` + `LogisticRegression` pipeline, and returns a probability based on four inputs: weekly time available, session length, estimated consistency, and current confidence. Input values are clamped to reasonable demo ranges. This makes the project a real, inspectable ML example rather than a hard-coded score.

The training labels are generated from an invented formula. The output is **not calibrated**, has not been validated with people, and must not be interpreted as an individual's real chance of success. It is there to demonstrate data preparation, a sklearn pipeline, inference through a Flask API, and a UI that explains uncertainty.

## Features

- Visual 3–12 month milestone timeline
- Editable goal, horizon, and available weekly hours
- Live ML demo with session, consistency, and confidence sliders
- 60-second visual rehearsal and retrieval prompt
- Responsive interface; personal plan stored in local browser storage
- Flask JSON endpoints at `/api/predict` and `/api/health`

## Architecture

```text
Browser (HTML/CSS/JS)
  ├── localStorage: goal and planning preferences
  └── POST /api/predict
        └── Flask → scikit-learn pipeline → demo estimate + limitations
```

There is no blockchain in this version. It would add little to a personal planner; if tamper evidence is later useful, store a hash of an exported plan rather than private notes on a public chain.

## Verify

```bash
python -m unittest discover -s tests -v
```

## Learning guide

1. In `model.py`, inspect the generated input columns and binary labels.
2. Compare `StandardScaler` and `LogisticRegression` in the sklearn pipeline.
3. Follow `app.py`'s `/api/predict` route to see how JSON becomes model input.
4. In `static/app.js`, see how sliders call the API and render a probability.
5. Change the synthetic formula and discuss why more representative data and validation would be needed before making real forecasts.

## Possible next steps

- Let people edit milestone names and add their own calendar dates.
- Use opt-in, locally stored completion history to compare plans with outcomes.
- Validate a model only with consented, representative data; keep a clear non-ML baseline and expose uncertainty.
- Add visual exports (a one-page timeline) and accessible keyboard navigation.

## License

MIT. See [LICENSE](LICENSE).

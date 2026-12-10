<div align="center">

# Daybreak

### Mental Health Score Prediction

A full-stack machine-learning application that estimates a student's mental-health score from social media usage, sleep, study, physical activity and stress.
Served by a validated **FastAPI** inference API and visualized in an immersive **React + Three.js** 3D interface.

![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black)
![Three.js](https://img.shields.io/badge/Three.js-000000?logo=threedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

[Screenshots](#screenshots) | [Features](#features) | [Quick Start](#quick-start) | [API Reference](#api-reference) | [Roadmap](#roadmap)

<img src="mh-frontend\src\assets\Screenshot (743).png" alt="Daybreak result screen showing a score of 6.9 out of 10 with a 3D sun and orbiting habit spheres" width="100%">

</div>

> **Disclaimer:** This project is an educational machine-learning demo. Its output is a statistical estimate, **not** a medical diagnosis or clinical advice. If you or someone you know is struggling, please contact a qualified mental-health professional.

## Table of Contents

- [Screenshots](#screenshots)
- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [API Reference](#api-reference)
- [Frontend](#frontend)
- [Model](#model)
- [Configuration](#configuration)
- [Production Notes](#production-notes)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)
- [Author](#author)

## Screenshots

<table>
  <tr>
    <td width="50%">
      <img src="mh-frontend\src\assets\Screenshot (740).png" alt="Step 1: About you">
      <br><sub><b>Step 1: About you.</b> Age, gender, academic level and country.</sub>
    </td>
    <td width="50%">
      <img src="mh-frontend\src\assets\Screenshot (741).png" alt="Step 2: Your screen habits">
      <br><sub><b>Step 2: Your screen habits.</b> Platform, purpose, daily usage and phone unlocks. The sun starts to rise.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="mh-frontend\src\assets\Screenshot (742).png" alt="Step 3: Sleep, study and stress">
      <br><sub><b>Step 3: Sleep, study and stress.</b> The last inputs before the model runs.</sub>
    </td>
    <td width="50%">
      <img src="mh-frontend\src\assets\Screenshot (748).png" alt="Result: score with habit snapshot">
      <br><sub><b>Result.</b> The predicted score, a habit snapshot and the sun settled at its final height.</sub>
    </td>
  </tr>
</table>

## Features

- **Real-time inference:** a single `POST /predict` call returns the predicted score, rounded to two decimals.
- **Strict input validation:** Pydantic enforces types, enumerated categories and numeric ranges, and returns clear `422` errors.
- **Interactive API docs:** Swagger UI and ReDoc are generated automatically by FastAPI.
- **Immersive 3D interface:** a WebGL sun rises with your progress and settles at a height set by your score. Its surface turns calm or turbulent with the result, and four orbiting spheres show sleep, movement, screen balance and calm.
- **Guided three-step form:** sliders and chips, a live API-status indicator and friendly error messages.
- **Responsible by design:** the UI states that results are estimates and not a diagnosis.

## Architecture

```mermaid
flowchart LR
    U([User]) --> F[React + Three.js UI]
    F -- "POST /predict (JSON)" --> A[FastAPI]
    A --> V[Pydantic validation]
    V --> P[Feature preparation<br/>Grouped_Country]
    P --> M[(Trained model .pkl)]
    M --> A
    A -- "predicted_mental_health_score" --> F
```

The model is loaded once at startup with `joblib`, and the server refuses to start if the file is missing. Each request is validated, converted into a single-row `pandas` DataFrame and passed to `model.predict`.

## Tech Stack

| Layer    | Technology                                                       |
| -------- | ---------------------------------------------------------------- |
| Backend  | Python, FastAPI, Pydantic, Uvicorn                               |
| ML       | pandas, joblib, scikit-learn-compatible model pipeline           |
| Frontend | React, Vite, Three.js, `@react-three/fiber`, `@react-three/drei` |

## Project Structure

```text
.
├── main.py                          # FastAPI application
├── requirements.txt                 # Backend dependencies
├── pyproject.toml                   # Project metadata (uv)
├── uv.lock                          # Locked dependency versions
├── .python-version                  # Python version for uv
├── data/                            # Dataset
├── Mental-Health-Prediction/        # Model development (training notebook)
├── src/
│   └── mhsp/
│       └── Mental_Health_Model.pkl  # Trained model artifact
└── mh-frontend/                     # React + Vite frontend
    ├── public/
    ├── src/
    │   ├── assets/                  # UI screenshots used in this README
    │   ├── App.jsx                  # Interface and 3D scene
    │   ├── App.css
    │   ├── index.css
    │   └── main.jsx                 # React entry point
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── eslint.config.js
```

## Quick Start

### Prerequisites

- Python 3.10+
- Node.js 18+

### 1. Run the backend

```bash
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

Prefer [uv](https://docs.astral.sh/uv/)? The repository includes `pyproject.toml` and `uv.lock`, so you can run:

```bash
uv sync
uv run uvicorn main:app --reload
```

The API is now available at `http://127.0.0.1:8000`, with interactive docs at `http://127.0.0.1:8000/docs`.

Suggested `requirements.txt`:

```text
fastapi
uvicorn[standard]
pydantic
pandas
joblib
scikit-learn
```

> **Important:** pin `scikit-learn` (and any other library used by the model) to the exact version used for training. Pickled models can fail or behave differently under other versions.

### 2. Run the frontend

```bash
cd mh-frontend
npm install
npm install three @react-three/fiber @react-three/drei
npm run dev
```

Open the URL printed by Vite (usually `http://localhost:5173`). The status pill in the top-right corner shows **Model online** when the backend is reachable.

> If your project uses React 18, install `@react-three/fiber@8` and `@react-three/drei@9` instead.

## API Reference

Base URL: `http://127.0.0.1:8000`

### `GET /`

Health check.

```json
{ "message": "Welcome to the Mental Health Prediction API!" }
```

### `POST /predict`

Returns the predicted mental-health score for one student.

**Request body**

| Field                     | Type    | Constraints                                                                                                                                                                                                                           |
| ------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Age`                     | integer | 10 to 100                                                                                                                                                                                                                             |
| `Gender`                  | string  | `Male`, `Female`                                                                                                                                                                                                                      |
| `Country`                 | string  | Any country name                                                                                                                                                                                                                      |
| `Academic_Level`          | string  | `High School`, `Undergraduate`, `Postgraduate`                                                                                                                                                                                        |
| `Most_Used_Platform`      | string  | `Facebook`, `Instagram`, `Twitter`, `Snapchat`, `TikTok`, `YouTube`, `LINE`, `KakaoTalk`, `VKontakte`, `WhatsApp`, `WeChat`                                                                                                           |
| `Purpose_Of_Use`          | string  | `Networking`, `Education`, `Entertainment`, `News`                                                                                                                                                                                    |
| `Avg_Daily_Usage_Hours`   | float   | 0 to 24                                                                                                                                                                                                                               |
| `Daily_Unlocks`           | integer | 0 or more                                                                                                                                                                                                                             |
| `Study_Hours`             | float   | 0 to 24                                                                                                                                                                                                                               |
| `Physical_Activity_Hours` | float   | 0 to 24                                                                                                                                                                                                                               |
| `Sleep_Hours_Per_Night`   | float   | 0 to 24                                                                                                                                                                                                                               |
| `Stress_Level`            | string  | `Low`, `Medium`, `High`, `Very High`                                                                                                                                                                                                  |
| `Grouped_Country`         | string  | Required by the schema, but the server ignores the value and recomputes it from `Country`: `USA`, `India`, `UK`, `Canada`, `Australia`, `Turkey`, `Germany`, `France` and `Mexico` are kept, and every other country becomes `Other`. |

**Example**

```bash
curl -X POST http://127.0.0.1:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "Age": 21,
    "Gender": "Female",
    "Country": "India",
    "Academic_Level": "Undergraduate",
    "Most_Used_Platform": "Instagram",
    "Purpose_Of_Use": "Entertainment",
    "Avg_Daily_Usage_Hours": 5.5,
    "Daily_Unlocks": 90,
    "Study_Hours": 4,
    "Physical_Activity_Hours": 1,
    "Sleep_Hours_Per_Night": 6.5,
    "Stress_Level": "Medium",
    "Grouped_Country": "India"
  }'
```

**Response** `200 OK`

```json
{ "predicted_mental_health_score": 6.42 }
```

(The value shown is illustrative.)

**Errors**

| Status                      | Meaning                                                                                                                                     |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `422 Unprocessable Entity`  | A field is missing, has the wrong type, is outside its range, or is not an allowed category. The `detail` array names each offending field. |
| `500 Internal Server Error` | The model failed to produce a prediction. Check the server logs.                                                                            |

## Frontend

The interface in `mh-frontend/src/App.jsx` is a single-file React app with no UI framework.

- **Three-step flow:** About you, Habits, Lifestyle, then the result.
- **3D scene:** built with `@react-three/fiber`. The camera follows the pointer, and the form panel tilts slightly. Both effects are disabled for users who prefer reduced motion.
- **Habit snapshot:** the bars, the orbiting spheres and the suggestions on the result screen come from simple rules applied to the user's answers. They are **not** model output, and the UI says so.
- **Score scale:** the UI assumes a 0 to 10 score, where higher is better. Change `MAX_SCORE` at the top of `App.jsx` if your model uses another range.

## Model

| Item          | Detail                                                                                        |
| ------------- | --------------------------------------------------------------------------------------------- |
| Task          | Regression: predict a numeric mental-health score                                             |
| Inputs        | 13 features: demographics, platform usage, sleep, study, activity, stress and grouped country |
| Output        | `predicted_mental_health_score`, a float rounded to two decimals                              |
| Artifact      | `src/mhsp/Mental_Health_Model.pkl`, loaded with `joblib`                                      |
| Preprocessing | Handled by the saved model pipeline. The API only adds the `Grouped_Country` feature.         |

Training and exploration are in `note.ipynb`.

## Configuration

| Variable       | Where              | Default                 | Purpose                         |
| -------------- | ------------------ | ----------------------- | ------------------------------- |
| `VITE_API_URL` | `mh-frontend/.env` | `http://127.0.0.1:8000` | Base URL of the FastAPI backend |

Example `mh-frontend/.env`:

```env
VITE_API_URL=https://api.your-domain.com
```

## Production Notes

- **Restrict CORS.** The development setup allows every origin (`allow_origins=["*"]`). In production, list only your frontend's domain.
- **Serve over HTTPS** and run Uvicorn behind a reverse proxy such as Nginx, or use Gunicorn with Uvicorn workers.
- **Protect the endpoint** with rate limiting and, if needed, authentication.
- **Pin dependencies** and version the model artifact so predictions stay reproducible.
- **Build the frontend** with `npm run build` and host the `dist/` folder on any static host.

## Roadmap

- [ ] Docker and Docker Compose setup
- [ ] Automated tests (API contract tests and model smoke tests)
- [ ] CI pipeline (lint, test, build)
- [ ] Model explainability, for example SHAP feature contributions in the UI
- [ ] Model versioning and a `/model-info` endpoint

## Contributing

Contributions are welcome.

1. Fork the repository and create a branch: `git checkout -b feature/your-feature`.
2. Make your changes and add tests where relevant.
3. Commit with a clear message and push the branch.
4. Open a pull request describing what changed and why.

Please open an issue first for large changes so the approach can be discussed.

## License

Distributed under the MIT License. See `LICENSE` for details.

## Author

Built by **Hitesh** ([@Dataman10](https://github.com/Dataman10)). Feedback and ideas are welcome through [GitHub issues](https://github.com/Dataman10/ML_Prod_Grade_Proj/issues).


import joblib
import pandas as pd

from pathlib import Path
from typing import Literal

from fastapi import FastAPI, HTTPException 
from pydantic import BaseModel , Field
from fastapi.middleware.cors import CORSMiddleware

# ---------------------------------------
# 1. Project Configuration
# ---------------------------------------

BASE_DIR = Path(__file__).resolve().parent

MODEL_PATH = BASE_DIR / "src" / "mhsp" / "Mental_Health_Model.pkl"


# ---------------------------------------
# 2. Load Machine Learning Model
# ---------------------------------------

if not MODEL_PATH.exists():
    raise FileNotFoundError(f"Model file not found: {MODEL_PATH}")

model = joblib.load(MODEL_PATH)

print("Model loaded successfully!")


# ---------------------------------------
# 3. Initialize FastAPI
# ---------------------------------------

app = FastAPI(
    title="Mental Health Prediction API",
    description="ML API for making mental health predictions.",
    version="1.0.0"
)

app.add_middleware(CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

top_countries = ['Other','USA', 'India', 'UK', 'Canada', 'Australia','Turkey', 'Germany', 'France','Mexico']

class StudentData(BaseModel):
        Age: int = Field(..., ge=10 , le=100, description="Age of the student")
        Gender: Literal['Male', 'Female'] 
        Country: str = Field(..., description="Country of the student")
        Academic_Level: Literal['High School', 'Undergraduate', 'Postgraduate']
        Most_Used_Platform: Literal['Facebook', 'Instagram', 'Twitter', 'Snapchat', 'TikTok', 'YouTube', 'LINE' , 'KakaoTalk' , 'VKontakte','WhatsApp' , 'WeChat' , ]
        Purpose_Of_Use : Literal['Networking' , 'Education' , 'Entertainment','News']
        Avg_Daily_Usage_Hours: float = Field(..., ge=0, le = 24 , description="Average daily usage hours")
        Daily_Unlocks: int = Field(..., ge=0, description="Number of daily unlocks")
        Study_Hours: float = Field(..., ge=0, le = 24 , description="Study hours per day")
        Physical_Activity_Hours: float = Field(..., ge=0, le = 24 , description="Physical activity hours per day")
        Sleep_Hours_Per_Night: float = Field(..., ge=0, le = 24 ,  description="Sleep hours per night")
        Stress_Level: Literal['Low', 'Medium', 'High' , 'Very High']
        Grouped_Country: str = Field(..., description="Grouped country of the student"
)
        
class PredictionResponse(BaseModel):
    predicted_mental_health_score : float 

@app.get("/")
def greet():
    return {"message": "Welcome to the Mental Health Prediction API!"}


@app.post("/predict" , response_model=PredictionResponse)
def predict(data : StudentData):
    country = data.Country if data.Country in top_countries else "Other"
    input_row = pd.DataFrame([{
        "Age": data.Age,
        "Gender": data.Gender,
        "Country": data.Country,
        "Academic_Level": data.Academic_Level,
        "Most_Used_Platform": data.Most_Used_Platform,
        "Purpose_Of_Use": data.Purpose_Of_Use,
        "Avg_Daily_Usage_Hours": data.Avg_Daily_Usage_Hours,
        "Daily_Unlocks": data.Daily_Unlocks,
        "Study_Hours": data.Study_Hours,
        "Physical_Activity_Hours": data.Physical_Activity_Hours,
        "Sleep_Hours_Per_Night": data.Sleep_Hours_Per_Night,
        "Stress_Level": data.Stress_Level,
        "Grouped_Country": country
    }])
    
    prediction = model.predict(input_row)[0]
    return PredictionResponse(predicted_mental_health_score=round(float(prediction), 2))
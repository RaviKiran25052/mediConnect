import json
import os
import re
import httpx
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session
from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/api", tags=["geocode & chat"])
GEO = "https://geocode.maps.co"


async def geocode(path: str, params: dict):
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            r = await client.get(f"{GEO}/{path}", params={**params, "api_key": os.getenv("GEOCODE_API_KEY")})
            r.raise_for_status()
            return r.json()
    except (httpx.HTTPError, ValueError):
        raise HTTPException(502, "Geocoding service unavailable")


@router.get("/geocode/search")
async def forward(q: str = Query(min_length=3, max_length=200)):
    results = await geocode("search", {"q": q})
    return [{"address": x["display_name"], "name": x["namedetails"]["name"], "lat": float(x["lat"]), "lng": float(x["lon"])} for x in results[:5]]


@router.get("/geocode/reverse")
async def reverse(lat: float = Query(ge=-90, le=90), lng: float = Query(ge=-180, le=180)):
    data = await geocode("reverse", {"lat": lat, "lon": lng})
    return {"address": data.get("namedetails", {}).get("name", ""), "lat": lat, "lng": lng}


EMERGENCY = re.compile(
    r"chest (pain|tightness)|can'?t breathe|(difficulty|trouble) breathing|breathless|stroke|unconscious|"
    r"seizure|severe bleeding|face droop|slurred speech|suicid|kill myself|poison|overdose", re.I)

KEYWORDS = {
    "Cardiology": "heart|palpitation|blood pressure", "Dermatology": "skin|rash|acne|hair fall|itching",
    "Orthopedics": "bone|joint|knee|back pain|fracture|shoulder", "Neurology": "headache|migraine|numbness|dizzy|dizziness",
    "ENT": "ear|nose|throat|sinus", "Pediatrics": "child|baby|infant|kid",
    "Gynecology": "period|pregnant|pregnancy|menstrual",
    "General Medicine": "fever|cold|cough|stomach|vomiting|fatigue|check ?up|pain|sick|unwell",
}


def fallback(message: str, available: list[str]) -> dict:
    for specialty, words in KEYWORDS.items():
        if specialty in available and re.search(rf"\b({words})(s|es)?\b", message, re.I):
            return {"specialty": specialty, "reply": f"Sorry to hear that. A {specialty} doctor is a good place to start."}
    if re.search(r"\bmy (appointment|booking)s?\b|reschedule|cancel", message, re.I):
        return {"action": "appointments", "reply": "You can view, reschedule or cancel from My Appointments."}
    if re.search(r"^\W*(hi|hii+|hello|hey|good (morning|afternoon|evening))\b", message, re.I):
        return {"reply": "Hello! How are you? I can help you find a doctor and book an appointment."}
    if re.search(r"\bthank", message, re.I):
        return {"reply": "You're welcome. Take care!"}
    if re.search(r"book|appointment|doctor|hospital", message, re.I):
        return {"reply": "Sure. What health problem or symptom do you need help with?"}
    return {"reply": "I can help with finding doctors and booking. Could you tell me what you need?"}


async def ask_llm(body: schemas.Chat, available: list[str]) -> dict:
    system = ("You are MediConnect's friendly assistant. Chat naturally and briefly. Never diagnose or suggest "
              "medicines. Set specialty only once the user describes a health problem or asks for a specialist. "
              "Set action to appointments if they want to view, reschedule or cancel a booking. Reply as JSON: "
              f'{{"reply": "...", "specialty": null or one of {json.dumps(available)}, "action": null or "appointments"}}')
    messages = [{"role": "system", "content": system}, *[t.model_dump() for t in body.history],
                {"role": "user", "content": body.message}]
    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.post(
            f"{os.getenv('LLM_BASE_URL')}/chat/completions",
            headers={"Authorization": f"Bearer {os.getenv('LLM_API_KEY')}"},
            json={"model": os.getenv("LLM_MODEL"), "response_format": {"type": "json_object"}, "messages": messages})
        r.raise_for_status()
        return json.loads(r.json()["choices"][0]["message"]["content"])


@router.post("/chat")
async def chat(body: schemas.Chat, db: Session = Depends(get_db)):
    if EMERGENCY.search(body.message):
        return {"emergency": True, "specialty": None,
                "reply": "This may be an emergency. Call 112 (or 108 for an ambulance) or go to the "
                         "nearest emergency department now. Do not wait for an appointment."}
    available = db.scalars(select(models.Doctor.specialty).distinct()).all()
    data = None
    if os.getenv("LLM_API_KEY"):
        try:
            data = await ask_llm(body, available)
            data["reply"] = str(data["reply"])
        except (httpx.HTTPError, KeyError, ValueError, TypeError):
            data = None
    data = data or fallback(body.message, available)
    specialty = data.get("specialty")
    return {"emergency": False, "reply": data["reply"], "action": data.get("action"),
            "specialty": specialty if specialty in available else None}

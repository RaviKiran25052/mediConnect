from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session
from .. import models, schemas
from ..database import get_db
from ..details import ABOUT, QUALIFICATION
from ..utils import haversine, now_ist

router = APIRouter(prefix="/api", tags=["catalog"])


@router.get("/hospitals", response_model=list[schemas.HospitalOut])
def hospitals(lat: float | None = Query(None, ge=-90, le=90), lng: float | None = Query(None, ge=-180, le=180),
              radius_km: float = Query(10, gt=0, le=100), specialty: str | None = None,
              db: Session = Depends(get_db)):
    query = select(models.Hospital)
    if specialty:
        query = query.where(models.Hospital.doctors.any(models.Doctor.specialty.ilike(specialty)))
    result = []
    for h in db.scalars(query):
        item = schemas.HospitalOut.model_validate(h)
        if lat is not None and lng is not None:
            distance = haversine(lat, lng, h.latitude, h.longitude)
            if distance > radius_km:
                continue
            item.distance_km = round(distance, 2)
        result.append(item)
    return sorted(result, key=lambda x: (x.distance_km or 0, x.name))


@router.get("/specialties", response_model=list[str])
def specialties(db: Session = Depends(get_db)):
    return db.scalars(select(models.Doctor.specialty).distinct().order_by(models.Doctor.specialty)).all()


@router.get("/doctors", response_model=list[schemas.DoctorOut])
def doctors(hospital_id: int | None = None, specialty: str | None = None, db: Session = Depends(get_db)):
    query = select(models.Doctor)
    if hospital_id:
        query = query.where(models.Doctor.hospital_id == hospital_id)
    if specialty:
        query = query.where(models.Doctor.specialty.ilike(specialty))
    return db.scalars(query.order_by(models.Doctor.name)).all()


@router.get("/doctors/{doctor_id}/slots", response_model=list[schemas.SlotOut])
def slots(doctor_id: int, db: Session = Depends(get_db)):
    if not db.get(models.Doctor, doctor_id):
        raise HTTPException(404, "Doctor not found")
    return db.scalars(select(models.Slot).where(
        models.Slot.doctor_id == doctor_id, models.Slot.is_booked.is_(False),
        models.Slot.start_time > now_ist()).order_by(models.Slot.start_time)).all()


@router.get("/hospitals/{hospital_id}")
def hospital(hospital_id: int, db: Session = Depends(get_db)):
    h = db.get(models.Hospital, hospital_id)
    if not h:
        raise HTTPException(404, "Hospital not found")
    return {**schemas.HospitalOut.model_validate(h).model_dump(), "facilities": ABOUT.get(h.name, []),
            "about": f"{h.name} is a sample healthcare facility serving {h.area}, Bengaluru."}


@router.get("/doctors/{doctor_id}")
def doctor(doctor_id: int, db: Session = Depends(get_db)):
    d = db.get(models.Doctor, doctor_id)
    if not d:
        raise HTTPException(404, "Doctor not found")
    A, S = models.Appointment, models.Slot
    total, patients = db.execute(select(func.count(A.id), func.count(func.distinct(A.user_id)))
                                 .join(S).where(S.doctor_id == d.id, A.status == "booked")).one()
    count, first = db.execute(select(func.count(S.id), func.min(S.start_time)).where(
        S.doctor_id == d.id, S.is_booked.is_(False), S.start_time > now_ist())).one()
    return {"appointments": total, "patients": patients, "open_slots": count, "next_slot": first,
            **schemas.DoctorOut.model_validate(d).model_dump(), "qualification": QUALIFICATION.get(d.specialty, "MBBS"),
            "about": f"{d.name} has {d.experience_years} years of experience in {d.specialty}."}

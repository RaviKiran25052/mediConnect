"""Fictional sample data with approximate coordinates."""
from datetime import datetime, time, timedelta
from sqlalchemy import select
from sqlalchemy.orm import Session
from .models import Doctor, Hospital, Slot
from .utils import now_ist

# name, area, address, latitude, longitude, emergency, [(doctor, specialty, years, fee)]
DATA = [
    ("Sample CityCare Hospital", "Yeshwanthpur", "Tumkur Road, Yeshwanthpur, Bengaluru 560022", 13.0285, 77.5400, True, [
        ("Dr. Ananya Rao", "Cardiology", 14, 800), ("Dr. Kiran Shetty", "General Medicine", 9, 500),
        ("Dr. Farhan Ali", "Orthopedics", 11, 700)]),
    ("Sample Lotus Multispeciality", "Yeshwanthpur", "Mathikere Main Road, Bengaluru 560054", 13.0310, 77.5590, False, [
        ("Dr. Meera Iyer", "Dermatology", 8, 600), ("Dr. Suresh Gowda", "Pediatrics", 16, 650),
        ("Dr. Nisha Menon", "Gynecology", 12, 750)]),
    ("Sample TechPark Hospital", "ITPL", "ITPL Main Road, Whitefield, Bengaluru 560066", 12.9865, 77.7360, True, [
        ("Dr. Rahul Verma", "Neurology", 13, 900), ("Dr. Priya Nair", "General Medicine", 7, 500),
        ("Dr. Arjun Reddy", "Cardiology", 18, 1000)]),
    ("Sample GreenLeaf Clinic", "ITPL", "Hoodi Circle, Bengaluru 560048", 12.9920, 77.7160, False, [
        ("Dr. Sneha Kulkarni", "ENT", 10, 600), ("Dr. Vikram Das", "Orthopedics", 6, 550),
        ("Dr. Latha Prasad", "Dermatology", 15, 700)]),
]


def seed(db: Session):
    if not db.scalar(select(Hospital.id).limit(1)):
        for name, area, address, lat, lon, emergency, doctors in DATA:
            db.add(Hospital(
                name=name, area=area, address=address, latitude=lat, longitude=lon,
                emergency=emergency, phone="080-00000000",
                doctors=[Doctor(name=n, specialty=s, experience_years=y, fee=f) for n, s, y, f in doctors],
            ))
        db.commit()
    add_slots(db)


def add_slots(db: Session, days: int = 7):
    today = now_ist().date()
    existing = set(db.execute(select(Slot.doctor_id, Slot.start_time)).all())
    for doctor_id in db.scalars(select(Doctor.id)).all():
        for d in range(days):
            for hour in (10, 11, 12, 16, 17, 18):
                start: datetime = datetime.combine(today + timedelta(days=d), time(hour))
                if (doctor_id, start) not in existing:
                    db.add(Slot(doctor_id=doctor_id, start_time=start))
    db.commit()

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, update
from sqlalchemy.orm import Session
from .. import models, schemas
from ..auth import current_user
from ..database import get_db
from ..utils import now_ist

router = APIRouter(prefix="/api/appointments", tags=["appointments"])


def claim(db: Session, slot_id: int, user_id: int, ignore_id: int | None = None) -> models.Slot:
    slot = db.get(models.Slot, slot_id)
    if not slot:
        raise HTTPException(404, "Slot not found")
    clash = db.scalar(select(models.Appointment.id).join(models.Slot).where(
        models.Appointment.user_id == user_id, models.Appointment.status == "booked",
        models.Appointment.id != (ignore_id or 0), models.Slot.start_time == slot.start_time).limit(1))
    if clash:
        raise HTTPException(409, "You already have an appointment at this time")
    # Atomic claim: two people can never book the same slot
    result = db.execute(update(models.Slot).where(
        models.Slot.id == slot_id, models.Slot.is_booked.is_(False),
        models.Slot.start_time > now_ist()).values(is_booked=True))
    if result.rowcount != 1:
        raise HTTPException(409, "Slot is no longer available")
    return slot


def serialize(a: models.Appointment):
    return {"id": a.id, "reason": a.reason, "status": a.status,
            "start_time": a.slot.start_time, "cancel_reason": a.cancellation.reason if a.cancellation else None, "doctor": a.slot.doctor}


@router.post("", response_model=schemas.AppointmentOut, status_code=201)
def book(body: schemas.Book, user=Depends(current_user), db: Session = Depends(get_db)):
    claim(db, body.slot_id, user.id)
    appointment = models.Appointment(user_id=user.id, slot_id=body.slot_id, reason=body.reason)
    db.add(appointment)
    db.commit()
    return serialize(appointment)


@router.get("", response_model=list[schemas.AppointmentOut])
def mine(user=Depends(current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(models.Appointment).where(models.Appointment.user_id == user.id)
                      .order_by(models.Appointment.created_at.desc()))
    return [serialize(a) for a in rows]


@router.patch("/{appointment_id}/cancel", response_model=schemas.AppointmentOut)
def cancel(appointment_id: int, body: schemas.Cancel, user=Depends(current_user), db: Session = Depends(get_db)):
    a = db.scalar(select(models.Appointment).where(
        models.Appointment.id == appointment_id, models.Appointment.user_id == user.id).with_for_update())
    if not a:
        raise HTTPException(404, "Appointment not found")
    if a.status != "booked" or a.slot.start_time <= now_ist():
        raise HTTPException(400, "This appointment cannot be cancelled")
    a.status = "cancelled"
    a.slot.is_booked = False
    a.cancellation = models.Cancellation(reason=body.reason)
    db.commit()
    return serialize(a)


@router.patch("/{appointment_id}/reschedule", response_model=schemas.AppointmentOut)
def reschedule(appointment_id: int, body: schemas.Reschedule, user=Depends(current_user), db: Session = Depends(get_db)):
    a = db.scalar(select(models.Appointment).where(
        models.Appointment.id == appointment_id, models.Appointment.user_id == user.id).with_for_update())
    if not a:
        raise HTTPException(404, "Appointment not found")
    if a.status != "booked" or a.slot.start_time <= now_ist():
        raise HTTPException(400, "This appointment cannot be rescheduled")
    old = a.slot
    new = claim(db, body.slot_id, user.id, a.id)
    if new.doctor_id != old.doctor_id:
        db.rollback()
        raise HTTPException(400, "Choose a slot with the same doctor")
    old.is_booked = False
    a.slot = new
    db.commit()
    return serialize(a)

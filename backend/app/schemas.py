from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, EmailStr, Field


class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class Register(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    phone: str = Field(min_length=10, max_length=20)
    password: str = Field(min_length=8, max_length=72)


class Login(BaseModel):
    email: EmailStr
    password: str


class UserOut(ORM):
    id: int
    name: str
    email: str
    phone: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class HospitalOut(ORM):
    id: int
    name: str
    area: str
    address: str
    phone: str
    latitude: float
    longitude: float
    emergency: bool
    distance_km: float | None = None


class DoctorOut(ORM):
    id: int
    name: str
    specialty: str
    experience_years: int
    fee: int
    hospital: HospitalOut


class SlotOut(ORM):
    id: int
    start_time: datetime


class Book(BaseModel):
    slot_id: int
    reason: str = Field("", max_length=500)


class AppointmentOut(ORM):
    id: int
    reason: str
    status: str
    start_time: datetime
    doctor: DoctorOut
    cancel_reason: str | None = None


class Cancel(BaseModel):
    reason: str = Field(min_length=3, max_length=500)


class Reschedule(BaseModel):
    slot_id: int


class Turn(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(max_length=1000)


class Chat(BaseModel):
    history: list[Turn] = Field(default_factory=list, max_length=10)
    message: str = Field(min_length=1, max_length=1000)

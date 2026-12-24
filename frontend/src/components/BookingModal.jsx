import { useState } from "react";
import { toast } from "react-toastify";
import { bookSlot, getSlots, rescheduleAppointment } from "../api/services";
import useFetch from "../hooks/useFetch";
import Button from "./Button";
import Modal from "./Modal";
import SlotPicker from "./SlotPicker";

export default function BookingModal({ doctor, appointmentId, onClose, onDone }) {
  const { data, loading, reload } = useFetch(() => getSlots(doctor.id), [doctor.id]);
  const [slotId, setSlotId] = useState(null);
  const [reason, setReason] = useState("");

  async function save() {
    try {
      if (appointmentId) await rescheduleAppointment(appointmentId, slotId);
      else await bookSlot({ slot_id: slotId, reason });
      toast.success(appointmentId ? "Appointment rescheduled" : "Appointment booked");
      onDone();
    } catch (e) { toast.error(e.message); setSlotId(null); reload(); }
  }

  return (
    <Modal title={`${appointmentId ? "Reschedule" : "Book"} with ${doctor.name}`} onClose={onClose}>
      {loading && !data ? <div className="skeleton" /> : <SlotPicker slots={data || []} selected={slotId} onSelect={setSlotId} />}
      {!appointmentId && slotId && <textarea className="input" maxLength={500} placeholder="Reason for visit (optional)" value={reason} onChange={(e) => setReason(e.target.value)} />}
      <div className="flex justify-end gap-2">
        <button className="btn-light" onClick={onClose}>Close</button>
        <Button disabled={!slotId} onClick={save}>Confirm</Button>
      </div>
    </Modal>
  );
}

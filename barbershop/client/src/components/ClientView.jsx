import { useState, useEffect } from "react";
import { createBooking, getBookingsByDate } from "../api.js";
import styles from "./ClientView.module.css";

const SERVICES = [
  { name: "Haircut", price: 28, duration: "30 min" },
  { name: "Beard Trim", price: 18, duration: "20 min" },
  { name: "Haircut + Beard", price: 42, duration: "50 min" },
  { name: "Hot Towel Shave", price: 35, duration: "40 min" },
];

const ALL_SLOTS = [
  "9:00 AM","9:30 AM","10:00 AM","10:30 AM","11:00 AM","11:30 AM",
  "12:00 PM","12:30 PM","1:00 PM","2:00 PM","2:30 PM","3:00 PM",
  "3:30 PM","4:00 PM","4:30 PM","5:00 PM",
];

const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function getDateStr(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}

function formatDateLabel(dateStr) {
  const d = new Date(dateStr + "T12:00:00");
  return DAYS[d.getDay()] + ", " + MONTHS[d.getMonth()] + " " + d.getDate();
}

export default function ClientView() {
  const [service, setService] = useState(SERVICES[0]);
  const [selectedDate, setSelectedDate] = useState(getDateStr(0));
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [takenSlots, setTakenSlots] = useState([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(null);

  useEffect(() => {
    getBookingsByDate(selectedDate)
      .then((bookings) => setTakenSlots(bookings.map((b) => b.time)))
      .catch(() => setTakenSlots([]));
    setSelectedSlot(null);
  }, [selectedDate]);

  async function handleBook() {
    if (!name.trim() || !phone.trim()) { setError("Please enter your name and phone number."); return; }
    if (!selectedSlot) { setError("Please select a time slot."); return; }
    setError("");
    setLoading(true);
    try {
      const booking = await createBooking({
        name: name.trim(),
        phone: phone.trim(),
        service: service.name,
        price: service.price,
        date: selectedDate,
        time: selectedSlot,
      });
      setConfirmed(booking);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setConfirmed(null);
    setName("");
    setPhone("");
    setSelectedSlot(null);
    setService(SERVICES[0]);
    setSelectedDate(getDateStr(0));
    setError("");
  }

  if (confirmed) {
    return (
      <div className={styles.successWrap}>
        <div className={styles.successCard}>
          <div className={styles.successIcon}>✓</div>
          <h2 className={styles.successTitle}>You're booked!</h2>
          <p className={styles.successMsg}>
            See you {formatDateLabel(confirmed.date)} at {confirmed.time} for your{" "}
            <strong>{confirmed.service}</strong>. We'll see you then, {confirmed.name}!
          </p>
          <div className={styles.successDetail}>
            <span>📞 {confirmed.phone}</span>
            <span>💰 ${confirmed.price}</span>
          </div>
          <button className={styles.btnPrimary} onClick={reset}>
            Book another appointment
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.layout}>

      {/* Services */}
      <div className={styles.card}>
        <div className={styles.cardTitle}>1. Choose a service</div>
        {SERVICES.map((s) => (
          <button
            key={s.name}
            className={`${styles.serviceBtn} ${service.name === s.name ? styles.selected : ""}`}
            onClick={() => setService(s)}
          >
            <div>
              <div className={styles.serviceName}>{s.name}</div>
              <div className={styles.serviceDur}>{s.duration}</div>
            </div>
            <span className={styles.servicePrice}>${s.price}</span>
          </button>
        ))}
      </div>

      {/* Date + Time */}
      <div className={styles.card}>
        <div className={styles.cardTitle}>2. Pick a date &amp; time</div>
        <div className={styles.dateRow}>
          {Array.from({ length: 7 }, (_, i) => {
            const ds = getDateStr(i);
            const d = new Date(ds + "T12:00:00");
            return (
              <button
                key={ds}
                className={`${styles.dateBtn} ${selectedDate === ds ? styles.selected : ""}`}
                onClick={() => setSelectedDate(ds)}
              >
                <div className={styles.dateDayName}>{DAYS[d.getDay()]}</div>
                <div className={styles.dateDayNum}>{d.getDate()}</div>
              </button>
            );
          })}
        </div>
        <div className={styles.slotGrid}>
          {ALL_SLOTS.map((slot) => {
            const taken = takenSlots.includes(slot);
            return (
              <button
                key={slot}
                className={`${styles.slotBtn} ${taken ? styles.taken : ""} ${selectedSlot === slot ? styles.selected : ""}`}
                disabled={taken}
                onClick={() => setSelectedSlot(slot)}
              >
                {slot}
              </button>
            );
          })}
        </div>
      </div>

      {/* Contact + Summary */}
      <div className={`${styles.card} ${styles.colSpan2}`}>
        <div className={styles.cardTitle}>3. Your details</div>
        <div className={styles.detailsGrid}>
          <div className={styles.fields}>
            <label className={styles.label}>First name</label>
            <input
              className={styles.input}
              type="text"
              placeholder="Alex"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <label className={styles.label} style={{ marginTop: 12 }}>Phone number</label>
            <input
              className={styles.input}
              type="tel"
              placeholder="613-555-0100"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div className={styles.summaryCol}>
            <div className={styles.summary}>
              <div className={styles.summaryRow}>
                <span>Service</span><strong>{service.name}</strong>
              </div>
              <div className={styles.summaryRow}>
                <span>Date &amp; time</span>
                <strong>{selectedSlot ? `${formatDateLabel(selectedDate)} · ${selectedSlot}` : "—"}</strong>
              </div>
              <div className={`${styles.summaryRow} ${styles.summaryTotal}`}>
                <span>Total</span><strong>${service.price}</strong>
              </div>
            </div>
            {error && <div className={styles.error}>{error}</div>}
            <button
              className={styles.btnPrimary}
              onClick={handleBook}
              disabled={loading}
            >
              {loading ? "Booking…" : "Confirm booking"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

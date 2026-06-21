import { useState, useEffect, useCallback } from "react";
import { getBookings, deleteBooking } from "../api.js";
import styles from "./BarberView.module.css";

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

function slotToMins(time) {
  const [hm, period] = time.split(" ");
  let [h, m] = hm.split(":").map(Number);
  if (period === "PM" && h !== 12) h += 12;
  if (period === "AM" && h === 12) h = 0;
  return h * 60 + m;
}

function isPast(dateStr, time) {
  const today = getDateStr(0);
  if (dateStr < today) return true;
  if (dateStr > today) return false;
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes() > slotToMins(time);
}

function initials(name) {
  return name.slice(0, 2).toUpperCase();
}

export default function BarberView() {
  const [bookings, setBookings] = useState([]);
  const [selectedDate, setSelectedDate] = useState(getDateStr(0));
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  const load = useCallback(async () => {
    try {
      const data = await getBookings();
      setBookings(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleCancel(id) {
    if (!window.confirm("Cancel this booking?")) return;
    setCancellingId(id);
    try {
      await deleteBooking(id);
      setBookings((prev) => prev.filter((b) => b.id !== id));
    } catch (e) {
      alert("Failed to cancel: " + e.message);
    } finally {
      setCancellingId(null);
    }
  }

  const today = getDateStr(0);
  const todayBookings = bookings.filter((b) => b.date === today);
  const todayRevenue = todayBookings.reduce((s, b) => s + b.price, 0);

  const startOfWeek = new Date();
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
  const weekBookings = bookings.filter((b) => {
    const d = new Date(b.date + "T12:00:00");
    return d >= startOfWeek;
  });

  const dayBookings = bookings
    .filter((b) => b.date === selectedDate)
    .sort((a, b) => slotToMins(a.time) - slotToMins(b.time));

  return (
    <div className={styles.layout}>

      {/* Stats */}
      <div className={styles.stats}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Today's appointments</div>
          <div className={styles.statVal}>{loading ? "…" : todayBookings.length}</div>
          <div className={styles.statSub}>scheduled today</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Revenue today</div>
          <div className={styles.statVal}>{loading ? "…" : `$${todayRevenue}`}</div>
          <div className={styles.statSub}>estimated</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>This week</div>
          <div className={styles.statVal}>{loading ? "…" : weekBookings.length}</div>
          <div className={styles.statSub}>total bookings</div>
        </div>
      </div>

      {/* Day picker */}
      <div className={styles.dayTabs}>
        {Array.from({ length: 7 }, (_, i) => {
          const ds = getDateStr(i);
          const count = bookings.filter((b) => b.date === ds).length;
          return (
            <button
              key={ds}
              className={`${styles.dayTab} ${selectedDate === ds ? styles.active : ""}`}
              onClick={() => setSelectedDate(ds)}
            >
              {i === 0 ? "Today" : i === 1 ? "Tomorrow" : formatDateLabel(ds).split(",")[0] + " " + new Date(ds + "T12:00:00").getDate()}
              {count > 0 && <span className={styles.badge}>{count}</span>}
            </button>
          );
        })}
      </div>

      {/* Bookings list */}
      <div className={styles.card}>
        <div className={styles.listHeader}>
          <div className={styles.listTitle}>{formatDateLabel(selectedDate)}</div>
          <div className={styles.listSub}>
            {dayBookings.length} appointment{dayBookings.length !== 1 ? "s" : ""}
          </div>
        </div>

        {loading ? (
          <div className={styles.empty}>Loading…</div>
        ) : dayBookings.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>📅</div>
            No bookings for this day
          </div>
        ) : (
          <div className={styles.list}>
            {dayBookings.map((b) => {
              const past = isPast(b.date, b.time);
              return (
                <div key={b.id} className={`${styles.item} ${past ? styles.past : ""}`}>
                  <div className={styles.itemTime}>{b.time.replace(" AM", "am").replace(" PM", "pm")}</div>
                  <div className={styles.avatar}>{initials(b.name)}</div>
                  <div className={styles.itemDetails}>
                    <div className={styles.itemName}>{b.name}</div>
                    <div className={styles.itemSub}>{b.service} · {b.phone}</div>
                  </div>
                  <span className={`${styles.itemBadge} ${past ? styles.badgeDone : styles.badgeConfirmed}`}>
                    {past ? "Done" : "Confirmed"}
                  </span>
                  <div className={styles.itemPrice}>${b.price}</div>
                  {!past && (
                    <button
                      className={styles.cancelBtn}
                      onClick={() => handleCancel(b.id)}
                      disabled={cancellingId === b.id}
                      title="Cancel booking"
                    >
                      {cancellingId === b.id ? "…" : "✕"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <button className={styles.refreshBtn} onClick={load}>
        ↻ Refresh
      </button>
    </div>
  );
}

const BASE = "/api";

export async function getBookings() {
  const res = await fetch(`${BASE}/bookings`);
  if (!res.ok) throw new Error("Failed to load bookings");
  return res.json();
}

export async function getBookingsByDate(date) {
  const res = await fetch(`${BASE}/bookings/${date}`);
  if (!res.ok) throw new Error("Failed to load bookings");
  return res.json();
}

export async function createBooking(data) {
  const res = await fetch(`${BASE}/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Booking failed");
  return json;
}

export async function deleteBooking(id) {
  const res = await fetch(`${BASE}/bookings/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to cancel booking");
  return res.json();
}

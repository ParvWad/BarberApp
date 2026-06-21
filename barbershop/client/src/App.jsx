import { useState } from "react";
import ClientView from "./components/ClientView.jsx";
import BarberView from "./components/BarberView.jsx";
import styles from "./App.module.css";

export default function App() {
  const [view, setView] = useState("client");

  return (
    <div className={styles.app}>
      <nav className={styles.nav}>
        <div className={styles.brand}>
          <span className={styles.brandIcon}>✂</span>
          Sharp &amp; Clean
        </div>
        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${view === "client" ? styles.active : ""}`}
            onClick={() => setView("client")}
          >
            📅 Book Appointment
          </button>
          <button
            className={`${styles.tab} ${view === "barber" ? styles.active : ""}`}
            onClick={() => setView("barber")}
          >
            📋 Barber Dashboard
          </button>
        </div>
      </nav>

      <main className={styles.main}>
        {view === "client" ? (
          <ClientView />
        ) : (
          <BarberView />
        )}
      </main>
    </div>
  );
}

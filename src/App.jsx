import { useMemo, useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "./App.css";

import {
  collection,
  addDoc,
  query,
  where,
  getDocs
} from "firebase/firestore";

import { db } from "./firebase";

const CONFIG = {
  whatsapp: "5491157054617",

  barberia: "ROYAL BARBER",

  servicios: [
    "Corte Clásico",
    "Fade",
    "Barba",
    "Corte + Barba"
  ],

  horarios: [
    "09:00",
    "10:00",
    "11:00",
    "12:00",
    "14:00",
    "15:00",
    "16:00",
    "17:00",
    "18:00"
  ]
};

function App() {

  const [nombre, setNombre] = useState("");
  const [servicio, setServicio] = useState(CONFIG.servicios[0]);
  const [fecha, setFecha] = useState(null);
  const [hora, setHora] = useState("");

  const [ocupados, setOcupados] = useState([]);

  const hoy = useMemo(() => new Date(), []);

  const esValida = (date) => date.getDay() !== 0;

  const fechaBonita = (date) => {
    if (!date) return "";
    return date.toLocaleDateString("es-AR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  };

  // 🔥 FIX: fecha estable sin problemas de timezone
  const formatDate = (date) => {
    const local = new Date(date);
    local.setMinutes(local.getMinutes() - local.getTimezoneOffset());
    return local.toISOString().split("T")[0];
  };

  const cargarTurnos = async (date) => {

    if (!date) return;

    const fechaStr = formatDate(date);

    const q = query(
      collection(db, "appointments"),
      where("fecha", "==", fechaStr)
    );

    const snap = await getDocs(q);

    const horas = snap.docs.map(d => d.data().hora);

    setOcupados(horas);
  };

  const reservarTurno = async () => {

    if (!nombre.trim()) return alert("Ingresa tu nombre");
    if (!fecha) return alert("Selecciona una fecha");
    if (!hora) return alert("Selecciona un horario");

    const fechaStr = formatDate(fecha);

    const q = query(
      collection(db, "appointments"),
      where("fecha", "==", fechaStr),
      where("hora", "==", hora)
    );

    const snap = await getDocs(q);

    if (!snap.empty) {
      alert("Ese horario ya está ocupado");
      return;
    }

    await addDoc(collection(db, "appointments"), {
      nombre,
      servicio,
      fecha: fechaStr,
      hora,
      createdAt: new Date()
    });

    setOcupados(prev => [...prev, hora]);

    const mensaje =
`✂️ BARBERIA: ${CONFIG.barberia}

Nombre: ${nombre}
Servicio: ${servicio}
Fecha: ${fechaBonita(fecha)}
Hora: ${hora}`;

    const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(mensaje)}`;

    // 🔥 FIX CRÍTICO: fallback si el popup es bloqueado
    const win = window.open(url, "_blank");

    if (!win) {
      window.location.href = url;
    }

    alert("Turno reservado correctamente");
  };

  return (
    <div className="container">

      <div className="card">

        <div className="logo">✂</div>

        <h1>{CONFIG.barberia}</h1>

        <p>Reserva tu turno online</p>

        <div className="field">
          <label>Nombre</label>
          <input
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            type="text"
            placeholder="Tu nombre"
          />
        </div>

        <div className="field">
          <label>Servicio</label>
          <select
            value={servicio}
            onChange={(e) => setServicio(e.target.value)}
          >
            {CONFIG.servicios.map(s => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label>Fecha</label>

          <DatePicker
            selected={fecha}
            onChange={(date) => {
              setFecha(date);
              setHora("");
              cargarTurnos(date);
            }}
            filterDate={esValida}
            minDate={hoy}
            dateFormat="dd/MM/yyyy"
            placeholderText="Seleccionar fecha"
            className="datepicker"
          />
        </div>

        <div className="field">
          <label>Horario</label>

          <select
            value={hora}
            onChange={(e) => setHora(e.target.value)}
          >
            <option value="">Seleccionar horario</option>

            {CONFIG.horarios.map(h => (
              <option
                key={h}
                value={h}
                disabled={ocupados.includes(h)}
              >
                {h} {ocupados.includes(h) ? "(ocupado)" : ""}
              </option>
            ))}

          </select>
        </div>

        <button onClick={reservarTurno}>
          RESERVAR POR WHATSAPP
        </button>

      </div>

    </div>
  );
}

export default App;

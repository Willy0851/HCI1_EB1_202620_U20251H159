/* =========================================================
   DATOS INICIALES Y ESTADO DE LA APLICACIÓN
   ========================================================= */
const centersData = [
  {
    name: "Clínica San Pablo Surco",
    pinId: "pin-surco",
    stars: "★★★★★ (4.9)",
    distance: "1.8 km • Acceso total silla de ruedas",
    specialties: ["Cardiología", "Medicina Física y Rehabilitación", "Neurología", "Medicina General"]
  },
  {
    name: "Clínica San Gabriel (San Miguel)",
    pinId: "pin-sanborja",
    stars: "★★★★☆ (4.7)",
    distance: "4.2 km • Rampas y ascensor amplio",
    specialties: ["Cardiología", "Medicina General", "Neurología"]
  },
  {
    name: "Clínica Jesús del Norte",
    pinId: "pin-jesusmaria",
    stars: "★★★★★ (4.8)",
    distance: "6.5 km • Unidad de Rehabilitación",
    specialties: ["Medicina Física y Rehabilitación", "Medicina General"]
  }
];

let currentSegment = "regular";
let selectedCenter = "Clínica San Pablo Surco";
let lastAIResponse = "Hola, soy tu asistente de Salud al Día. Puedo ayudarte a elegir sede accesible, explicar términos médicos o leer en voz alta tus indicaciones. ¿En qué te ayudo?";
let callInterval = null;
let largeFont = false;

let appointments = [
  { id: 1, specialty: "Cardiología", date: "2026-12-15", time: "09:30", center: "Clínica San Pablo Surco", confirmed: false, selected: true },
  { id: 2, specialty: "Medicina Física y Rehabilitación", date: "2026-12-15", time: "11:00", center: "Clínica San Pablo Surco", confirmed: false, selected: true }
];

/* =========================================================
   NAVEGACIÓN ENTRE LAS 3 PANTALLAS
   ========================================================= */
function goScreen(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(screenId).classList.add('active');

  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('nav-' + screenId).classList.add('active');
}

/* =========================================================
   ALTO CONTRASTE Y CAMBIO DE LOS 3 SEGMENTOS
   (Sin alterar el diseño visual de la pantalla)
   ========================================================= */
function toggleContrast() {
  document.body.classList.toggle('high-contrast');
}

function setSegment(segmentKey) {
  currentSegment = segmentKey;

  document.querySelectorAll('.seg-pill').forEach(p => p.classList.remove('active'));
  const activeBtn = document.getElementById('seg-' + segmentKey);
  if (activeBtn) activeBtn.classList.add('active');

  if (segmentKey === 'regular') {
    document.getElementById('segmentBadge').textContent = "Paciente Regular";
    document.getElementById('patientNameLabel').textContent = "Wilber Ginaldo Loma Chambi (18 años)";
    document.getElementById('bloodTypeLabel').textContent = "O Positivo (O+)";
    document.getElementById('insuranceLabel').textContent = "Plan Salud San Pablo";
    document.getElementById('allergiesLabel').textContent = "Ninguna conocida";
    document.getElementById('pdStatusText').textContent = "Estándar (Editable)";
    document.getElementById('healthNotes').value = "Control preventivo anual. Preferencia por atención en primer piso.";
  }

  if (segmentKey === 'familiar') {
    document.getElementById('segmentBadge').textContent = "Familiar de Paciente";
    document.getElementById('patientNameLabel').textContent = "Luana Loma (Familiar vinculado • 8 años)";
    document.getElementById('bloodTypeLabel').textContent = "O Positivo (O+)";
    document.getElementById('insuranceLabel').textContent = "Plan Familiar San Pablo";
    document.getElementById('allergiesLabel').textContent = "Ninguna conocida";
    document.getElementById('pdStatusText').textContent = "Acompañamiento Familiar";
    document.getElementById('healthNotes').value = "Cita gestionada por familiar responsable (Wilber Loma). Presentar DNI en recepción.";
  }

  if (segmentKey === 'pd') {
    document.getElementById('segmentBadge').textContent = "Paciente con Discapacidad";
    document.getElementById('patientNameLabel').textContent = "Wilber Ginaldo Loma Chambi (18 años)";
    document.getElementById('bloodTypeLabel').textContent = "O Positivo (O+)";
    document.getElementById('insuranceLabel').textContent = "Plan Salud San Pablo (Prioritario PD)";
    document.getElementById('allergiesLabel').textContent = "Ninguna conocida";
    document.getElementById('pdStatusText').textContent = "Asistencia PD Activada";
    document.getElementById('specialty').value = "Medicina Física y Rehabilitación";
    document.getElementById('healthNotes').value = "Atención preferencial PD: acceso por rampa asistida y soporte por voz habilitado.";
    filterCentersBySpecialty();
  }
}

/* =========================================================
   MAPA Y RECOMENDACIÓN IA DE CENTROS
   ========================================================= */
function filterCentersBySpecialty() {
  const spec = document.getElementById('specialty').value;
  const listEl = document.getElementById('centersList');
  listEl.innerHTML = "";

  centersData.forEach(c => {
    const hasSpec = c.specialties.includes(spec);
    const div = document.createElement('div');
    div.className = "center-item" + (c.name === selectedCenter ? " selected" : "");
    div.onclick = () => selectCenter(c.name);
    div.innerHTML = `
      <div>
        <strong>${c.name}</strong> ${hasSpec ? '<span class="badge-ai">IA Recomendado</span>' : ''}
        <div class="center-distance">${c.distance}</div>
      </div>
      <div class="stars">${c.stars}</div>
    `;
    listEl.appendChild(div);
  });
}

function selectCenter(name) {
  selectedCenter = name;
  document.getElementById('selectedCenterLabel').textContent = name;
  document.querySelectorAll('.map-pin').forEach(p => p.classList.remove('selected'));
  const found = centersData.find(c => c.name === name);
  if (found) document.getElementById(found.pinId).classList.add('selected');
  filterCentersBySpecialty();
}

/* =========================================================
   CITAS MÚLTIPLES Y CONFIRMACIÓN
   ========================================================= */
function addAppointment() {
  const specialty = document.getElementById('specialty').value;
  const date = document.getElementById('apptDate').value;
  const time = document.getElementById('apptTime').value;

  appointments.push({
    id: Date.now(),
    specialty,
    date,
    time,
    center: selectedCenter,
    confirmed: false,
    selected: true
  });

  renderAppointments();
  goScreen('screen2');
}

function renderAppointments() {
  const container = document.getElementById('appointmentsContainer');
  container.innerHTML = "";

  appointments.forEach((appt, idx) => {
    const div = document.createElement('div');
    div.className = "appt-card";
    div.innerHTML = `
      <input type="checkbox" ${appt.selected ? 'checked' : ''} onchange="appointments[${idx}].selected = this.checked" />
      <div class="appt-details">
        <strong>${appt.specialty}</strong>
        <div class="appt-meta">
          📅 ${appt.date} • ⏰ ${appt.time} • 🏥 ${appt.center}
        </div>
      </div>
      <span class="status-tag ${appt.confirmed ? 'status-confirmed' : 'status-pending'}">
        ${appt.confirmed ? 'CONFIRMADA' : 'PENDIENTE'}
      </span>
    `;
    container.appendChild(div);
  });
}

function confirmSelectedAppointments() {
  let count = 0;
  appointments.forEach(a => {
    if (a.selected) {
      a.confirmed = true;
      count++;
    }
  });
  renderAppointments();
  alert(`Se confirmaron ${count} cita(s) en la Red Clínica San Pablo.`);
}

function saveProfile() {
  alert("Ficha de Salud actualizada correctamente.");
}

/* =========================================================
   LLAMADA A AGENTE Y GLOSARIO
   ========================================================= */
function openCallModal() {
  document.getElementById('callCenterName').textContent = selectedCenter;
  document.getElementById('callModal').classList.add('open');
  let sec = 1;
  document.getElementById('callTimer').textContent = "00:01";
  callInterval = setInterval(() => {
    sec++;
    document.getElementById('callTimer').textContent = "00:" + (sec < 10 ? "0" + sec : sec);
  }, 1000);
}

function closeCallModal() {
  clearInterval(callInterval);
  document.getElementById('callModal').classList.remove('open');
}

function filterGlossary() {
  const q = document.getElementById('glossarySearch').value.toLowerCase();
  document.querySelectorAll('.glossary-item').forEach(item => {
    item.style.display = item.textContent.toLowerCase().includes(q) ? 'block' : 'none';
  });
}

/* =========================================================
   PANTALLA 3: CHAT IA CON MODELOS, VOZ Y LECTURA EN VOZ ALTA
   ========================================================= */
function toggleLargeText() {
  largeFont = !largeFont;
  document.body.style.fontSize = largeFont ? "118%" : "100%";
}

function notifyModelChange() {
  const model = document.getElementById('aiModelSelect').value;
  appendMessage(`Modelo cambiado a: ${model}. Listo para asistirte.`, 'ai', model);
}

function sendChat() {
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if (!text) return;

  appendMessage(text, 'user');
  input.value = "";

  const model = document.getElementById('aiModelSelect').value;
  setTimeout(() => {
    let reply = `Según el análisis de ${model}, te recomendamos llegar 15 minutos antes a ${selectedCenter}. `;
    if (currentSegment === 'pd' || text.toLowerCase().includes('discapacidad') || text.toLowerCase().includes('silla') || text.toLowerCase().includes('pd')) {
      reply += "Tu acceso preferencial PD y rampa asistida están habilitados en recepción principal.";
    } else if (currentSegment === 'familiar' || text.toLowerCase().includes('familiar')) {
      reply += "Recuerda presentar el DNI del familiar vinculado en admisión.";
    } else {
      reply += `Actualmente tienes ${appointments.length} cita(s) registradas en tu planificador.`;
    }
    lastAIResponse = reply;
    appendMessage(reply, 'ai', model);
  }, 450);
}

function appendMessage(text, sender, modelName = "") {
  const box = document.getElementById('chatBox');
  const div = document.createElement('div');
  div.className = "msg " + (sender === 'user' ? 'msg-user' : 'msg-ai');
  div.innerHTML = sender === 'user'
    ? text
    : `<strong>${modelName}:</strong> ${text}`;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

/* LECTURA EN VOZ ALTA (TEXT-TO-SPEECH) */
function speakText(text) {
  if (!('speechSynthesis' in window)) {
    alert("Tu navegador no soporta lectura por voz.");
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "es-ES";
  window.speechSynthesis.speak(utter);
}

function readLastAIResponse() {
  speakText(lastAIResponse);
}

function readTypedInput() {
  const typed = document.getElementById('chatInput').value.trim();
  speakText(typed || "Aún no has escrito ningún mensaje en el cuadro de texto.");
}

/* DICTADO POR VOZ (SPEECH-TO-TEXT) */
function startDictation() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    alert("Tu navegador no soporta reconocimiento de voz. Usa Chrome o Edge.");
    return;
  }
  const recognition = new SpeechRecognition();
  recognition.lang = "es-ES";
  recognition.start();

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    document.getElementById('chatInput').value = transcript;
  };
}

// Inicializar vistas al cargar la página
document.addEventListener("DOMContentLoaded", () => {
  filterCentersBySpecialty();
  renderAppointments();
});
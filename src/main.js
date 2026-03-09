import { initializeApp } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js";
import { getDatabase, ref, set, get, onValue } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-database.js";

const app = initializeApp({
  apiKey: "AIzaSyDZLvUnMX6JBRXk7BHEqzhRIRSvC-PGyQM",
  authDomain: "absen-xi-pplg-2.firebaseapp.com",
  databaseURL: "https://absen-xi-pplg-2-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "absen-xi-pplg-2",
  storageBucket: "absen-xi-pplg-2.firebasestorage.app",
  messagingSenderId: "274800087677",
  appId: "1:274800087677:web:5d6df50ca488e383e25714"
});

const auth = getAuth(app);
const database = getDatabase(app);

const STUDENTS = [
  {id:1,name:"ARIP SATRIANTO",nis:"001"},{id:2,name:"ARISTA VANIA KHAFIZHA",nis:"002"},
  {id:3,name:"ARTHILA VIRDA ARLITA",nis:"003"},{id:4,name:"ATHA YAN PUTRA",nis:"004"},
  {id:5,name:"BENI AKHDAN ATHAYA",nis:"005"},{id:6,name:"DAVI PUTRA RACHMANDARI",nis:"006"},
  {id:7,name:"DEWA AMRTA",nis:"007"},{id:8,name:"DICO WIJAYA",nis:"008"},
  {id:9,name:"FALIQ DIO ERYAN PRATAMA",nis:"009"},{id:10,name:"M. RASYA RAMADHAN",nis:"010"},
  {id:11,name:"M. RAYYAN RIMBA PRATAMA",nis:"011"},{id:12,name:"M. RUFIE IANNULLAH",nis:"012"},
  {id:13,name:"M. ANDIKA PRADITYA",nis:"013"},{id:14,name:"M. SYAMIL IHSAN GUMAY",nis:"014"},
  {id:15,name:"MELAN OKTAVIA",nis:"015"},{id:16,name:"MERLIN SARTIKA SILABAN",nis:"016"},
  {id:17,name:"MEYSA PUTRI AZIZAH",nis:"017"},{id:18,name:"MUHAMAD AZIMA RIZKI WINDANI",nis:"018"},
  {id:19,name:"MUHAMAD YUSUF",nis:"019"},{id:20,name:"MUHAMAT AHMAT TULLAH",nis:"020"},
  {id:21,name:"MUHAMMAD AN NADHIF AL ISYARAFI",nis:"021"},{id:22,name:"MUHAMMAD FIRDAUS",nis:"022"},
  {id:23,name:"MUHAMMAD REIHAN",nis:"023"},{id:24,name:"MUHAMMAD SURYANSYAH",nis:"024"},
  {id:25,name:"RANGGA JAYA SAPUTRA",nis:"025"},{id:26,name:"RAVA VARIO MARSELINO SETIAWAN",nis:"026"},
  {id:27,name:"RICKI SETIAWAN",nis:"027"},{id:28,name:"RIDO PUTRA PARDAMEAN",nis:"028"},
  {id:29,name:"SEKAR NOVA ODELIA",nis:"029"},{id:30,name:"TEGAR HARDINATHA",nis:"030"},
  {id:31,name:"ZASQIA ASMARA SITA",nis:"031"},{id:32,name:"ZIVANA ANDRIAN AFRIANTI",nis:"032"}
];

const MONTHS = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const DAYS = ["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];

let attendance = {};
let currentDate = new Date();
let selectedMonth = "all";
let currentUser = null;

// Icons for buttons
const icons = {
  hadir: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`,
  izin: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
  sakit: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 14-5-5"/><path d="M14 19 9 14"/><path d="M10.5 8.5 12 7l1.5 1.5"/><path d="M15.5 13.5 17 12l1.5 1.5"/><path d="M5.5 18.5 7 17l1.5 1.5"/><path d="M14 5l-9 9a2.83 2.83 0 0 0 4 4l9-9a2.83 2.83 0 0 0-4-4Z"/></svg>`,
  alpa: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`
};

onAuthStateChanged(auth, u => {
  if (u) {
    currentUser = u;
    showMainApp();
    init();
  } else {
    currentUser = null;
    showLoginPage();
  }
});

document.getElementById("loginForm").addEventListener("submit", async e => {
  e.preventDefault();
  const email = document.getElementById("emailInput").value;
  const password = document.getElementById("passwordInput").value;
  const btn = document.getElementById("loginBtn");
  const err = document.getElementById("loginError");
  
  btn.disabled = true;
  btn.innerHTML = "Memproses...";
  err.classList.add("hidden");
  
  try {
    await signInWithEmailAndPassword(auth, email, password);
  } catch (error) {
    let msg = "Login gagal! ";
    if (error.code === "auth/invalid-credential" || error.code === "auth/wrong-password") msg += "Email atau password salah.";
    else if (error.code === "auth/user-not-found") msg += "Akun tidak ditemukan.";
    else if (error.code === "auth/too-many-requests") msg += "Terlalu banyak percobaan. Coba lagi nanti.";
    else msg += error.message;
    
    err.textContent = msg;
    err.classList.remove("hidden");
    btn.disabled = false;
    btn.innerHTML = "Masuk";
  }
});

document.getElementById("logoutBtn").addEventListener("click", handleLogout);
document.getElementById("logoutBtn2").addEventListener("click", handleLogout);

async function handleLogout() {
  if (confirm("Yakin ingin keluar?")) {
    try {
      await signOut(auth);
    } catch (e) {
      alert("Gagal logout: " + e.message);
    }
  }
}

function showLoginPage() {
  document.getElementById("loginPage").classList.remove("hidden");
  document.getElementById("mainApp").classList.add("hidden");
}

function showMainApp() {
  document.getElementById("loginPage").classList.add("hidden");
  document.getElementById("mainApp").classList.remove("hidden");
}

async function loadFromFirebase() {
  try {
    const snapshot = await get(ref(database, "attendance"));
    if (snapshot.exists()) {
      attendance = snapshot.val();
      updateSyncStatus("Tersinkronisasi", "success");
    } else {
      attendance = {};
      updateSyncStatus("Terhubung", "success");
    }
    if (!document.getElementById("attendancePage").classList.contains("hidden")) {
      renderStudentsList();
    }
  } catch (e) {
    updateSyncStatus("Gagal terhubung", "error");
  }
}

async function saveToFirebase(dateKey, data) {
  if (!currentUser) {
    updateSyncStatus("Anda harus login", "error");
    return false;
  }
  try {
    await set(ref(database, `attendance/${dateKey}`), data);
    updateSyncStatus("Tersinkronisasi", "success");
    return true;
  } catch (e) {
    updateSyncStatus(e.code === "PERMISSION_DENIED" ? "Tidak ada izin" : "Gagal menyimpan", "error");
    return false;
  }
}

function listenToFirebase() {
  onValue(ref(database, "attendance"), snapshot => {
    if (snapshot.exists()) {
      attendance = snapshot.val();
      if (!document.getElementById("attendancePage").classList.contains("hidden")) {
        renderStudentsList();
      }
    }
  });
}

function updateSyncStatus(msg, status) {
  const el = document.getElementById("syncStatus");
  const textEl = el.querySelector('.status-text');
  if (el && textEl) {
    textEl.textContent = msg;
    el.className = `sync-status ${status}`;
  }
}

function formatDate(date) {
  return `${DAYS[date.getDay()]}, ${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

function getDateKey(date) {
  if (!(date instanceof Date) || isNaN(date)) date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

async function initializeAttendance() {
  const dateKey = getDateKey(currentDate);
  if (!attendance[dateKey]) {
    attendance[dateKey] = {};
    STUDENTS.forEach(s => attendance[dateKey][s.id] = "hadir");
    await saveToFirebase(dateKey, attendance[dateKey]);
  }
}

async function updateStatus(studentId, status) {
  const dateKey = getDateKey(currentDate);
  if (!attendance[dateKey]) attendance[dateKey] = {};
  attendance[dateKey][studentId] = status;
  await saveToFirebase(dateKey, attendance[dateKey]);
  renderStudentsList();
}

// Mark All as Hadir
document.getElementById("markAllPresentBtn").addEventListener("click", async () => {
  const dateKey = getDateKey(currentDate);
  if (!attendance[dateKey]) attendance[dateKey] = {};
  STUDENTS.forEach(s => attendance[dateKey][s.id] = "hadir");
  await saveToFirebase(dateKey, attendance[dateKey]);
  renderStudentsList();
});

function renderStudentsList() {
  const dateKey = getDateKey(currentDate);
  const container = document.getElementById("studentsList");
  
  container.innerHTML = STUDENTS.map(s => {
    const status = attendance[dateKey]?.[s.id] || "hadir";
    return `
      <div class="student-card">
        <div class="student-info">
          <div class="student-name">${s.name}</div>
          <div class="student-nis">NIS: ${s.nis}</div>
        </div>
        <div class="status-buttons">
          <button class="status-btn hadir ${status === "hadir" ? "active" : ""}" data-student="${s.id}" data-status="hadir">
            ${icons.hadir} Hadir
          </button>
          <button class="status-btn izin ${status === "izin" ? "active" : ""}" data-student="${s.id}" data-status="izin">
            ${icons.izin} Izin
          </button>
          <button class="status-btn sakit ${status === "sakit" ? "active" : ""}" data-student="${s.id}" data-status="sakit">
            ${icons.sakit} Sakit
          </button>
          <button class="status-btn alpa ${status === "alpa" ? "active" : ""}" data-student="${s.id}" data-status="alpa">
            ${icons.alpa} Alpa
          </button>
        </div>
      </div>
    `;
  }).join("");
  
  document.querySelectorAll(".status-btn").forEach(btn => 
    btn.addEventListener("click", () => updateStatus(parseInt(btn.dataset.student), btn.dataset.status))
  );
}

function getStudentStats(studentId, monthFilter = "all") {
  const stats = { hadir: 0, izin: 0, sakit: 0, alpa: 0, total: 0 };
  Object.keys(attendance).forEach(dateKey => {
    if (monthFilter !== "all" && dateKey.substring(0, 7) !== monthFilter) return;
    if (attendance[dateKey][studentId]) {
      stats[attendance[dateKey][studentId]]++;
      stats.total++;
    }
  });
  return stats;
}

function populateMonthFilters() {
  const monthsSet = new Set();
  Object.keys(attendance).forEach(k => monthsSet.add(k.substring(0, 7)));
  const months = Array.from(monthsSet).sort().reverse();
  
  document.getElementById("monthFilter").innerHTML = `
    <option value="all">Semua Bulan</option>
    ${months.map(m => {
      const [y, mo] = m.split("-");
      return `<option value="${m}">${MONTHS[parseInt(mo) - 1]} ${y}</option>`;
    }).join("")}
  `;
}

document.getElementById("monthFilter").addEventListener("change", () => {
  selectedMonth = document.getElementById("monthFilter").value;
  renderStudentList();
});

function renderStudentList() {
  document.getElementById("studentListContent").innerHTML = STUDENTS.map(s => {
    const stats = getStudentStats(s.id, selectedMonth);
    return `
      <div class="recap-card">
        <div class="student-info" style="margin-bottom: 0;">
          <div class="student-name">${s.name}</div>
          <div class="student-nis">NIS: ${s.nis}</div>
        </div>
        <div class="stats-row">
          <div class="stat-item hadir">
            <span class="stat-value">${stats.hadir}</span>
            <span class="stat-label">Hadir</span>
          </div>
          <div class="stat-item izin">
            <span class="stat-value">${stats.izin}</span>
            <span class="stat-label">Izin</span>
          </div>
          <div class="stat-item sakit">
            <span class="stat-value">${stats.sakit}</span>
            <span class="stat-label">Sakit</span>
          </div>
          <div class="stat-item alpa">
            <span class="stat-value">${stats.alpa}</span>
            <span class="stat-label">Alpa</span>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

function showPage(pageId) {
  document.getElementById("attendancePage").classList.add("hidden");
  document.getElementById("studentListPage").classList.add("hidden");
  document.getElementById(pageId).classList.remove("hidden");
  
  document.getElementById("navAttendanceBtn").classList.toggle("active", pageId === "attendancePage");
  document.getElementById("navAttendanceBtn2").classList.toggle("active", pageId === "attendancePage");
  document.getElementById("navStudentListBtn").classList.toggle("active", pageId === "studentListPage");
  document.getElementById("navStudentListBtn2").classList.toggle("active", pageId === "studentListPage");
}

document.getElementById("navStudentListBtn").addEventListener("click", () => {
  populateMonthFilters();
  document.getElementById("monthFilter").value = "all";
  selectedMonth = "all";
  renderStudentList();
  showPage("studentListPage");
});

document.getElementById("navStudentListBtn2").addEventListener("click", () => {
  populateMonthFilters();
  document.getElementById("monthFilter").value = "all";
  selectedMonth = "all";
  renderStudentList();
  showPage("studentListPage");
});

document.getElementById("navAttendanceBtn").addEventListener("click", () => {
  renderStudentsList();
  showPage("attendancePage");
});

document.getElementById("navAttendanceBtn2").addEventListener("click", () => {
  renderStudentsList();
  showPage("attendancePage");
});

async function init() {
  await loadFromFirebase();
  listenToFirebase();
  
  const dateInput = document.getElementById("dateInput");
  dateInput.value = getDateKey(currentDate);
  document.getElementById("currentDate").textContent = formatDate(currentDate);
  
  dateInput.addEventListener("change", function() {
    currentDate = new Date(this.value + "T00:00:00");
    document.getElementById("currentDate").textContent = formatDate(currentDate);
    initializeAttendance();
    renderStudentsList();
  });
  
  initializeAttendance();
  renderStudentsList();
}

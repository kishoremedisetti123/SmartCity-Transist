/* script.js — login + role protection + small demo features */

// Sample user list (mock)
const users = [
  { username: "passenger1", password: "1234", role: "passenger" },
  { username: "driver1", password: "1234", role: "driver" },
  { username: "admin1", password: "1234", role: "admin" }
];

/* Utility: safe element getter */
const $ = id => document.getElementById(id);

/* Called on DOM ready */
document.addEventListener("DOMContentLoaded", () => {

  /* ------- Login handling (index.html) ------- */
  const loginForm = $("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const username = $("username").value.trim();
      const password = $("password").value.trim();
      const role = $("role").value;

      // Get users from localStorage and merge with hardcoded users
      let storedUsers = [];
      try {
        storedUsers = JSON.parse(localStorage.getItem('users')) || [];
      } catch (e) {}
      const allUsers = users.concat(storedUsers);
      const user = allUsers.find(u => u.username === username && u.password === password && u.role === role);
      if (!user) {
        $("errorMsg").innerText = "Invalid credentials. Check username, password and role.";
        return;
      }

      // Save current user to localStorage for profile panel
      localStorage.setItem('currentUser', JSON.stringify(user));
      // Save role for basic session protection and redirect to page
      sessionStorage.setItem("role", role);
      // redirect to role-specific page
      const page = role + ".html";
      window.location.href = page;
    });
  }

  /* ------- Basic role-based protection for pages ------- */
  const pageName = window.location.pathname.split("/").pop();
  const rolePages = {
    "passenger.html": "passenger",
    "driver.html": "driver",
    "admin.html": "admin"
  };
  const requiredRole = rolePages[pageName];
  if (requiredRole) {
    const stored = sessionStorage.getItem("role");
    if (!stored || stored !== requiredRole) {
      // If user is not allowed, redirect to login
      alert("Access denied — please login as " + requiredRole + " to continue.");
      window.location.href = "index.html";
      return;
    }
  }

  /* ------- Demo data & page-specific init ------- */
  initDemo();
});

/* Demo data & helper functions (safe DOM checks) */
const buses = [
  { id: 1, route: "A1", eta: "5 mins", crowd: "Low", fare: "₹15" },
  { id: 2, route: "B2", eta: "12 mins", crowd: "Medium", fare: "₹20" },
  { id: 3, route: "C3", eta: "20 mins", crowd: "High", fare: "₹25" }
];
const fleet = [
  { id: "Bus A1", status: "On Time" },
  { id: "Bus B2", status: "Delayed" },
  { id: "Bus C3", status: "On Time" }
];

function initDemo(){
  // load buses into passenger page if exists
  const busList = $("busList");
  if (busList) {
    busList.innerHTML = "";
    buses.forEach(b => {
      const li = document.createElement("li");
      li.innerText = `${b.route} — ETA: ${b.eta} • Fare: ${b.fare} • Crowd: ${b.crowd}`;
      busList.appendChild(li);
    });
  }

  // fleet for admin page
  const fleetList = $("fleetList");
  if (fleetList) {
    fleetList.innerHTML = "";
    fleet.forEach(f => {
      const li = document.createElement("li");
      li.innerText = `${f.id} — ${f.status}`;
      fleetList.appendChild(li);
    });
  }
}

/* Passenger: search stop */
function searchStop(){
  const inp = $("searchStop");
  if (!inp) return;
  const q = inp.value.trim().toLowerCase();
  const out = $("stopResult");
  if (q === "central" || q === "central station") {
    out.innerText = "Nearest stop: Central Station (200m) — next buses: A1 (5m), B2 (12m)";
  } else if (!q) {
    out.innerText = "Type a stop name (try: Central)";
  } else {
    out.innerText = "No results found for '" + q + "'. Try 'Central'.";
  }
}

/* Driver actions */
let driverActive = false;
function startTrip(){
  const st = $("driverStatus");
  if (!st) return;
  driverActive = true;
  st.innerText = "Status: In Service 🚍";
}
function endTrip(){
  const st = $("driverStatus");
  if (!st) return;
  driverActive = false;
  st.innerText = "Status: Offline ❌";
}

/* Logout clears session and redirects to login */
function logout(){
  if (window.confirm("Are you sure you want to logout?")) {
    // Show a custom message before redirect
    const msgDiv = document.createElement('div');
    msgDiv.textContent = 'Logging out...';
    msgDiv.style.position = 'fixed';
    msgDiv.style.top = '50%';
    msgDiv.style.left = '50%';
    msgDiv.style.transform = 'translate(-50%, -50%)';
    msgDiv.style.background = 'rgba(0,0,0,0.8)';
    msgDiv.style.color = '#fff';
    msgDiv.style.padding = '2rem 3rem';
    msgDiv.style.borderRadius = '1rem';
    msgDiv.style.fontSize = '1.5rem';
    msgDiv.style.zIndex = '9999';
    document.body.appendChild(msgDiv);
    sessionStorage.clear();
    setTimeout(function() {
      window.location.href = 'index.html';
    }, 1200);
  }
}
/* Driver: Update next stop */
function updateNextStop(){
  const inp = $("nextStop");
  const disp = $("nextStopDisplay");
  if (inp && disp) {
    disp.innerText = "Next Stop: " + inp.value;
    inp.value = "";
  }
}

/* Admin: Add / Remove bus */
function addBus(){
  const name = $("busName").value.trim();
  if (!name) return alert("Enter bus name!");
  fleet.push({ id: name, status: "On Time" });
  $("busName").value = "";
  initDemo();
}

function removeBus(){
  if (fleet.length > 0) {
    fleet.pop();
    initDemo();
  }
}
/* ---------------- Passenger Features ---------------- */

// Simulated GPS map tracking
function initPassengerFeatures(){
  const map = document.getElementById("mapDemo");
  if (!map) return;

  let lat = 17.385, lng = 78.486; // starting coords (Hyderabad demo)
  setInterval(()=>{
    lat += (Math.random()-0.5)/1000;
    lng += (Math.random()-0.5)/1000;
    map.innerText = `🚌 Bus at [${lat.toFixed(5)}, ${lng.toFixed(5)}] (demo)`;
  }, 3000);

  // Auto-refresh ETA + notifications
  setInterval(()=>{
    const notif = document.getElementById("notifArea");
    if(Math.random()>0.7){
      notif.innerText = "⚠️ Bus B2 delayed by 5 mins!";
    }
  }, 10000);
}

// Load favorite stop
function loadFav(){
  const fav = sessionStorage.getItem("fav");
  document.getElementById("favStop").innerText = fav || "None";
}

// Language switcher
function switchLang(lang){
  const t = document.getElementById("langText");
  if(lang==="en") t.innerText = "Hello Passenger!";
  if(lang==="hi") t.innerText = "नमस्ते यात्री!";
}
/* Passenger - Notifications dropdown */
function toggleNotif(){
  const dd = document.getElementById("notifDropdown");
  dd.style.display = (dd.style.display === "block") ? "none" : "block";
}
/* ---------------- Admin Features ---------------- */
function initAdminFeatures(){
  const fleetList = document.getElementById("fleetList");
  if(fleetList){
    fleetList.innerHTML = "";
    fleet.forEach(f => {
      const li = document.createElement("li");
      li.textContent = `${f.id} — ${f.status}`;
      fleetList.appendChild(li);
    });
  }
}

// Assign routes to buses
function assignRoute(){
  const bus = document.getElementById("assignBus").value;
  const route = document.getElementById("assignRoute").value;
  alert(`✅ ${bus} assigned to ${route}`);
}
/* ---------------- Passenger Map with Leaflet.js ---------------- */
let leafletMap, busIcon, busMarker;

function initPassengerMap() {
  // Center map on Visakhapatnam
  leafletMap = L.map("map").setView([17.6868, 83.2185], 13);

  // Load OpenStreetMap tiles
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
  }).addTo(leafletMap);

  // Custom bus icon
  busIcon = L.icon({
    iconUrl: "https://cdn-icons-png.flaticon.com/512/61/61212.png",
    iconSize: [40, 40],
  });

  // Add bus marker
  busMarker = L.marker([17.6868, 83.2185], { icon: busIcon }).addTo(leafletMap);

  // Simulate movement
  setInterval(() => {
    let lat = busMarker.getLatLng().lat + (Math.random() - 0.5) / 1000;
    let lng = busMarker.getLatLng().lng + (Math.random() - 0.5) / 1000;
    busMarker.setLatLng([lat, lng]);
    leafletMap.panTo([lat, lng]);
  }, 3000);
}
let passengerMarker = null;

// Initialize passenger location tracking
function trackPassenger() {
  if (!navigator.geolocation) {
    // Optionally, show a non-intrusive message in the UI instead of alert
    return;
  }

  navigator.geolocation.watchPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;

      if (!passengerMarker) {
        // First time: add marker
        const passengerIcon = L.icon({
          iconUrl: "https://cdn-icons-png.flaticon.com/512/149/149071.png",
          iconSize: [30, 30],
          iconAnchor: [15, 30],
          popupAnchor: [0, -30]
        });

        passengerMarker = L.marker([lat, lng], { icon: passengerIcon })
          .addTo(map)
          .bindPopup("<b>You are here</b>")
          .openPopup();
      } else {
        // Update existing marker
        passengerMarker.setLatLng([lat, lng]);
      }

      // Optional: center map on passenger
      // map.setView([lat, lng], map.getZoom());
    },
    (error) => {
      console.error("Error getting location:", error);
      // Optionally, show a non-intrusive message in the UI instead of alert
    },
    { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
  );
}

// Call this when the page loads
document.addEventListener("DOMContentLoaded", () => {
  // existing init code...
  trackPassenger(); // <-- start tracking passenger
});

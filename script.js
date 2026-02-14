// ---------------------------
// --- KONSTANTY A ELEMENTY ---
const API_KEY = "006da8e9dcd397daaebcc5808a878719";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const geoBtn = document.getElementById("geoBtn");
const toggleUnitBtn = document.getElementById("toggleUnitBtn");
const toggleThemeBtn = document.getElementById("toggleThemeBtn");

const weatherResult = document.getElementById("weatherResult");
const dailyForecastDiv = document.getElementById("dailyForecast");

const rainBtn = document.getElementById("rainLayer");
const cloudBtn = document.getElementById("cloudLayer");
const tempBtn = document.getElementById("tempLayer");

// ---------------------------
// --- STAV ---
let useCelsius = true;
let darkMode = true;
let map, marker;
let rainLayer, cloudLayer, tempLayer;

// ---------------------------
// --- FUNKCE ---
// Převod °C → °F
const toFahrenheit = c => Math.round(c * 9/5 + 32);

// Mapování ikon
// --- Ikony počasí s fallback ---
function mapIcon(code, main){
    const icons = {
        "01d":"☀️","01n":"🌙",
        "02d":"🌤️","02n":"☁️",
        "03d":"☁️","03n":"☁️",
        "09d":"🌧️","09n":"🌧️",
        "10d":"🌦️","10n":"🌧️",
        "11d":"⛈️","11n":"⛈️",
        "13d":"❄️","13n":"❄️",
        "50d":"🌫️","50n":"🌫️"
    };

    if(icons[code]) return icons[code];

    // fallback podle hlavního typu počasí
    if(main){
        main = main.toLowerCase();
        if(main.includes("rain")) return "🌧️";
        if(main.includes("cloud")) return "☁️";
        if(main.includes("snow")) return "❄️";
        if(main.includes("storm") || main.includes("thunder")) return "⛈️";
        if(main.includes("clear")) return "☀️";
        if(main.includes("mist") || main.includes("fog") || main.includes("haze")) return "🌫️";
    }

    return "";
}

// --- Display počasí ---
function displayWeather(data){
    if(!data) return;

    // Hlavní teplota
    const temp = useCelsius ? data.main.temp.toFixed(1) : toFahrenheit(data.main.temp).toFixed(1);
    const unit = useCelsius ? "°C" : "°F";

    weatherResult.innerHTML = `
        <h2>${data.name}, ${data.sys.country}</h2>
        <p>${mapIcon(data.weather[0].icon, data.weather[0].main)} ${data.weather[0].description}</p>
        <p>Teplota: ${temp}${unit}</p>
    `;

    // Forecast (simulovaný, můžeš nahradit opravdovými daty)
    const forecast = [
        {day:"Dnes", temp:data.main.temp, icon: mapIcon(data.weather[0].icon, data.weather[0].main)},
        {day:"Zítra", temp:(data.main.temp+2), icon: mapIcon(data.weather[0].icon, data.weather[0].main)},
        {day:"Pozítří", temp:(data.main.temp+1), icon: mapIcon(data.weather[0].icon, data.weather[0].main)},
        {day:"3. den", temp:(data.main.temp-1), icon: mapIcon(data.weather[0].icon, data.weather[0].main)}
    ];

    dailyForecastDiv.innerHTML = forecast.map(d=>`
        <div>${d.day}: ${useCelsius ? d.temp.toFixed(1) : toFahrenheit(d.temp).toFixed(1)}° ${d.icon}</div>
    `).join("");

    // --- Mapa ---
    if(!map){
        map = L.map('map').setView([data.coord.lat, data.coord.lon], 10);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: 'Map data © OpenStreetMap contributors'
        }).addTo(map);
    }

    if(marker) map.removeLayer(marker);
    marker = L.marker([data.coord.lat, data.coord.lon]).addTo(map)
        .bindPopup(`${data.name}`).openPopup();
}



// Fetch aktuálního počasí podle města
async function fetchWeather(city){
    try{
        const resp = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric&lang=cz`);
        const data = await resp.json();
        if(data.cod!==200) throw new Error(data.message);
        return data;
    } catch(err){
        alert("Chyba: "+err.message);
        return null;
    }
}

// Fetch podle geolokace
async function fetchWeatherByCoords(lat, lon){
    try{
        const resp = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=cz`);
        const data = await resp.json();
        if(data.cod!==200) throw new Error(data.message);
        return data;
    } catch(err){
        alert("Chyba: "+err.message);
        return null;
    }
}


// ---------------------------
// --- EVENTY ---
searchBtn.addEventListener("click", async ()=>{
    const city = cityInput.value.trim();
    if(!city) return;
    const data = await fetchWeather(city);
    if(data) displayWeather(data);
});

geoBtn.addEventListener("click", ()=>{
    if(!navigator.geolocation){ alert("Geolokace není podporována"); return; }
    navigator.geolocation.getCurrentPosition(async pos=>{
        const data = await fetchWeatherByCoords(pos.coords.latitude,pos.coords.longitude);
        if(data) displayWeather(data);
    });
});

toggleUnitBtn.addEventListener("click", ()=>{
    useCelsius = !useCelsius;
    toggleUnitBtn.textContent = useCelsius?"°C":"°F";
    const city = cityInput.value.trim();
    if(city) fetchWeather(city).then(displayWeather);
});

toggleThemeBtn.addEventListener("click", ()=>{
    darkMode = !darkMode;
    applyTheme();
});

function applyTheme(){
    document.body.className = darkMode ? "dark" : "light";

    // horní panel
    const topPanel = document.getElementById("topPanel");
    if(topPanel){
        topPanel.style.background = darkMode ? "rgba(0,0,0,0.5)" : "rgba(255,255,255,0.7)";
        topPanel.style.color = darkMode ? "#fff" : "#000";
    }

    // pravý panel počasí
    const weatherPanel = document.getElementById("weatherPanel");
    if(weatherPanel){
        weatherPanel.style.background = darkMode ? "rgba(0,0,0,0.6)" : "rgba(255,255,255,0.8)";
        weatherPanel.style.color = darkMode ? "#fff" : "#000";
    }

    // forecast boxy
    const dailyBoxes = document.querySelectorAll("#dailyForecast div");
    dailyBoxes.forEach(box=>{
        box.style.background = darkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)";
        box.style.color = darkMode ? "#fff" : "#000";
    });

    // tlačítka v topPanelu
    const buttons = topPanel.querySelectorAll("button");
    buttons.forEach(btn=>{
        if(!btn.classList.contains("active")){
            btn.style.background = darkMode ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.2)";
            btn.style.color = darkMode ? "#fff" : "#000";
        }
    });

    // přepínač text
    toggleThemeBtn.textContent = darkMode ? "🌙" : "☀️";
}


// --- Radarové vrstvy ---
[rainBtn, cloudBtn, tempBtn].forEach(btn=>{
    btn.addEventListener("click", ()=>{
        btn.classList.toggle("active");
        if(!map) return;
        if(btn.id==="rainLayer") toggleLayer(rainLayer);
        if(btn.id==="cloudLayer") toggleLayer(cloudLayer);
        if(btn.id==="tempLayer") toggleLayer(tempLayer);
    });
});

function toggleLayer(layer){
    if(map.hasLayer(layer)) map.removeLayer(layer);
    else layer.addTo(map);
}

// --- Inicialní zobrazení mapy a polohy ---
window.addEventListener("load", async ()=>{
    // základní zobrazení mapy
    if(!map){
        map = L.map('map').setView([50.088, 14.4208], 10);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: 'Map data © OpenStreetMap contributors'
        }).addTo(map);

        // radar vrstvy
        rainLayer = L.tileLayer(`https://tile.openweathermap.org/map/precipitation_new/{z}/{x}/{y}.png?appid=${API_KEY}`, {opacity:0.5});
        cloudLayer = L.tileLayer(`https://tile.openweathermap.org/map/clouds_new/{z}/{x}/{y}.png?appid=${API_KEY}`, {opacity:0.5});
        tempLayer = L.tileLayer(`https://tile.openweathermap.org/map/temp_new/{z}/{x}/{y}.png?appid=${API_KEY}`, {opacity:0.5});

        // klik na mapu
        map.on('click', async function(e) {
            const lat = e.latlng.lat;
            const lon = e.latlng.lng;
            const data = await fetchWeatherByCoords(lat, lon);
            if(data) displayWeather(data);
        });
    }
});

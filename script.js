// Tu clave real extraída de la imagen de OpenWeather
const API_KEY = '2ad4afaa59e0672d21c25d6075fe6184'; 
let myChart; // Variable global para controlar la gráfica

// 1. Configurar la fecha
document.getElementById('date').textContent = new Date().toLocaleDateString('es-ES', { 
    weekday: 'long', day: 'numeric', month: 'long' 
});

// 2. Función para buscar el clima actual
async function checkWeather(city) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}&lang=es`;
    try {
        const response = await fetch(url);
        if (!response.ok) {
            alert("No se encontró la ciudad.");
            return;
        }
        const data = await response.json();
        actualizarInterfaz(data);
    } catch (error) {
        console.error("Error en la petición:", error);
    }
}

// 3. Función para mostrar los datos actuales
function actualizarInterfaz(data) {
    document.getElementById('temp').textContent = Math.round(data.main.temp) + "°";
    document.getElementById('cityName').textContent = data.name;
    document.getElementById('humidity').textContent = data.main.humidity + "%";
    document.getElementById('wind').textContent = data.wind.speed + " km/h";

    const desc = document.getElementById('description') || document.querySelector('.italic');
    if (desc) desc.textContent = data.weather[0].description;

    const iconCode = data.weather[0].icon;
    document.getElementById('weatherIcon').src = `https://openweathermap.org/img/wn/${iconCode}@4x.png`;
}

// 4. Funciones para la Gráfica de Pronóstico
async function getForecast(city) {
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}&lang=es`;
    try {
        const response = await fetch(url);
        const data = await response.json();
        
        // Tomamos los primeros 8 registros (próximas 24 horas)
        const labels = data.list.slice(0, 8).map(item => item.dt_txt.split(' ')[1].substring(0, 5));
        const temps = data.list.slice(0, 8).map(item => item.main.temp);
        
        dibujarGrafica(labels, temps);
    } catch (error) {
        console.error("Error en pronóstico:", error);
    }
}

function dibujarGrafica(labels, temps) {
    const ctx = document.getElementById('forecastChart').getContext('2d');
    if (myChart) { myChart.destroy(); }

    myChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Temperatura (°C)',
                data: temps,
                borderColor: 'rgba(255, 255, 255, 0.8)',
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            plugins: { legend: { display: false } },
            scales: {
                y: { ticks: { color: 'white' }, grid: { display: false } },
                x: { ticks: { color: 'white' }, grid: { display: false } }
            }
        }
    });
}

// 5. Eventos (Buscador)
document.getElementById('searchBtn').addEventListener('click', () => {
    const ciudad = document.getElementById('cityInput').value;
    if (ciudad) {
        checkWeather(ciudad);
        getForecast(ciudad);
    }
});

document.getElementById('cityInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const ciudad = document.getElementById('cityInput').value;
        if (ciudad) {
            checkWeather(ciudad);
            getForecast(ciudad);
        }
    }
});
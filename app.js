const searchBtn = document.getElementById('searchBtn');
const cityInput = document.getElementById('cityInput');
const weatherResult = document.getElementById('weatherResult');
const forecastDiv = document.getElementById('forecast');
const themeToggle = document.getElementById('themeToggle');
const geoBtn = document.getElementById('geoBtn');
const chartTypeSelect = document.getElementById('chartType');
const API_KEY = "86abc0238024fee3e5b991c24186cace";

let tempChart; 
let currentChartType = "line"; 
let lastChartData = { labels: [], temps: [] }; 

// ✅ Fetch current weather
async function getWeather(city) {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`
    );
    const data = await res.json();
    if (res.ok) {
      displayCurrentWeather(data);
    } else {
      weatherResult.innerHTML = `<p>Error: ${data.message}</p>`;
    }
  } catch (err) {
    console.error(err);
    weatherResult.innerHTML = `<p>Something went wrong!</p>`;
  }
}

// ✅ Fetch 5-day forecast + chart
async function getForecast(city) {
  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`
    );
    const data = await response.json();

    if (data.cod !== "200") {
      forecastDiv.innerHTML = `<p>Error: ${data.message}</p>`;
      return;
    }

    displayForecast(data);

    const daily = data.list.filter(item => item.dt_txt.includes("12:00:00"));
    const labels = daily.map(item =>
      new Date(item.dt * 1000).toLocaleDateString("en-US", { 
        weekday: "short", day: "numeric", month: "short" 
      })
    );
    const temps = daily.map(item => item.main.temp);

    lastChartData = { labels, temps };

    renderChart(labels, temps, currentChartType);
  } catch (error) {
    console.error("Error fetching forecast:", error);
  }
}

// ✅ Display current weather with fade-in
function displayCurrentWeather(data) {
  weatherResult.innerHTML = `
    <h3>${data.name}, ${data.sys.country}</h3>
    <p>Temp: ${data.main.temp.toFixed(1)}°C</p>
    <p>${data.weather[0].main} (${data.weather[0].description})</p>
    <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png" alt="${data.weather[0].description}">
  `;
  // trigger fade-in
  weatherResult.classList.remove('show');
  void weatherResult.offsetWidth; // force reflow
  weatherResult.classList.add('show');
}

// ✅ Display forecast cards with animation
function displayForecast(data) {
  forecastDiv.innerHTML = "";

  const daily = data.list.filter(item => item.dt_txt.includes("12:00:00"));

  daily.forEach((day, index) => {
    const date = new Date(day.dt * 1000).toLocaleDateString(undefined, { 
      weekday: 'short', month: 'short', day: 'numeric' 
    });
    const temp = day.main.temp.toFixed(1);
    const tempMin = day.main.temp_min.toFixed(1);
    const tempMax = day.main.temp_max.toFixed(1);
    const condition = day.weather[0].main;
    const description = day.weather[0].description;
    const icon = day.weather[0].icon;

    const card = document.createElement('div');
    card.className = 'forecast-card';
    card.innerHTML = `
      <h4>${date}</h4>
      <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="${description}">
      <p>${condition}</p>
      <p>${temp}°C</p>
      <p>Min: ${tempMin}°C | Max: ${tempMax}°C</p>
    `;
    forecastDiv.appendChild(card);

    // Animate each card with slight delay
    setTimeout(() => {
      card.classList.add('show');
    }, index * 100);
  });
}

// ✅ Render colorful chart
function renderChart(labels, temps, type = "line") {
  const ctx = document.getElementById("tempChart").getContext("2d");

  if (tempChart) tempChart.destroy();

  const colors = [
    'rgba(255, 99, 132, 0.6)',
    'rgba(54, 162, 235, 0.6)',
    'rgba(255, 206, 86, 0.6)',
    'rgba(75, 192, 192, 0.6)',
    'rgba(153, 102, 255, 0.6)',
    'rgba(255, 159, 64, 0.6)',
    'rgba(199, 199, 199, 0.6)'
  ];
  const borderColors = [
    'rgba(255, 99, 132, 1)',
    'rgba(54, 162, 235, 1)',
    'rgba(255, 206, 86, 1)',
    'rgba(75, 192, 192, 1)',
    'rgba(153, 102, 255, 1)',
    'rgba(255, 159, 64, 1)',
    'rgba(199, 199, 199, 1)'
  ];

  const bgColors = temps.map((_, i) => colors[i % colors.length]);
  const brColors = temps.map((_, i) => borderColors[i % borderColors.length]);

  let gradient = null;
  if (type === "line") {
    gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, "rgba(255, 99, 132, 0.5)");
    gradient.addColorStop(1, "rgba(54, 162, 235, 0.5)");
  }

  tempChart = new Chart(ctx, {
    type: type,
    data: {
      labels: labels,
      datasets: [
        {
          label: "Temperature (°C)",
          data: temps,
          borderColor: type === "line" ? "rgba(54, 162, 235, 1)" : brColors,
          backgroundColor: type === "line" ? gradient : bgColors,
          tension: type === "line" ? 0.3 : 0,
          fill: type === "line" ? true : false,
          pointRadius: 5
        }
      ]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: true } },
      scales: type !== "pie" && type !== "doughnut" ? { y: { beginAtZero: false } } : {}
    }
  });
}

// ✅ Theme toggle
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark-mode');
  if (document.body.classList.contains('dark-mode')) {
    themeToggle.textContent = '☀️';
    localStorage.setItem('theme', 'dark');
  } else {
    themeToggle.textContent = '🌙';
    localStorage.setItem('theme', 'light');
  }
});

// Load saved theme
window.addEventListener('load', () => {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark') {
    document.body.classList.add('dark-mode');
    themeToggle.textContent = '☀️';
  }
});

// ✅ Geolocation
geoBtn.addEventListener('click', () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(position => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`)
        .then(res => res.json())
        .then(data => {
          displayCurrentWeather(data);
          getForecast(data.name);
        })
        .catch(err => console.error(err));
    }, () => {
      alert('Geolocation failed or denied.');
    });
  } else {
    alert('Geolocation is not supported by your browser.');
  }
});

// ✅ Search button
searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (city) {
    getWeather(city);
    getForecast(city);
  }
});

// ✅ Enter key press
cityInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    const city = cityInput.value.trim();
    if (city) {
      getWeather(city);
      getForecast(city);
    }
  }
});

// ✅ Chart type change
chartTypeSelect.addEventListener("change", () => {
  currentChartType = chartTypeSelect.value;
  if (lastChartData.labels.length) {
    renderChart(lastChartData.labels, lastChartData.temps, currentChartType);
  }
});

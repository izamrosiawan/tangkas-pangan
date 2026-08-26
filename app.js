if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);

// Embedded In-Memory Dataset (Guarantees 100% offline & file:/// CORS-free execution)
const FALLBACK_DATA = {
  "updated_at": "2026-08-26",
  "national_kpi": {
    "provinces_monitored": 10,
    "commodities_tracked": 5,
    "high_risk_count": 2,
    "medium_risk_count": 3,
    "safe_count": 5,
    "avg_inflation_food_pct": 3.85
  },
  "commodities": [
    { "id": "beras_medium", "name": "Beras Medium", "category": "Pangan Pokok", "avg_price": 13850, "unit": "kg", "mom_change_pct": 1.8, "volatility_score": "Rendah", "status": "Aman" },
    { "id": "cabai_rawit", "name": "Cabai Rawit Merah", "category": "Hortikultura", "avg_price": 54200, "unit": "kg", "mom_change_pct": 18.4, "volatility_score": "Tinggi", "status": "Siaga" },
    { "id": "bawang_merah", "name": "Bawang Merah", "category": "Hortikultura", "avg_price": 38900, "unit": "kg", "mom_change_pct": 9.2, "volatility_score": "Sedang", "status": "Waspada" },
    { "id": "daging_ayam", "name": "Daging Ayam Ras", "category": "Peternakan", "avg_price": 37600, "unit": "kg", "mom_change_pct": 2.4, "volatility_score": "Rendah", "status": "Aman" },
    { "id": "minyak_goreng", "name": "Minyak Goreng Kemasan", "category": "Minyak & Lemak", "avg_price": 18200, "unit": "liter", "mom_change_pct": 0.8, "volatility_score": "Rendah", "status": "Aman" }
  ],
  "provinces": [
    { "code": "32", "name": "Jawa Barat", "lat": -6.9175, "lon": 107.6191, "ewi_score": 78.4, "status": "Siaga", "primary_driver": "Anomali Curah Hujan Tinggi & Lonjakan Cabai Rawit (+22%)", "rainfall_shock_mm": 64.2, "supply_volatility": "Tinggi", "recommended_action": "Operasi pasar cabai merah dan stabilisasi pasokan dari sentra Blitar/Kediri." },
    { "code": "12", "name": "Sumatera Utara", "lat": 2.1154, "lon": 99.5451, "ewi_score": 72.1, "status": "Siaga", "primary_driver": "Volatilitas Bawang Merah & Hambatan Logistik", "rainfall_shock_mm": 48.0, "supply_volatility": "Tinggi", "recommended_action": "Inspeksi jalur distribusi pelabuhan Belawan dan intervensi cadangan pangan daerah." },
    { "code": "33", "name": "Jawa Tengah", "lat": -7.1509, "lon": 110.1402, "ewi_score": 58.6, "status": "Waspada", "primary_driver": "Kenaikan Harga Bawang Merah di Wilayah Pantura", "rainfall_shock_mm": 35.5, "supply_volatility": "Sedang", "recommended_action": "Monitoring cadangan lumbung desa di Brebes dan Demak." },
    { "code": "35", "name": "Jawa Timur", "lat": -7.5360, "lon": 112.2384, "ewi_score": 52.3, "status": "Waspada", "primary_driver": "Penurunan Stok Daging Ayam Ras di Rumah Potong Hewan", "rainfall_shock_mm": 22.0, "supply_volatility": "Sedang", "recommended_action": "Fasilitasi subsidi pakan unggas jagung lokal." },
    { "code": "13", "name": "Sumatera Barat", "lat": -0.7399, "lon": 100.8000, "ewi_score": 46.8, "status": "Waspada", "primary_driver": "Kenaikan Tipis Komoditas Beras Premium", "rainfall_shock_mm": 38.0, "supply_volatility": "Sedang", "recommended_action": "Pengawasan stok penggilingan beras Solok." },
    { "code": "31", "name": "DKI Jakarta", "lat": -6.2088, "lon": 106.8456, "ewi_score": 34.2, "status": "Aman", "primary_driver": "Stok Pasar Induk Kramat Jati Stabil & Terdistribusi", "rainfall_shock_mm": 18.2, "supply_volatility": "Rendah", "recommended_action": "Pertahankan kerja sama antar daerah (KAD) dengan sentra produksi Jawa Tengah." },
    { "code": "51", "name": "Bali", "lat": -8.4095, "lon": 115.1889, "ewi_score": 31.0, "status": "Aman", "primary_driver": "Suplai Komoditas Pangan Pokok Cukup", "rainfall_shock_mm": 12.5, "supply_volatility": "Rendah", "recommended_action": "Pemantauan rutin harga pasar pariwisata jelang hari raya keagamaan." },
    { "code": "73", "name": "Sulawesi Selatan", "lat": -3.6687, "lon": 119.9740, "ewi_score": 28.5, "status": "Aman", "primary_driver": "Surplus Beras & Minyak Goreng Terjaga", "rainfall_shock_mm": 15.0, "supply_volatility": "Rendah", "recommended_action": "Pertahankan ekspor komoditas antar pulau ke wilayah timur." },
    { "code": "16", "name": "Sumatera Selatan", "lat": -3.3194, "lon": 104.9147, "ewi_score": 24.1, "status": "Aman", "primary_driver": "Stabilitas Pasokan Padi Rawa Lebak", "rainfall_shock_mm": 14.8, "supply_volatility": "Rendah", "recommended_action": "Monitoring normal." },
    { "code": "64", "name": "Kalimantan Timur", "lat": 0.5387, "lon": 116.4194, "ewi_score": 22.0, "status": "Aman", "primary_driver": "Logistik Jalur Laut Lancar", "rainfall_shock_mm": 16.0, "supply_volatility": "Rendah", "recommended_action": "Monitoring normal pasokan komoditas Pelabuhan Semayang." }
  ],
  "time_series": {
    "months": ["Okt 2023", "Nov 2023", "Des 2023", "Jan 2024", "Feb 2024", "Mar 2024", "Apr 2024", "Mei 2024", "Jun 2024", "Jul 2024", "Agu 2024"],
    "cabai_rawit_historical": [42000, 46500, 58000, 52000, 48000, 62000, 68000, 56000, 51000, 49000, 54200],
    "bawang_merah_historical": [32000, 34000, 38000, 36000, 35000, 42000, 45000, 41000, 39000, 37500, 38900],
    "beras_medium_historical": [12800, 13000, 13200, 13400, 13900, 14200, 14000, 13800, 13750, 13800, 13850],
    "daging_ayam_historical": [34000, 34500, 35000, 36000, 36800, 38500, 39000, 38000, 37500, 37200, 37600],
    "minyak_goreng_historical": [17500, 17500, 17800, 17900, 18000, 18200, 18200, 18100, 18150, 18200, 18200]
  }
};

let dashboardData = FALLBACK_DATA;
let priceChart = null;
let currentCommodity = "cabai_rawit";

const PRESETS = {
  baseline: { rain: 15, log: 10, fuel: 5, demand: 5 },
  lanina: { rain: 65, log: 25, fuel: 15, demand: 10 },
  logistik: { rain: 20, log: 45, fuel: 30, demand: 15 },
  ramadan: { rain: 15, log: 20, fuel: 10, demand: 35 }
};

document.addEventListener("DOMContentLoaded", () => {
  initHeroCanvas();
  renderProvincesTable();
  renderPriceChart();
  initSimulatorListeners();
  calculateSimulator();

  // Try fetching external JSON if running on HTTP server
  fetch("data.json")
    .then(r => r.json())
    .then(data => {
      dashboardData = data;
      renderProvincesTable();
      renderPriceChart();
    })
    .catch(() => {
      // Offline file:/// protocol: smoothly uses FALLBACK_DATA
    });

  if (window.lucide) {
    lucide.createIcons();
  }

  if (typeof renderMathInElement !== "undefined") {
    renderMathInElement(document.body, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "$", right: "$", display: false }
      ]
    });
  }
});

/* Hero Background Particle Canvas */
function initHeroCanvas() {
  const canvas = document.getElementById("hero-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener("resize", () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const nodes = [];
  const count = Math.floor(width / 35);

  for (let i = 0; i < count; i++) {
    nodes.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6,
      r: Math.random() * 2 + 1
    });
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      a.x += a.vx;
      a.y += a.vy;

      if (a.x < 0 || a.x > width) a.vx *= -1;
      if (a.y < 0 || a.y > height) a.vy *= -1;

      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(5, 150, 105, 0.4)";
      ctx.fill();

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 130) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(5, 150, 105, ${0.2 * (1 - dist / 130)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }
  draw();
}

function renderProvincesTable() {
  if (!dashboardData || !dashboardData.provinces) return;
  const tbody = document.querySelector("#provinces-table tbody");
  if (!tbody) return;

  tbody.innerHTML = "";

  dashboardData.provinces.forEach((prov, idx) => {
    const tr = document.createElement("tr");
    tr.style.cursor = "pointer";
    if (idx === 0) tr.style.backgroundColor = "rgba(5, 150, 105, 0.06)";

    let badgeClass = "badge-aman";
    if (prov.status === "Siaga") badgeClass = "badge-siaga";
    else if (prov.status === "Waspada") badgeClass = "badge-waspada";

    tr.innerHTML = `
      <td><strong>${prov.name}</strong></td>
      <td style="font-family: var(--font-mono); font-weight: 700;">${prov.ewi_score}</td>
      <td><span class="badge-status ${badgeClass}">${prov.status}</span></td>
      <td style="font-size: 0.82rem; color: var(--text-secondary);">${prov.primary_driver.substring(0, 36)}...</td>
    `;

    tr.addEventListener("click", () => {
      document.querySelectorAll("#provinces-table tr").forEach(r => (r.style.backgroundColor = ""));
      tr.style.backgroundColor = "rgba(5, 150, 105, 0.06)";
      selectProvince(prov);
    });

    tbody.appendChild(tr);
  });
}

function selectProvince(prov) {
  const nameEl = document.getElementById("detail-prov-name");
  if (nameEl) nameEl.textContent = prov.name;

  const badge = document.getElementById("detail-prov-badge");
  if (badge) {
    badge.textContent = prov.status;
    badge.className = `badge-status badge-${prov.status.toLowerCase()}`;
  }

  const driverEl = document.getElementById("detail-prov-driver");
  if (driverEl) driverEl.textContent = prov.primary_driver;

  const actionEl = document.getElementById("detail-prov-action");
  if (actionEl) actionEl.textContent = prov.recommended_action;

  const rainEl = document.getElementById("detail-prov-rain");
  if (rainEl) rainEl.textContent = `${prov.rainfall_shock_mm} mm`;

  const volEl = document.getElementById("detail-prov-vol");
  if (volEl) {
    volEl.textContent = prov.supply_volatility;
    volEl.style.color =
      prov.supply_volatility === "Tinggi"
        ? "var(--color-danger)"
        : prov.supply_volatility === "Sedang"
        ? "var(--color-warning)"
        : "var(--color-success)";
  }
}

function initSimulatorListeners() {
  const sliders = ["sim-rain", "sim-log", "sim-fuel", "sim-demand"];
  sliders.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("input", calculateSimulator);
  });
}

function setPreset(name) {
  const p = PRESETS[name];
  if (!p) return;

  document.querySelectorAll(".scenario-pills .pill-btn").forEach(btn => btn.classList.remove("active"));
  if (event && event.target) {
    event.target.classList.add("active");
  }

  const rainInput = document.getElementById("sim-rain");
  const logInput = document.getElementById("sim-log");
  const fuelInput = document.getElementById("sim-fuel");
  const demandInput = document.getElementById("sim-demand");

  if (rainInput) rainInput.value = p.rain;
  if (logInput) logInput.value = p.log;
  if (fuelInput) fuelInput.value = p.fuel;
  if (demandInput) demandInput.value = p.demand;

  calculateSimulator();
}

function calculateSimulator() {
  const rain = parseFloat(document.getElementById("sim-rain")?.value || 20);
  const log = parseFloat(document.getElementById("sim-log")?.value || 15);
  const fuel = parseFloat(document.getElementById("sim-fuel")?.value || 10);
  const demand = parseFloat(document.getElementById("sim-demand")?.value || 10);

  const valRain = document.getElementById("val-rain");
  const valLog = document.getElementById("val-log");
  const valFuel = document.getElementById("val-fuel");
  const valDemand = document.getElementById("val-demand");

  if (valRain) valRain.textContent = `+${rain} mm`;
  if (valLog) valLog.textContent = `+${log}%`;
  if (valFuel) valFuel.textContent = `+${fuel}%`;
  if (valDemand) valDemand.textContent = `+${demand}%`;

  let score = 25 + (rain * 0.45) + (log * 0.55) + (fuel * 0.40) + (demand * 0.50);
  score = Math.max(10, Math.min(98, Math.round(score)));

  const estInfl = (score / 100) * 8.5 + 0.8;
  const affectedCount = Math.min(10, Math.max(1, Math.round((score / 100) * 9)));

  const scoreEl = document.getElementById("sim-score-val");
  const inflEl = document.getElementById("sim-infl-val");
  const affEl = document.getElementById("sim-aff-prov");

  if (scoreEl) scoreEl.textContent = score;
  if (inflEl) inflEl.textContent = `+${estInfl.toFixed(1)}%`;
  if (affEl) affEl.textContent = `${affectedCount} Wilayah`;

  const gauge = document.getElementById("sim-gauge");
  const badge = document.getElementById("sim-status-badge");
  const headline = document.getElementById("sim-headline");
  const desc = document.getElementById("sim-desc");
  const urgency = document.getElementById("sim-urgency");

  const degrees = (score / 100) * 360;
  let gaugeColor = "var(--color-primary)";

  if (score >= 70) {
    gaugeColor = "var(--color-danger)";
    if (badge) { badge.textContent = "Siaga Tinggi"; badge.className = "badge-status badge-siaga"; }
    if (headline) headline.textContent = "CRITICAL FOOD SUPPLY SHOCK";
    if (desc) desc.textContent = "Tekanan ekstrim pada distribusi pangan dan produksi lokal. Diperlukan operasi pasar darurat dan realokasi anggaran BTT daerah.";
    if (urgency) { urgency.textContent = "High"; urgency.style.color = "var(--color-danger)"; }
  } else if (score >= 45) {
    gaugeColor = "var(--color-warning)";
    if (badge) { badge.textContent = "Waspada"; badge.className = "badge-status badge-waspada"; }
    if (headline) headline.textContent = "MODERATE SUPPLY CHAIN PRESSURE";
    if (desc) desc.textContent = "Kondisi pasokan pangan dalam level waspada. Perlu pemantauan berkala pada komoditas cabai dan bawang di sentra produksi utama.";
    if (urgency) { urgency.textContent = "Medium"; urgency.style.color = "var(--color-warning)"; }
  } else {
    gaugeColor = "var(--color-success)";
    if (badge) { badge.textContent = "Aman"; badge.className = "badge-status badge-aman"; }
    if (headline) headline.textContent = "RESILIENT & STABLE SUPPLY";
    if (desc) desc.textContent = "Cadangan pangan dan jalur logistik dalam ambang batas aman. Tidak ada indikasi lonjakan inflasi dalam 30 hari ke depan.";
    if (urgency) { urgency.textContent = "Low"; urgency.style.color = "var(--color-success)"; }
  }

  if (gauge) {
    gauge.style.background = `conic-gradient(${gaugeColor} ${degrees}deg, var(--bg-surface-elevated) ${degrees}deg)`;
  }
}

function switchCommodity(comKey, btn) {
  currentCommodity = comKey;
  document.querySelectorAll(".chart-filter-bar .chart-pill").forEach(b => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
  renderPriceChart();
}

function renderPriceChart() {
  const ctx = document.getElementById("priceChart");
  if (!ctx || !dashboardData || !dashboardData.time_series) return;

  const ts = dashboardData.time_series;

  let datasetConfig = {
    label: "Cabai Rawit Merah (Rp/kg)",
    data: ts.cabai_rawit_historical,
    color: "#dc2626"
  };

  if (currentCommodity === "bawang_merah") {
    datasetConfig = { label: "Bawang Merah (Rp/kg)", data: ts.bawang_merah_historical, color: "#d97706" };
  } else if (currentCommodity === "beras_medium") {
    datasetConfig = { label: "Beras Medium (Rp/kg)", data: ts.beras_medium_historical, color: "#059669" };
  } else if (currentCommodity === "daging_ayam") {
    datasetConfig = { label: "Daging Ayam Ras (Rp/kg)", data: ts.daging_ayam_historical || [34000, 34500, 35000, 36000, 36800, 38500, 39000, 38000, 37500, 37200, 37600], color: "#7c3aed" };
  } else if (currentCommodity === "minyak_goreng") {
    datasetConfig = { label: "Minyak Goreng Kemasan (Rp/L)", data: ts.minyak_goreng_historical || [17500, 17500, 17800, 17900, 18000, 18200, 18200, 18100, 18150, 18200, 18200], color: "#2563eb" };
  }

  const maData = datasetConfig.data.map((val, idx, arr) => {
    if (idx < 2) return val;
    return Math.round((arr[idx] + arr[idx - 1] + arr[idx - 2]) / 3);
  });

  if (priceChart) {
    priceChart.destroy();
  }

  priceChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: ts.months,
      datasets: [
        {
          label: datasetConfig.label,
          data: datasetConfig.data,
          borderColor: datasetConfig.color,
          backgroundColor: datasetConfig.color + "15",
          borderWidth: 2.8,
          pointRadius: 4,
          pointHoverRadius: 6,
          tension: 0.3,
          fill: true
        },
        {
          label: "Moving Average (3-Month Trend)",
          data: maData,
          borderColor: "#64748b",
          borderWidth: 1.8,
          borderDash: [5, 5],
          pointRadius: 0,
          tension: 0.3,
          fill: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: "index",
        intersect: false
      },
      plugins: {
        legend: {
          position: "top",
          labels: {
            font: { family: "'Plus Jakarta Sans', sans-serif", size: 12, weight: 600 },
            usePointStyle: true,
            pointStyle: "circle"
          }
        },
        tooltip: {
          backgroundColor: "rgba(15, 23, 42, 0.92)",
          titleFont: { family: "'Plus Jakarta Sans', sans-serif", size: 13, weight: 700 },
          bodyFont: { family: "'JetBrains Mono', monospace", size: 12 },
          padding: 12,
          cornerRadius: 8,
          callbacks: {
            label: function (context) {
              return ` ${context.dataset.label}: Rp ${context.parsed.y.toLocaleString("id-ID")}`;
            }
          }
        }
      },
      scales: {
        y: {
          ticks: {
            callback: function (value) {
              return "Rp " + (value / 1000).toLocaleString() + "k";
            },
            font: { family: "'JetBrains Mono', monospace", size: 11 },
            color: "#64748b"
          },
          grid: { color: "rgba(15, 23, 42, 0.06)" }
        },
        x: {
          ticks: {
            font: { family: "'Plus Jakarta Sans', sans-serif", size: 11, weight: 600 },
            color: "#64748b"
          },
          grid: { display: false }
        }
      }
    }
  });
}

let dashboardData = null;
let priceChart = null;
let currentCommodity = "cabai_rawit";

// Preset configurations for stress-test lab
const PRESETS = {
  baseline: { rain: 15, log: 10, fuel: 5, demand: 5 },
  lanina: { rain: 65, log: 25, fuel: 15, demand: 10 },
  logistik: { rain: 20, log: 45, fuel: 30, demand: 15 },
  ramadan: { rain: 15, log: 20, fuel: 10, demand: 35 }
};

document.addEventListener("DOMContentLoaded", () => {
  initHeroCanvas();
  initDashboard();
  initSimulatorListeners();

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

/* Dashboard Ingestion & Initial Render */
async function initDashboard() {
  try {
    const res = await fetch("data.json");
    dashboardData = await res.json();
    
    renderProvincesTable();
    renderPriceChart();
    calculateSimulator();
  } catch (err) {
    console.error("Gagal membaca data.json:", err);
  }
}

function renderProvincesTable() {
  if (!dashboardData) return;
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
  document.getElementById("detail-prov-name").textContent = prov.name;

  const badge = document.getElementById("detail-prov-badge");
  badge.textContent = prov.status;
  badge.className = `badge-status badge-${prov.status.toLowerCase()}`;

  document.getElementById("detail-prov-driver").textContent = prov.primary_driver;
  document.getElementById("detail-prov-action").textContent = prov.recommended_action;
  document.getElementById("detail-prov-rain").textContent = `${prov.rainfall_shock_mm} mm`;

  const volEl = document.getElementById("detail-prov-vol");
  volEl.textContent = prov.supply_volatility;
  volEl.style.color =
    prov.supply_volatility === "Tinggi"
      ? "var(--color-danger)"
      : prov.supply_volatility === "Sedang"
      ? "var(--color-warning)"
      : "var(--color-success)";
}

/* Stress-Test Simulator Logic */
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
  event.target.classList.add("active");

  document.getElementById("sim-rain").value = p.rain;
  document.getElementById("sim-log").value = p.log;
  document.getElementById("sim-fuel").value = p.fuel;
  document.getElementById("sim-demand").value = p.demand;

  calculateSimulator();
}

function calculateSimulator() {
  const rain = parseFloat(document.getElementById("sim-rain")?.value || 20);
  const log = parseFloat(document.getElementById("sim-log")?.value || 15);
  const fuel = parseFloat(document.getElementById("sim-fuel")?.value || 10);
  const demand = parseFloat(document.getElementById("sim-demand")?.value || 10);

  document.getElementById("val-rain").textContent = `+${rain} mm`;
  document.getElementById("val-log").textContent = `+${log}%`;
  document.getElementById("val-fuel").textContent = `+${fuel}%`;
  document.getElementById("val-demand").textContent = `+${demand}%`;

  // Calculated composite stress score (0 - 100)
  let score = 25 + (rain * 0.45) + (log * 0.55) + (fuel * 0.40) + (demand * 0.50);
  score = Math.max(10, Math.min(98, Math.round(score)));

  // Est. Inflation percentage
  const estInfl = (score / 100) * 8.5 + 0.8;
  const affectedCount = Math.min(10, Math.max(1, Math.round((score / 100) * 9)));

  document.getElementById("sim-score-val").textContent = score;
  document.getElementById("sim-infl-val").textContent = `+${estInfl.toFixed(1)}%`;
  document.getElementById("sim-aff-prov").textContent = `${affectedCount} Wilayah`;

  const gauge = document.getElementById("sim-gauge");
  const badge = document.getElementById("sim-status-badge");
  const headline = document.getElementById("sim-headline");
  const desc = document.getElementById("sim-desc");
  const urgency = document.getElementById("sim-urgency");

  const degrees = (score / 100) * 360;
  let gaugeColor = "var(--color-primary)";

  if (score >= 70) {
    gaugeColor = "var(--color-danger)";
    badge.textContent = "Siaga Tinggi";
    badge.className = "badge-status badge-siaga";
    headline.textContent = "CRITICAL FOOD SUPPLY SHOCK";
    desc.textContent = "Tekanan ekstrim pada distribusi pangan dan produksi lokal. Diperlukan operasi pasar darurat dan realokasi anggaran BTT daerah.";
    urgency.textContent = "High";
    urgency.style.color = "var(--color-danger)";
  } else if (score >= 45) {
    gaugeColor = "var(--color-warning)";
    badge.textContent = "Waspada";
    badge.className = "badge-status badge-waspada";
    headline.textContent = "MODERATE SUPPLY CHAIN PRESSURE";
    desc.textContent = "Kondisi pasokan pangan dalam level waspada. Perlu pemantauan berkala pada komoditas cabai dan bawang di sentra produksi utama.";
    urgency.textContent = "Medium";
    urgency.style.color = "var(--color-warning)";
  } else {
    gaugeColor = "var(--color-success)";
    badge.textContent = "Aman";
    badge.className = "badge-status badge-aman";
    headline.textContent = "RESILIENT & STABLE SUPPLY";
    desc.textContent = "Cadangan pangan dan jalur logistik dalam ambang batas aman. Tidak ada indikasi lonjakan inflasi dalam 30 hari ke depan.";
    urgency.textContent = "Low";
    urgency.style.color = "var(--color-success)";
  }

  if (gauge) {
    gauge.style.background = `conic-gradient(${gaugeColor} ${degrees}deg, var(--bg-surface-elevated) ${degrees}deg)`;
  }
}

/* Price Dynamics Chart */
function switchCommodity(comKey, btn) {
  currentCommodity = comKey;
  document.querySelectorAll(".chart-filter-bar .chart-pill").forEach(b => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
  renderPriceChart();
}

function renderPriceChart() {
  const ctx = document.getElementById("priceChart");
  if (!ctx || !dashboardData) return;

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
    datasetConfig = { label: "Daging Ayam Ras (Rp/kg)", data: [34000, 34500, 35000, 36000, 36800, 38500, 39000, 38000, 37500, 37200, 37600], color: "#7c3aed" };
  } else if (currentCommodity === "minyak_goreng") {
    datasetConfig = { label: "Minyak Goreng Kemasan (Rp/L)", data: [17500, 17500, 17800, 17900, 18000, 18200, 18200, 18100, 18150, 18200, 18200], color: "#2563eb" };
  }

  // Calculate 3-month moving average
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

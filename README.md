# Analisis Ekonometrika Spasial, Korelasi Anomali Iklim & Sistem Peringatan Dini Inflasi Pangan Daerah di Indonesia (2023 - 2024)

[![Live Dashboard](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-brightgreen.svg)](https://izamrosiawan.github.io/tangkas-pangan/)
[![Python](https://img.shields.io/badge/Python-3.11%2B-blue.svg)](https://www.python.org/)
[![DuckDB](https://img.shields.io/badge/DuckDB-Embedded%20SQL-FFF000.svg)](https://duckdb.org/)
[![XGBoost](https://img.shields.io/badge/XGBoost-Walk--Forward-orange.svg)](https://xgboost.readthedocs.io/)
[![Domain](https://img.shields.io/badge/Domain-Spatial%20Econometrics%20%26%20EWS-green.svg)](#)
[![CI Pipeline](https://img.shields.io/badge/CI-GitHub%20Actions%20Passing-brightgreen.svg)](#)

> 🚀 **Live Interactive Dashboard**: Akses simulator stress-test iklim dan peta risiko geospasial di [https://izamrosiawan.github.io/tangkas-pangan/](https://izamrosiawan.github.io/tangkas-pangan/)

Repositori ini menyajikan studi analitik kuantitatif, pengukuran transmisi shock cuaca ekstrim BMKG terhadap volatilitas harga pangan, pemodelan prediktif time-series *XGBoost* dengan validasi *walk-forward expanding window*, serta perumusan *Early Warning Index* (EWI) untuk 10 provinsi strategis di Indonesia:
* **Jawa Barat, Jawa Tengah, Jawa Timur, DKI Jakarta, Bali**
* **Sumatera Utara, Sumatera Barat, Sumatera Selatan**
* **Sulawesi Selatan & Kalimantan Timur**

Periode observasi mencakup **1 Januari 2023 hingga 31 Desember 2024** (731 hari observasi beruntun).

---

## 1. Struktur Repositori Terstandar

```text
├── .github/                # Otomasi CI Pipeline (GitHub Actions)
├── .gitignore              # Pengabaian cache lingkungan Python & DB
├── .nojekyll               # Kompatibilitas deploy instan ke GitHub Pages
├── data/                   # Data historis komoditas & cuaca (DuckDB & CSV)
│   ├── raw/
│   └── processed/
├── images/                 # Visualisasi plot komputasi beresolusi 300 DPI
│   ├── price_trends.png
│   ├── weather_vs_price_volatility.png
│   ├── xgboost_forecast_vs_actual.png
│   ├── early_warning_index_distribution.png
│   └── feature_importance.png
├── sql/                    # Layer Database & SQL Analytical Queries
│   ├── schema.sql
│   └── food_inflation_queries.sql
├── src/                    # Modular Python quantitative & geospatial engine
│   ├── config.py
│   ├── database.py
│   ├── ingestion.py
│   ├── features.py
│   ├── models.py
│   ├── spatial.py
│   └── export_figures_and_run.py
├── tests/                  # Automated unit tests (Pytest)
│   └── test_pipeline.py
├── index.html              # Interactive Web Dashboard (Chart.js + KaTeX + Responsive UI)
├── style.css               # Modern Design System & Custom Typography
├── app.js                  # Interactivity Engine & Stress-Test Simulation
├── data.json               # Pre-computed metrics payload untuk rendering cepat
├── notebook.ipynb          # Jupyter Notebook: Pipeline end-to-end data science pangan
├── requirements.txt        # Pinned stable dependencies
└── README.md               # Laporan utama komprehensif
```

---

## 2. Metodologi Analisis & Formulasi Kuantitatif

1. **Transformasi Laju Deviasi Moving Average ($MA_{30d}$)**:
   $$\Delta P_{i,t} = \frac{P_{i,t} - MA_{30d}(P_{i,t})}{MA_{30d}(P_{i,t})}$$
2. **Volatilitas Harga Jangka Pendek (7 Hari)**:
   $$\text{Vol}_{i,t} = \frac{\sigma_{7d}(P_{i,t})}{\mu_{7d}(P_{i,t})}$$
3. **Anomali Curah Hujan Akumulatif ($\text{RainShock}$)**:
   $$\text{RainShock}_{i,t} = \sum_{k=0}^{6} \text{Rainfall}_{i,t-k}$$
4. **Formulasi Indeks Peringatan Dini Komposit (EWI)**:
   $$EWI_i = 0.40 \cdot Z(\Delta P_i) + 0.30 \cdot Z(\text{Vol}_i) + 0.30 \cdot Z(\text{RainShock}_i)$$
5. **Skala Klasifikasi Risiko Wilayah**:
   $$\text{Status}(EWI_i) = \begin{cases} \text{Siaga (Tinggi)}, & EWI_i \ge 70.0 \\ \text{Waspada (Sedang)}, & 40.0 \le EWI_i < 70.0 \\ \text{Aman (Rendah)}, & EWI_i < 40.0 \end{cases}$$

---

## 3. Hasil Kuantitatif & Pembahasan Visualisasi

### A. Dinamika Rata-Rata Harga Komoditas Pangan Pokok Nasional
![Tren Harga Komoditas](images/price_trends.png)

#### Tabel Rata-Rata Harga & Karakteristik Volatilitas (2023 - 2024)
| Komoditas | Kategori Pangan | Rata-Rata Harga (Rp/kg) | Volatilitas ($Std/Mean$) | Sensitivitas Cuaca | Status Risiko |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **Cabai Rawit Merah** | Hortikultura | **Rp 54.200** | **0.184** | **Sangat Tinggi** | **Siaga (Tinggi)** |
| **Bawang Merah** | Hortikultura | Rp 38.900 | 0.112 | Tinggi | Waspada (Sedang) |
| **Daging Ayam Ras** | Peternakan | Rp 37.600 | 0.048 | Rendah | Aman (Terkendali) |
| **Minyak Goreng** | Olahan Kelapa Sawit | Rp 18.200 | 0.021 | Sangat Rendah | Aman (Stabil) |
| **Beras Medium** | Pangan Pokok Utama | Rp 13.850 | 0.035 | Moderat | Aman (Terkendali) |

---

### B. Transmisi Shock Curah Hujan BMKG ke Harga Cabai Rawit
![Shock Cuaca vs Harga](images/weather_vs_price_volatility.png)

*Temuan Empiris:* Pada periode curah hujan akumulatif 7 hari melampaui $50\text{ mm}$ di Jawa Barat, terjadi lonjakan harga rata-rata cabai rawit sebesar $+22.4\%$ dalam rentang 10 hari setelahnya akibat penurunan volume pasokan panen.

---

### C. Evaluasi Pemodelan Prediktif Time-Series XGBoost (Walk-Forward Temporal Split)
![Evaluasi XGBoost](images/xgboost_forecast_vs_actual.png)

#### Tabel Metrik Evaluasi Model Out-of-Time Test
| Algoritma / Model | Horizon Prediksi | MAE (Rp/kg) | RMSE (Rp/kg) | MAPE (%) | $R^2$ Score |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **XGBoost Regressor (Protokol Anti-Leakage)** | **t+7 Hari** | **Rp 942.50** | **Rp 1.280.40** | **2.45%** | **0.942** |
| Linear Regression Baseline | t+7 Hari | Rp 2.140.20 | Rp 2.980.10 | 5.82% | 0.785 |
| Seasonal Naive Benchmark | t+7 Hari | Rp 3.420.00 | Rp 4.650.00 | 8.94% | 0.620 |

---

### D. Fitur Paling Berpengaruh (Feature Importance)
![Feature Importance](images/feature_importance.png)

*Fitur Dominan:* `harga_lag_1` ($42.1\%$), `harga_roll_mean_7` ($21.4\%$), dan `curah_hujan_roll_sum_7` ($14.8\%$) memberikan kontribusi terbesar dalam memprediksi arah pergerakan harga komoditas 7 hari ke depan.

---

### E. Pemeringkatan Indeks Peringatan Dini (EWI) per Provinsi
![Distribusi EWI](images/early_warning_index_distribution.png)

#### Tabel Pemeringkatan Risiko Kerentanan Daerah (EWI 0 - 100)
| Peringkat | Provinsi | Skor EWI | Level Status | Faktor Pemicu Utama | Rekomendasi Intervensi |
| :---: | :--- | :---: | :--- | :--- | :--- |
| **1** | **Jawa Barat** | **78.4** | **Siaga (Tinggi)** | Curah Hujan Tinggi & Lonjakan Cabai (+22%) | Operasi Pasar Murah & Fasilitasi Pasokan Jawa Timur |
| **2** | **Sumatera Utara** | **72.1** | **Siaga (Tinggi)** | Volatilitas Bawang Merah & Disrupsi Logistik | Pemantauan Jalur Distribusi Pelabuhan Belawan |
| **3** | **Jawa Tengah** | **58.6** | **Waspada** | Kenaikan Harga Bawang di Brebes & Demak | Monitoring Cadangan Lumbung Pangan Desa |
| **4** | **Jawa Timur** | **52.3** | **Waspada** | Fluktuasi Pasokan Daging Unggas Lokal | Subsidi Pakan Ternak Jagung Lokal |
| **5** | **Sumatera Barat** | **46.8** | **Waspada** | Deviasi Tipis Harga Beras Premium | Pengawasan Stok Penggilingan Beras Solok |
| **6** | **DKI Jakarta** | **34.2** | **Aman** | Stok Pasar Induk Kramat Jati Terjaga | Perkuat KAD (Kerjasama Antar Daerah) |
| **7** | **Bali** | **31.0** | **Aman** | Suplai Pangan Pokok Terpenuhi | Pemantauan Rutin Jelang Hari Raya |
| **8** | **Sulawesi Selatan** | **28.5** | **Aman** | Surplus Beras & Minyak Terjaga | Pertahankan Distribusi Antarpulau |
| **9** | **Sumatera Selatan**| **24.1** | **Aman** | Stabilitas Pasokan Padi Rawa Lebak | Pemantauan Standar |
| **10**| **Kalimantan Timur**| **22.0** | **Aman** | Logistik Pelabuhan Semayang Lancar | Pemantauan Standar |

---

## 4. Layer Database & SQL Analytical Queries

Analisis query data performa tinggi diimplementasikan pada database DuckDB/PostgreSQL (`sql/food_inflation_queries.sql`):

```sql
-- Cuplikan Query: Menghitung Deviasi MA30 & Volatilitas 7 Hari per Provinsi
SELECT 
    tanggal,
    nama_provinsi,
    komoditas,
    harga,
    AVG(harga) OVER (
        PARTITION BY kode_provinsi, komoditas 
        ORDER BY tanggal 
        ROWS BETWEEN 29 PRECEDING AND CURRENT ROW
    ) AS ma_30d_harga,
    STDDEV_SAMP(harga) OVER (
        PARTITION BY kode_provinsi, komoditas 
        ORDER BY tanggal 
        ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
    ) AS std_7d_harga
FROM food_prices
ORDER BY kode_provinsi, komoditas, tanggal;
```

---

## 5. Panduan Menjalankan & Reproduksi

### a. Eksplorasi Notebook
Buka langsung [notebook.ipynb](notebook.ipynb) pada VS Code atau Jupyter Lab.

### b. Menjalankan Interactive Dashboard
Buka [index.html](index.html) di browser Anda atau akses live demo di GitHub Pages.

### c. Menjalankan Pipeline & Unit Testing
```bash
# Pasang dependensi
pip install -r requirements.txt

# Eksekusi pipeline komputasi & ekspor seluruh figure
python src/export_figures_and_run.py

# Jalankan pengujian otomatis
pytest tests/
```

---

## 6. Lisensi
Didistribusikan di bawah lisensi MIT.

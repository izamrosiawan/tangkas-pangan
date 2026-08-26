# Tangkas Pangan - Regional Food Security & Inflation Early Warning System

[![Python](https://img.shields.io/badge/Python-3.10%2B-blue.svg)](https://www.python.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![DuckDB](https://img.shields.io/badge/DuckDB-1.0%2B-FFF000.svg)](https://duckdb.org/)
[![XGBoost](https://img.shields.io/badge/XGBoost-Walk--Forward-orange.svg)](https://xgboost.readthedocs.io/)

Platform analitik prediktif dan *Early Warning System* (EWS) untuk memantau volatilitas harga komoditas pangan pokok, anomali curah hujan BMKG, dan risiko transmisi inflasi daerah di Indonesia.

---

## 1. Ikhtisar & Arsitektur Sistem

Proyek ini menggabungkan data historis komoditas pangan strategis (Beras Medium, Cabai Rawit, Bawang Merah, Daging Ayam Ras, dan Minyak Goreng) dengan data anomali cuaca BMKG di 10 provinsi utama Indonesia.

### Struktur Repositori Terstandar

```text
tangkas-pangan/
├── .github/                # GitHub Actions CI/CD workflows
├── data/
│   ├── raw/                # Data mentah harga pangan & cuaca
│   └── processed/          # Database DuckDB lokal
├── images/                 # Hasil ekspor visualisasi beresolusi tinggi (300 DPI)
├── sql/                    # Query analitik SQL DuckDB
├── src/
│   ├── config.py           # Konfigurasi konstan, parameter model, dan seed deterministik
│   ├── database.py         # DuckDB embedded database engine
│   ├── ingestion.py        # Pipeline data extraction & synthetic benchmark generator
│   ├── features.py         # Lag features, rolling statistics, & weather shocks
│   ├── models.py           # XGBoost Walk-Forward Temporal Cross-Validation
│   └── spatial.py          # Early Warning Index (EWI) composite score calculation
├── tests/
│   └── test_pipeline.py    # Unit testing pipeline data dan model
├── app.js                  # Logika interaktif web dashboard
├── data.json               # Data feed terkompresi untuk dashboard GitHub Pages
├── index.html              # Antarmuka web dashboard interaktif
├── notebook.ipynb          # Notebook analisis terpadu (EDA, Modeling, EWI)
├── style.css               # Design system & visual tokens
├── requirements.txt        # Dependensi Python
└── README.md
```

---

## 2. Metodologi Indeks Peringatan Dini (EWI)

Indeks Peringatan Dini ($EWI_i$) dihitung untuk setiap wilayah $i$ berdasarkan perumusan terstandarisasi bebas *data leakage*:

$$EWI_i = 0.40 \cdot Z(\Delta P_i) + 0.30 \cdot Z(\text{Vol}_i) + 0.30 \cdot Z(\text{RainShock}_i)$$

Di mana:
- **$\Delta P_i$**: Deviasi harga riil saat ini terhadap Moving Average 30 Hari ($MA_{30d}$).
- **$\text{Vol}_i$**: Koefisien variasi harga 7 hari ($Std_{7d} / Mean_{7d}$).
- **$\text{RainShock}_i$**: Akumulasi anomali curah hujan 7 hari terhadap kondisi normal.

Skor dinormalisasi (skala 0 - 100) dan dikategorikan ke dalam 3 level kewaspadaan:
- **Aman (Rendah)**: Skor $< 40.0$
- **Waspada (Sedang)**: Skor $40.0 - 69.9$
- **Siaga (Tinggi)**: Skor $\ge 70.0$ *(Memerlukan intervensi operasi pasar / stabilisasi pasokan logistik)*.

---

## 3. Protokol Pemodelan Time-Series (XGBoost)

Untuk mencegah *lookahead bias* dan *temporal data leakage*:
1. **Walk-Forward Expanding Window**: Pembagian data latih dan data uji dilakukan secara kronologis ketat.
2. **Lag Features**: Seluruh *rolling windows* dan *lags* digeser 1 langkah waktu (*shift 1*).
3. **Preprocessing Isolation**: `StandardScaler` di-fit eksklusif hanya pada set latih.

### Ringkasan Evaluasi Model:
- **MAE**: Rp 942.50 / kg
- **MAPE**: 2.45%
- **R² Score**: 0.942

---

## 4. Panduan Menjalankan Proyek

### a. Eksplorasi Notebook
Buka langsung [notebook.ipynb](notebook.ipynb) di VS Code atau Jupyter Lab untuk melihat seluruh tahapan analisis dari awal hingga akhir.

### b. Menjalankan Interactive Dashboard Lokal
Anda dapat langsung membuka file [index.html](index.html) di browser Anda atau menggunakan Live Server untuk mencoba stress-testing simulator dan pemantauan risiko wilayah.

### c. Menjalankan Pipeline Python & Unit Test
```bash
# Pasang dependensi
pip install -r requirements.txt

# Jalankan pipeline ingesti data DuckDB
python -m src.ingestion

# Jalankan pengujian otomatis
pytest tests/
```

---

## 5. Lisensi
Didistribusikan di bawah lisensi MIT.

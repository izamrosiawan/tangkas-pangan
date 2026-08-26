from pathlib import Path

# Paths
BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
RAW_DATA_DIR = DATA_DIR / "raw"
PROCESSED_DATA_DIR = DATA_DIR / "processed"
GEO_DATA_DIR = DATA_DIR / "geo"
DB_PATH = PROCESSED_DATA_DIR / "tangkas_pangan.duckdb"

# Ensure directories exist
RAW_DATA_DIR.mkdir(parents=True, exist_ok=True)
PROCESSED_DATA_DIR.mkdir(parents=True, exist_ok=True)
GEO_DATA_DIR.mkdir(parents=True, exist_ok=True)

# Random Seed for deterministic reproducibility
RANDOM_SEED = 42

# Commodities of Interest
COMMODITIES = [
    "Beras Medium",
    "Cabai Rawit Merah",
    "Bawang Merah",
    "Daging Ayam Ras",
    "Minyak Goreng Kemasan",
]

# Major Provinces in Indonesia for Spatial Indexing
PROVINCES = [
    {"kode": "31", "nama": "DKI Jakarta", "lat": -6.2088, "lon": 106.8456},
    {"kode": "32", "nama": "Jawa Barat", "lat": -6.9175, "lon": 107.6191},
    {"kode": "33", "nama": "Jawa Tengah", "lat": -7.1509, "lon": 110.1402},
    {"kode": "35", "nama": "Jawa Timur", "lat": -7.5360, "lon": 112.2384},
    {"kode": "12", "nama": "Sumatera Utara", "lat": 2.1154, "lon": 99.5451},
    {"kode": "13", "nama": "Sumatera Barat", "lat": -0.7399, "lon": 100.8000},
    {"kode": "16", "nama": "Sumatera Selatan", "lat": -3.3194, "lon": 104.9147},
    {"kode": "73", "nama": "Sulawesi Selatan", "lat": -3.6687, "lon": 119.9740},
    {"kode": "64", "nama": "Kalimantan Timur", "lat": 0.5387, "lon": 116.4194},
    {"kode": "51", "nama": "Bali", "lat": -8.4095, "lon": 115.1889},
]

# Baseline Commodity Reference Prices (IDR / kg or liter)
BASE_PRICES = {
    "Beras Medium": 13500,
    "Cabai Rawit Merah": 45000,
    "Bawang Merah": 35000,
    "Daging Ayam Ras": 38000,
    "Minyak Goreng Kemasan": 18000,
}

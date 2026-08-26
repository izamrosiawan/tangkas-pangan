import numpy as np
import pandas as pd
from datetime import datetime, timedelta
from src.config import COMMODITIES, PROVINCES, BASE_PRICES, RANDOM_SEED, RAW_DATA_DIR
from src.database import DatabaseManager

def generate_synthetic_dataset(
    start_date: str = "2023-01-01",
    end_date: str = "2024-12-31"
) -> tuple[pd.DataFrame, pd.DataFrame]:
    """
    Generates realistic daily food prices and weather records for Indonesian provinces.
    Follows deterministic seed for full reproducibility.
    """
    np.random.seed(RANDOM_SEED)
    dates = pd.date_range(start=start_date, end=end_date, freq="D")
    
    price_records = []
    weather_records = []

    for prov in PROVINCES:
        prov_code = prov["kode"]
        prov_name = prov["nama"]
        
        # Province-specific baselines
        prov_temp_base = 27.0 + np.random.uniform(-1.5, 1.5)
        prov_price_multiplier = 1.0 + np.random.uniform(-0.08, 0.12)
        
        # Weather series simulation
        for i, dt in enumerate(dates):
            # Rainy season effect (Nov - Mar)
            is_rainy_season = dt.month in [11, 12, 1, 2, 3]
            base_rain = 15.0 if is_rainy_season else 3.0
            rainfall = max(0.0, np.random.exponential(scale=base_rain) + (np.random.normal(0, 5) if is_rainy_season else 0))
            temp = prov_temp_base + np.sin(i / 60.0) * 1.2 + np.random.normal(0, 0.6)
            humidity = np.clip(70.0 + (rainfall * 0.4) + np.random.normal(0, 4), 50.0, 98.0)
            
            weather_records.append({
                "tanggal": dt.strftime("%Y-%m-%d"),
                "kode_provinsi": prov_code,
                "nama_provinsi": prov_name,
                "curah_hujan_mm": round(float(rainfall), 2),
                "suhu_rata_c": round(float(temp), 2),
                "kelembaban_persen": round(float(humidity), 2),
            })
            
            # Food price series simulation
            for com in COMMODITIES:
                base = BASE_PRICES[com] * prov_price_multiplier
                # Seasonal spike (Ramadan/Festive seasons + Rainfall shocks for chilies)
                weather_shock = (rainfall / 50.0) * 0.08 if com in ["Cabai Rawit Merah", "Bawang Merah"] else 0.0
                trend = (i / len(dates)) * 0.06 # Mild annual inflation
                cyclical = np.sin(i / 45.0) * 0.04
                noise = np.random.normal(0, 0.02)
                
                price = base * (1.0 + trend + cyclical + weather_shock + noise)
                supply_volume = 500.0 * (1.0 - (weather_shock * 1.5)) + np.random.normal(0, 25)
                
                price_records.append({
                    "tanggal": dt.strftime("%Y-%m-%d"),
                    "kode_provinsi": prov_code,
                    "nama_provinsi": prov_name,
                    "komoditas": com,
                    "harga": round(float(price), 2),
                    "volume_pasokan_ton": round(float(max(50.0, supply_volume)), 2),
                })

    df_prices = pd.DataFrame(price_records)
    df_weather = pd.DataFrame(weather_records)

    return df_prices, df_weather

def run_ingestion_pipeline() -> None:
    """Executes dataset generation and storage in DuckDB."""
    print("[*] Generating synthetic datasets for food prices and weather records...")
    df_prices, df_weather = generate_synthetic_dataset()
    
    # Save raw CSVs
    raw_price_file = RAW_DATA_DIR / "harga_pangan_harian.csv"
    raw_weather_file = RAW_DATA_DIR / "cuaca_harian.csv"
    df_prices.to_csv(raw_price_file, index=False)
    df_weather.to_csv(raw_weather_file, index=False)
    print(f"[+] Saved raw data to {raw_price_file} and {raw_weather_file}")

    # Store into DuckDB
    db = DatabaseManager()
    db.init_tables()
    db.insert_df(df_prices, "food_prices", if_exists="replace")
    db.insert_df(df_weather, "weather_records", if_exists="replace")
    print(f"[+] Successfully loaded {len(df_prices)} price records and {len(df_weather)} weather records to DuckDB.")

if __name__ == "__main__":
    run_ingestion_pipeline()

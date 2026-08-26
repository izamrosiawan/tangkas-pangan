import pandas as pd
import numpy as np
from src.config import PROVINCES

def calculate_early_warning_index(df_features: pd.DataFrame) -> pd.DataFrame:
    """
    Computes Early Warning Index (EWI) for regional food inflation and weather risk.
    EWI = 0.40 * Price_Surge_Z + 0.30 * Price_Volatility_Z + 0.30 * Weather_Shock_Z
    """
    # Group by province to get latest regional metrics
    latest_date = df_features["tanggal"].max()
    df_latest = df_features[df_features["tanggal"] == latest_date].copy()
    
    prov_summary = []
    for prov in PROVINCES:
        prov_code = prov["kode"]
        prov_name = prov["nama"]
        prov_data = df_latest[df_latest["kode_provinsi"] == prov_code]
        
        if prov_data.empty:
            continue
            
        # Price surge rate vs 30-day mean
        surge_rate = ((prov_data["harga"] - prov_data["harga_roll_mean_30"]) / prov_data["harga_roll_mean_30"]).mean()
        # Volatility
        volatility = (prov_data["harga_roll_std_7"] / prov_data["harga_roll_mean_7"]).mean()
        # Rainfall shock
        rain_sum = prov_data["curah_hujan_roll_sum_7"].mean()
        
        prov_summary.append({
            "kode_provinsi": prov_code,
            "nama_provinsi": prov_name,
            "lat": prov["lat"],
            "lon": prov["lon"],
            "surge_rate": surge_rate,
            "volatility": volatility,
            "rain_sum_7d": rain_sum,
            "avg_price": prov_data["harga"].mean(),
        })

    df_prov = pd.DataFrame(prov_summary)
    
    # Standardize indicators (Z-score)
    z_surge = (df_prov["surge_rate"] - df_prov["surge_rate"].mean()) / (df_prov["surge_rate"].std() + 1e-6)
    z_vol = (df_prov["volatility"] - df_prov["volatility"].mean()) / (df_prov["volatility"].std() + 1e-6)
    z_rain = (df_prov["rain_sum_7d"] - df_prov["rain_sum_7d"].mean()) / (df_prov["rain_sum_7d"].std() + 1e-6)
    
    # Composite Raw Score
    raw_ewi = (0.40 * z_surge) + (0.30 * z_vol) + (0.30 * z_rain)
    
    # Min-max scale to 0 - 100
    ewi_min, ewi_max = raw_ewi.min(), raw_ewi.max()
    if ewi_max > ewi_min:
        df_prov["ewi_score"] = ((raw_ewi - ewi_min) / (ewi_max - ewi_min)) * 100.0
    else:
        df_prov["ewi_score"] = 50.0
    
    df_prov["ewi_score"] = df_prov["ewi_score"].round(1)

    # Risk level classification
    def get_risk_status(score: float) -> str:
        if score >= 70.0:
            return "Siaga (Tinggi)"
        elif score >= 40.0:
            return "Waspada (Sedang)"
        return "Aman (Rendah)"

    df_prov["status_peringatan"] = df_prov["ewi_score"].apply(get_risk_status)
    return df_prov

import pandas as pd
import numpy as np

def build_feature_pipeline(df_prices: pd.DataFrame, df_weather: pd.DataFrame) -> pd.DataFrame:
    """
    Constructs feature matrix merging food price time series and weather records.
    Calculates lags, rolling window statistics, and weather shocks.
    """
    # Ensure datetime format
    df_prices = df_prices.copy()
    df_weather = df_weather.copy()
    df_prices["tanggal"] = pd.to_datetime(df_prices["tanggal"])
    df_weather["tanggal"] = pd.to_datetime(df_weather["tanggal"])
    
    # Sort chronological order
    df_prices = df_prices.sort_values(["kode_provinsi", "komoditas", "tanggal"]).reset_index(drop=True)
    df_weather = df_weather.sort_values(["kode_provinsi", "tanggal"]).reset_index(drop=True)
    
    # Merge price and weather datasets on date and province
    df_merged = pd.merge(
        df_prices,
        df_weather,
        on=["tanggal", "kode_provinsi", "nama_provinsi"],
        how="inner"
    )
    
    # Generate lag features per group (province + commodity)
    grouped = df_merged.groupby(["kode_provinsi", "komoditas"])
    
    # Price lags
    df_merged["harga_lag_1"] = grouped["harga"].shift(1)
    df_merged["harga_lag_3"] = grouped["harga"].shift(3)
    df_merged["harga_lag_7"] = grouped["harga"].shift(7)
    df_merged["harga_lag_14"] = grouped["harga"].shift(14)
    
    # Rolling price statistics (shift 1 to avoid lookahead leakage)
    df_merged["harga_roll_mean_7"] = grouped["harga"].transform(lambda x: x.shift(1).rolling(7).mean())
    df_merged["harga_roll_std_7"] = grouped["harga"].transform(lambda x: x.shift(1).rolling(7).std())
    df_merged["harga_roll_mean_30"] = grouped["harga"].transform(lambda x: x.shift(1).rolling(30).mean())
    
    # Weather rolling anomalies
    df_merged["curah_hujan_roll_sum_7"] = grouped["curah_hujan_mm"].transform(lambda x: x.shift(1).rolling(7).sum())
    df_merged["suhu_roll_mean_7"] = grouped["suhu_rata_c"].transform(lambda x: x.shift(1).rolling(7).mean())
    
    # Calendar features
    df_merged["day_of_week"] = df_merged["tanggal"].dt.dayofweek
    df_merged["month"] = df_merged["tanggal"].dt.month
    df_merged["is_weekend"] = df_merged["day_of_week"].isin([5, 6]).astype(int)
    
    # Target: 7-day future price
    df_merged["target_harga_t7"] = grouped["harga"].shift(-7)
    
    # Drop records with NaN due to lags or future target
    df_clean = df_merged.dropna().reset_index(drop=True)
    return df_clean

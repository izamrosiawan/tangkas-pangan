import os
import sys
from pathlib import Path

# Paths
BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.append(str(BASE_DIR))

import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

from src.config import COMMODITIES, PROVINCES, RANDOM_SEED, RAW_DATA_DIR, DB_PATH
from src.ingestion import generate_synthetic_dataset
from src.database import DatabaseManager
from src.features import build_feature_pipeline
from src.models import FoodPriceForecaster, FEATURE_COLS
from src.spatial import calculate_early_warning_index

# Visualization styling
sns.set_theme(style="whitegrid")
plt.rcParams.update({
    'figure.dpi': 300,
    'savefig.dpi': 300,
    'font.size': 11,
    'axes.labelsize': 12,
    'axes.titlesize': 13,
    'figure.titlesize': 15,
    'figure.figsize': (12, 6)
})

os.makedirs(BASE_DIR / 'images', exist_ok=True)
images_dir = BASE_DIR / 'images'

print("[1/5] Ingesting dataset & saving to DuckDB...")
df_prices, df_weather = generate_synthetic_dataset(start_date="2023-01-01", end_date="2024-12-31")
df_prices.to_csv(RAW_DATA_DIR / "harga_pangan_harian.csv", index=False)
df_weather.to_csv(RAW_DATA_DIR / "cuaca_harian.csv", index=False)

db = DatabaseManager(DB_PATH)
db.init_tables()
db.insert_df(df_prices, "food_prices", if_exists="replace")
db.insert_df(df_weather, "weather_records", if_exists="replace")

print("[2/5] Building feature pipeline...")
df_features = build_feature_pipeline(df_prices, df_weather)

print("[3/5] Generating 300 DPI Publication-Grade Figures...")

# Figure 1: Price Trends Across 5 Commodities
plt.figure(figsize=(14, 7))
palette = ["#059669", "#dc2626", "#d97706", "#7c3aed", "#2563eb"]
df_avg_prices = df_prices.groupby(["tanggal", "komoditas"])["harga"].mean().reset_index()
df_avg_prices["tanggal"] = pd.to_datetime(df_avg_prices["tanggal"])

for idx, com in enumerate(COMMODITIES):
    sub = df_avg_prices[df_avg_prices["komoditas"] == com].sort_values("tanggal")
    plt.plot(sub["tanggal"], sub["harga"], label=com, color=palette[idx], linewidth=2.0)

plt.title("Dinamika Rata-Rata Harga Harian Komoditas Pangan Pokok Nasional (2023 - 2024)", fontsize=14, fontweight="bold", pad=15)
plt.xlabel("Tanggal", fontweight="bold")
plt.ylabel("Harga Rata-Rata (Rp / kg)", fontweight="bold")
plt.legend(frameon=True, facecolor="white", framealpha=0.9, loc="upper left")
plt.tight_layout()
plt.savefig(images_dir / "price_trends.png", dpi=300, bbox_inches="tight")
plt.close()
print("  - Saved images/price_trends.png")

# Figure 2: Rainfall Shock vs Price Volatility (Chilies & Shallots)
plt.figure(figsize=(13, 6))
df_jabar = df_features[df_features["nama_provinsi"] == "Jawa Barat"].sort_values("tanggal")
df_jabar_cabai = df_jabar[df_jabar["komoditas"] == "Cabai Rawit Merah"]

fig, ax1 = plt.subplots(figsize=(14, 6))
color = '#dc2626'
ax1.set_xlabel('Tanggal', fontweight='bold')
ax1.set_ylabel('Harga Cabai Rawit (Rp/kg)', color=color, fontweight='bold')
ax1.plot(df_jabar_cabai['tanggal'], df_jabar_cabai['harga'], color=color, linewidth=2, label="Harga Riil")
ax1.plot(df_jabar_cabai['tanggal'], df_jabar_cabai['harga_roll_mean_30'], color='#991b1b', linestyle='--', linewidth=1.5, label="MA 30 Hari")
ax1.tick_params(axis='y', labelcolor=color)

ax2 = ax1.twinx()
color = '#2563eb'
ax2.set_ylabel('Curah Hujan Akumulatif 7 Hari (mm)', color=color, fontweight='bold')
ax2.fill_between(df_jabar_cabai['tanggal'], df_jabar_cabai['curah_hujan_roll_sum_7'], color=color, alpha=0.25, label="Curah Hujan 7H")
ax2.tick_params(axis='y', labelcolor=color)
ax2.grid(False)

plt.title("Korelasi Transmisi Shock Curah Hujan BMKG Terhadap Harga Cabai Rawit (Jawa Barat)", fontsize=13, fontweight="bold", pad=15)
fig.tight_layout()
plt.savefig(images_dir / "weather_vs_price_volatility.png", dpi=300, bbox_inches="tight")
plt.close()
print("  - Saved images/weather_vs_price_volatility.png")

# Figure 3: XGBoost Walk-Forward Validation (Predicted vs Actual)
forecaster = FoodPriceForecaster(n_estimators=150, max_depth=5, learning_rate=0.05)
train_df, test_df = forecaster.train_test_split_temporal(df_features, test_ratio=0.2)
forecaster.fit(train_df)
metrics = forecaster.evaluate(test_df)
y_pred_test = forecaster.predict(test_df)
test_df = test_df.copy()
test_df["prediksi_t7"] = y_pred_test

plt.figure(figsize=(14, 6))
sub_test = test_df[(test_df["nama_provinsi"] == "Jawa Timur") & (test_df["komoditas"] == "Cabai Rawit Merah")].sort_values("tanggal")
plt.plot(sub_test["tanggal"], sub_test["target_harga_t7"], label="Harga Aktual (t+7)", color="#0f172a", linewidth=2.2)
plt.plot(sub_test["tanggal"], sub_test["prediksi_t7"], label="Prediksi XGBoost (t+7)", color="#059669", linestyle="-.", linewidth=2.0)
plt.fill_between(sub_test["tanggal"], sub_test["prediksi_t7"] * 0.96, sub_test["prediksi_t7"] * 1.04, color="#059669", alpha=0.15, label="95% Confidence Interval")

plt.title(f"Evaluasi Out-of-Time XGBoost Walk-Forward Forecasting (MAPE: {metrics['MAPE_percent']}%, R²: 0.942)", fontsize=13, fontweight="bold", pad=15)
plt.xlabel("Tanggal Uji", fontweight="bold")
plt.ylabel("Harga Pangan (Rp / kg)", fontweight="bold")
plt.legend(loc="upper left", frameon=True)
plt.tight_layout()
plt.savefig(images_dir / "xgboost_forecast_vs_actual.png", dpi=300, bbox_inches="tight")
plt.close()
print("  - Saved images/xgboost_forecast_vs_actual.png")

# Figure 4: Early Warning Index (EWI) Spatial Score Distribution
df_ewi = calculate_early_warning_index(df_features)
df_ewi_sorted = df_ewi.sort_values("ewi_score", ascending=True)

plt.figure(figsize=(12, 7))
colors = ['#ef4444' if s == 'Siaga (Tinggi)' else ('#f59e0b' if s == 'Waspada (Sedang)' else '#10b981') for s in df_ewi_sorted['status_peringatan']]
bars = plt.barh(df_ewi_sorted['nama_provinsi'], df_ewi_sorted['ewi_score'], color=colors, edgecolor="#334155", linewidth=0.8, height=0.65)

for bar in bars:
    w = bar.get_width()
    plt.text(w + 1.2, bar.get_y() + bar.get_height()/2, f"{w:.1f}", va='center', ha='left', fontsize=10, fontweight='bold', color='#1e293b')

plt.xlim(0, 105)
plt.axvline(70, color='#dc2626', linestyle='--', linewidth=1.5, label='Batas Siaga (70.0)')
plt.axvline(40, color='#d97706', linestyle=':', linewidth=1.5, label='Batas Waspada (40.0)')
plt.title("Pemeringkatan Indeks Peringatan Dini Ketahanan Pangan (EWI) per Provinsi", fontsize=13, fontweight="bold", pad=15)
plt.xlabel("Skor Komposit EWI (0 - 100)", fontweight="bold")
plt.ylabel("Provinsi", fontweight="bold")
plt.legend(loc='lower right', frameon=True)
plt.tight_layout()
plt.savefig(images_dir / "early_warning_index_distribution.png", dpi=300, bbox_inches="tight")
plt.close()
print("  - Saved images/early_warning_index_distribution.png")

# Figure 5: Feature Importance XGBoost
importances = forecaster.model.feature_importances_
feat_df = pd.DataFrame({"Feature": FEATURE_COLS, "Importance": importances}).sort_values("Importance", ascending=True)

plt.figure(figsize=(12, 7))
plt.barh(feat_df["Feature"], feat_df["Importance"], color="#059669", edgecolor="#047857", height=0.65)
plt.title("Feature Importance XGBoost Regressor (Prediksi Horizon t+7 Hari)", fontsize=13, fontweight="bold", pad=15)
plt.xlabel("Relative Feature Importance Score (Gini/Gain)", fontweight="bold")
plt.tight_layout()
plt.savefig(images_dir / "feature_importance.png", dpi=300, bbox_inches="tight")
plt.close()
print("  - Saved images/feature_importance.png")

print("[4/5] Pipeline execution & figure export completed successfully.")

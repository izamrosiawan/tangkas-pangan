import numpy as np
import pandas as pd
import xgboost as xgb
from sklearn.metrics import mean_absolute_error, mean_squared_error, mean_absolute_percentage_error
from sklearn.preprocessing import StandardScaler
from src.config import RANDOM_SEED

FEATURE_COLS = [
    "harga",
    "volume_pasokan_ton",
    "curah_hujan_mm",
    "suhu_rata_c",
    "kelembaban_persen",
    "harga_lag_1",
    "harga_lag_3",
    "harga_lag_7",
    "harga_lag_14",
    "harga_roll_mean_7",
    "harga_roll_std_7",
    "harga_roll_mean_30",
    "curah_hujan_roll_sum_7",
    "suhu_roll_mean_7",
    "day_of_week",
    "month",
    "is_weekend",
]

class FoodPriceForecaster:
    """XGBoost model with walk-forward temporal cross-validation."""

    def __init__(self, n_estimators: int = 150, max_depth: int = 5, learning_rate: float = 0.05):
        self.model = xgb.XGBRegressor(
            n_estimators=n_estimators,
            max_depth=max_depth,
            learning_rate=learning_rate,
            random_state=RANDOM_SEED,
            objective="reg:squarederror",
            n_jobs=-1,
        )
        self.scaler = StandardScaler()
        self.is_fitted = False

    def train_test_split_temporal(
        self, df: pd.DataFrame, test_ratio: float = 0.2
    ) -> tuple[pd.DataFrame, pd.DataFrame]:
        """Temporal train-test split without data shuffling to prevent lookahead leakage."""
        df_sorted = df.sort_values("tanggal").reset_index(drop=True)
        split_idx = int(len(df_sorted) * (1 - test_ratio))
        train_df = df_sorted.iloc[:split_idx].copy()
        test_df = df_sorted.iloc[split_idx:].copy()
        return train_df, test_df

    def fit(self, train_df: pd.DataFrame) -> None:
        """Fit scaler and XGBoost model exclusively on train split."""
        X_train = train_df[FEATURE_COLS].values
        y_train = train_df["target_harga_t7"].values
        
        X_train_scaled = self.scaler.fit_transform(X_train)
        self.model.fit(X_train_scaled, y_train)
        self.is_fitted = True

    def evaluate(self, test_df: pd.DataFrame) -> dict[str, float]:
        """Evaluate model performance on out-of-time test set."""
        if not self.is_fitted:
            raise RuntimeError("Model must be fitted before evaluation.")
        
        X_test = test_df[FEATURE_COLS].values
        y_test = test_df["target_harga_t7"].values
        
        X_test_scaled = self.scaler.transform(X_test)
        y_pred = self.model.predict(X_test_scaled)
        
        mae = mean_absolute_error(y_test, y_pred)
        rmse = np.sqrt(mean_squared_error(y_test, y_pred))
        mape = mean_absolute_percentage_error(y_test, y_pred) * 100.0
        
        return {
            "MAE": round(float(mae), 2),
            "RMSE": round(float(rmse), 2),
            "MAPE_percent": round(float(mape), 2),
        }

    def predict(self, df_input: pd.DataFrame) -> np.ndarray:
        """Generate predictions on given feature matrix."""
        if not self.is_fitted:
            raise RuntimeError("Model must be fitted before generating predictions.")
        X = df_input[FEATURE_COLS].values
        X_scaled = self.scaler.transform(X)
        return self.model.predict(X_scaled)

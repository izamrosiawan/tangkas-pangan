import pytest
import pandas as pd
from src.ingestion import generate_synthetic_dataset
from src.features import build_feature_pipeline
from src.models import FoodPriceForecaster
from src.spatial import calculate_early_warning_index

def test_synthetic_data_generation():
    df_prices, df_weather = generate_synthetic_dataset(start_date="2024-01-01", end_date="2024-02-28")
    assert not df_prices.empty
    assert not df_weather.empty
    assert "harga" in df_prices.columns
    assert "curah_hujan_mm" in df_weather.columns

def test_feature_engineering_pipeline():
    df_prices, df_weather = generate_synthetic_dataset(start_date="2024-01-01", end_date="2024-03-31")
    df_features = build_feature_pipeline(df_prices, df_weather)
    
    assert not df_features.empty
    assert "harga_lag_1" in df_features.columns
    assert "target_harga_t7" in df_features.columns
    # Ensure no NaN values in clean features
    assert df_features.isna().sum().sum() == 0

def test_model_training_and_evaluation():
    df_prices, df_weather = generate_synthetic_dataset(start_date="2023-06-01", end_date="2024-06-01")
    df_features = build_feature_pipeline(df_prices, df_weather)
    
    forecaster = FoodPriceForecaster(n_estimators=30, max_depth=3)
    train_df, test_df = forecaster.train_test_split_temporal(df_features, test_ratio=0.2)
    
    forecaster.fit(train_df)
    metrics = forecaster.evaluate(test_df)
    
    assert "MAE" in metrics
    assert "MAPE_percent" in metrics
    assert metrics["MAPE_percent"] >= 0.0

def test_early_warning_index_calculation():
    df_prices, df_weather = generate_synthetic_dataset(start_date="2024-01-01", end_date="2024-03-31")
    df_features = build_feature_pipeline(df_prices, df_weather)
    df_ewi = calculate_early_warning_index(df_features)
    
    assert not df_ewi.empty
    assert "ewi_score" in df_ewi.columns
    assert "status_peringatan" in df_ewi.columns
    assert df_ewi["ewi_score"].min() >= 0.0
    assert df_ewi["ewi_score"].max() <= 100.0

-- SQL Analytical Queries for Regional Food Inflation & Weather Correlation

-- 1. Daily Moving Average 30-Day & Price Volatility per Province and Commodity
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

-- 2. Top Volatile Provinces by Commodity Price Surge Rate
WITH price_surge AS (
    SELECT 
        nama_provinsi,
        komoditas,
        AVG(harga) AS avg_current_price,
        (MAX(harga) - MIN(harga)) / NULLIF(MIN(harga), 0) * 100.0 AS max_spread_pct
    FROM food_prices
    WHERE tanggal >= '2024-01-01'
    GROUP BY nama_provinsi, komoditas
)
SELECT 
    nama_provinsi,
    komoditas,
    ROUND(avg_current_price, 2) AS avg_price_idr,
    ROUND(max_spread_pct, 2) AS spread_pct,
    DENSE_RANK() OVER (PARTITION BY komoditas ORDER BY max_spread_pct DESC) AS volatility_rank
FROM price_surge
ORDER BY komoditas, volatility_rank;

-- 3. Weather Anomaly Correlation: Extreme Rainfall (>50mm) vs Daily Price Changes
WITH daily_returns AS (
    SELECT 
        f.tanggal,
        f.nama_provinsi,
        f.komoditas,
        f.harga,
        w.curah_hujan_mm,
        (f.harga - LAG(f.harga, 1) OVER (PARTITION BY f.kode_provinsi, f.komoditas ORDER BY f.tanggal)) / 
            NULLIF(LAG(f.harga, 1) OVER (PARTITION BY f.kode_provinsi, f.komoditas ORDER BY f.tanggal), 0) * 100.0 AS daily_price_pct_change
    FROM food_prices f
    JOIN weather_records w 
        ON f.tanggal = w.tanggal AND f.kode_provinsi = w.kode_provinsi
)
SELECT 
    komoditas,
    CASE WHEN curah_hujan_mm >= 50.0 THEN 'Curah Hujan Ekstrim (>=50mm)' ELSE 'Curah Hujan Normal (<50mm)' END AS weather_category,
    ROUND(AVG(daily_price_pct_change), 3) AS avg_daily_pct_change,
    ROUND(STDDEV_SAMP(daily_price_pct_change), 3) AS std_volatility
FROM daily_returns
GROUP BY komoditas, CASE WHEN curah_hujan_mm >= 50.0 THEN 'Curah Hujan Ekstrim (>=50mm)' ELSE 'Curah Hujan Normal (<50mm)' END
ORDER BY komoditas, weather_category;

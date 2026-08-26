-- Schema Definition for Tangkas Pangan Relational Database (DuckDB / PostgreSQL)

CREATE TABLE IF NOT EXISTS food_prices (
    tanggal DATE NOT NULL,
    kode_provinsi VARCHAR(10) NOT NULL,
    nama_provinsi VARCHAR(50) NOT NULL,
    komoditas VARCHAR(50) NOT NULL,
    harga DOUBLE PRECISION NOT NULL,
    volume_pasokan_ton DOUBLE PRECISION NOT NULL,
    PRIMARY KEY (tanggal, kode_provinsi, komoditas)
);

CREATE TABLE IF NOT EXISTS weather_records (
    tanggal DATE NOT NULL,
    kode_provinsi VARCHAR(10) NOT NULL,
    nama_provinsi VARCHAR(50) NOT NULL,
    curah_hujan_mm DOUBLE PRECISION NOT NULL,
    suhu_rata_c DOUBLE PRECISION NOT NULL,
    kelembaban_persen DOUBLE PRECISION NOT NULL,
    PRIMARY KEY (tanggal, kode_provinsi)
);

CREATE INDEX IF NOT EXISTS idx_food_prices_date ON food_prices (tanggal);
CREATE INDEX IF NOT EXISTS idx_food_prices_prov_com ON food_prices (kode_provinsi, komoditas);
CREATE INDEX IF NOT EXISTS idx_weather_date ON weather_records (tanggal);

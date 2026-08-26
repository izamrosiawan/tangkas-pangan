import duckdb
import pandas as pd
from typing import Optional
from src.config import DB_PATH

class DatabaseManager:
    """Manages embedded DuckDB operations for Tangkas Pangan datasets."""

    def __init__(self, db_path: Optional[str] = None):
        self.db_path = str(db_path) if db_path else str(DB_PATH)

    def get_connection(self) -> duckdb.DuckDBPyConnection:
        return duckdb.connect(self.db_path)

    def execute_query(self, query: str, params: Optional[tuple] = None) -> None:
        with self.get_connection() as con:
            if params:
                con.execute(query, params)
            else:
                con.execute(query)

    def fetch_df(self, query: str, params: Optional[tuple] = None) -> pd.DataFrame:
        with self.get_connection() as con:
            if params:
                return con.execute(query, params).df()
            return con.execute(query).df()

    def insert_df(self, df: pd.DataFrame, table_name: str, if_exists: str = "append") -> None:
        with self.get_connection() as con:
            if if_exists == "replace":
                con.execute(f"DROP TABLE IF EXISTS {table_name}")
                con.execute(f"CREATE TABLE {table_name} AS SELECT * FROM df")
            elif if_exists == "append":
                con.execute(f"CREATE TABLE IF NOT EXISTS {table_name} AS SELECT * FROM df WHERE 1=0")
                con.execute(f"INSERT INTO {table_name} SELECT * FROM df")

    def init_tables(self) -> None:
        """Initialize core relational schemas."""
        with self.get_connection() as con:
            con.execute("""
                CREATE TABLE IF NOT EXISTS food_prices (
                    tanggal DATE,
                    kode_provinsi VARCHAR,
                    nama_provinsi VARCHAR,
                    komoditas VARCHAR,
                    harga DOUBLE,
                    volume_pasokan_ton DOUBLE
                );
            """)
            con.execute("""
                CREATE TABLE IF NOT EXISTS weather_records (
                    tanggal DATE,
                    kode_provinsi VARCHAR,
                    nama_provinsi VARCHAR,
                    curah_hujan_mm DOUBLE,
                    suhu_rata_c DOUBLE,
                    kelembaban_persen DOUBLE
                );
            """)

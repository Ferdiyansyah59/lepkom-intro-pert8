package configs

import (
	"database/sql"
	"fmt"
	"log"
	"os"
	"time"

	_ "github.com/go-sql-driver/mysql"
)

var DB *sql.DB
// mysql -u root -p
func ConnectDB() error {
	user := getEnv("DB_USER", "root")
	password := getEnv("DB_PASSWORD", "root")
	host := getEnv("DB_HOST", "localhost:8889")
	dbname := getEnv("DB_NAME", "event_management_npm")

	dsn := fmt.Sprintf("%s:%s@tcp(%s)/%s?parseTime=true", user, password, host, dbname)

	log.Printf("Connecting to database: %s@tcp(%s)/%s", user, host, dbname)

	var err error
	DB, err = sql.Open("mysql", dsn)
	if err != nil {
		DB = nil
		return fmt.Errorf("failed to open database connection: %w", err)
	}

	DB.SetMaxOpenConns(10)
	DB.SetMaxIdleConns(5)
	DB.SetConnMaxLifetime(time.Minute * 5)

	if err = DB.Ping(); err != nil {
		DB.Close()
		DB = nil
		return fmt.Errorf("failed to ping database %q: %w", dbname, err)
	}

	var eventCount int
	if err = DB.QueryRow("SELECT COUNT(*) FROM events").Scan(&eventCount); err != nil {
		log.Printf("Warning: table events belum tersedia. Jalankan: mysql -u %s -p < event.sql", user)
	}

	log.Println("Successfully connected to database")
	return nil
}

func getEnv(key, fallback string) string {
	value := os.Getenv(key)
	if value == "" {
		return fallback
	}
	return value
}

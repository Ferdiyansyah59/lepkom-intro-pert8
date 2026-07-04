# Event Ops Dashboard

Aplikasi CRUD event sederhana dengan backend Go, database MySQL, dan frontend LitElement di folder `event`.

## Setup Database

Jalankan migration dan sample data:

```bash
mysql -u root -p < event.sql
```

Default koneksi database:

- `DB_USER=root`
- `DB_PASSWORD=root`
- `DB_HOST=localhost:8889`
- `DB_NAME=event_management_npm`

Kalau setup MySQL berbeda, set environment variable sebelum menjalankan server.

## Menjalankan Aplikasi

```bash
go run main.go
```

Buka:

```text
http://localhost:8081
```

Port bisa diganti:

```bash
PORT=8082 go run main.go
```

Jika database belum aktif, server tetap berjalan dan frontend tetap terbuka. Endpoint `/api/events` akan mengembalikan HTTP 503 sampai database siap.

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    nama VARCHAR(120) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    no_hp VARCHAR(25),
    role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE kategori (
    id SERIAL PRIMARY KEY,
    nama_kategori VARCHAR(80) NOT NULL UNIQUE,
    deskripsi TEXT
);

CREATE TABLE event (
    id SERIAL PRIMARY KEY,
    kategori_id INTEGER NOT NULL REFERENCES kategori(id) ON DELETE RESTRICT,
    nama_event VARCHAR(150) NOT NULL,
    lokasi VARCHAR(150) NOT NULL,
    tanggal_mulai DATE NOT NULL,
    tanggal_selesai DATE NOT NULL,
    biaya_pendaftaran NUMERIC(12, 2) NOT NULL DEFAULT 0,
    kuota_tim INTEGER NOT NULL CHECK (kuota_tim > 0),
    status VARCHAR(20) NOT NULL DEFAULT 'dibuka' CHECK (status IN ('dibuka', 'ditutup', 'selesai')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (tanggal_selesai >= tanggal_mulai)
);

CREATE TABLE pendaftaran (
    id SERIAL PRIMARY KEY,
    event_id INTEGER NOT NULL REFERENCES event(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    nama_tim VARCHAR(120) NOT NULL,
    nama_kapten VARCHAR(120) NOT NULL,
    no_hp_kapten VARCHAR(25),
    asal_instansi VARCHAR(150),
    status_pendaftaran VARCHAR(20) NOT NULL DEFAULT 'menunggu' CHECK (status_pendaftaran IN ('menunggu', 'diterima', 'ditolak')),
    tanggal_daftar TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (event_id, nama_tim)
);

CREATE TABLE pembayaran (
    id SERIAL PRIMARY KEY,
    pendaftaran_id INTEGER NOT NULL UNIQUE REFERENCES pendaftaran(id) ON DELETE CASCADE,
    jumlah_bayar NUMERIC(12, 2) NOT NULL CHECK (jumlah_bayar >= 0),
    metode_bayar VARCHAR(50) NOT NULL,
    bukti_transfer TEXT,
    status_bayar VARCHAR(20) NOT NULL DEFAULT 'belum_bayar' CHECK (status_bayar IN ('belum_bayar', 'menunggu_verifikasi', 'lunas', 'ditolak')),
    tanggal_bayar TIMESTAMP
);

CREATE TABLE tiket (
    id SERIAL PRIMARY KEY,
    pendaftaran_id INTEGER NOT NULL UNIQUE REFERENCES pendaftaran(id) ON DELETE CASCADE,
    kode_tiket VARCHAR(60) UNIQUE NOT NULL,
    status_tiket VARCHAR(20) NOT NULL DEFAULT 'aktif' CHECK (status_tiket IN ('aktif', 'terpakai', 'batal')),
    tanggal_terbit TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
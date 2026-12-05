DROP SCHEMA public CASCADE;
CREATE SCHEMA public;

CREATE TABLE events (
    id SERIAL PRIMARY KEY,
    nama_turnamen VARCHAR(100) NOT NULL,
    tim_a VARCHAR(50) NOT NULL,
    tim_b VARCHAR(50) NOT NULL,
    tanggal DATE NOT NULL,
    lokasi VARCHAR(100) NOT NULL,
    harga_tiket INT NOT NULL,
    status VARCHAR(30) DEFAULT 'Akan Datang'
);

CREATE TABLE transactions (
    id SERIAL PRIMARY KEY,
    no_invoice VARCHAR(30) NOT NULL,
    event_id INT REFERENCES events(id) ON DELETE CASCADE,
    nama_pembeli VARCHAR(100) NOT NULL,
    jumlah_tiket INT NOT NULL,
    total_bayar INT NOT NULL,
    status_bayar VARCHAR(20) DEFAULT 'LUNAS',
    tanggal_transaksi TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
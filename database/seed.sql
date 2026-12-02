INSERT INTO users (nama, email, password_hash, no_hp, role) VALUES
('Admin Turnamen', 'admin@voli.local', 'admin_voli', '081200000001', 'admin'),
('Kapten Tim Lavani', 'lavani@voli.local', 'lavani_voli', '081200000002', 'user');

INSERT INTO kategori (nama_kategori, deskripsi) VALUES
('Putra Umum', 'Kategori tim bola voli putra tingkat kampus'),
('Putri Umum', 'Kategori tim bola voli putri tingkat kampus');

INSERT INTO event (kategori_id, nama_event, lokasi, tanggal_mulai, tanggal_selesai, biaya_pendaftaran, kuota_tim, status) VALUES
(1, 'Turnamen Voli Kampus Cup 2026 - Putra', 'Lapangan Voli UIN Salatiga', '2026-12-15', '2026-12-20', 250000, 16, 'dibuka'),
(2, 'Turnamen Voli Kampus Cup 2026 - Putri', 'GOR Kridanggo Salatiga', '2026-12-16', '2026-12-21', 250000, 16, 'dibuka');

INSERT INTO pendaftaran (event_id, user_id, nama_tim, nama_kapten, no_hp_kapten, asal_instansi, status_pendaftaran) VALUES
(1, 2, 'Lavani', 'Kapten Tim Lavani', '081200000002', 'UIN Salatiga', 'diterima');

INSERT INTO pembayaran (pendaftaran_id, jumlah_bayar, metode_bayar, bukti_transfer, status_bayar, tanggal_bayar) VALUES
(1, 250000, 'Transfer Bank', 'bukti_lavani.jpg', 'lunas', CURRENT_TIMESTAMP);

INSERT INTO tiket (pendaftaran_id, kode_tiket, status_tiket) VALUES
(1, 'TKT-VOLI-2026-0001', 'aktif');
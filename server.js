require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Koneksi ke PostgreSQL menggunakan variabel dari .env
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'db_turnamen_voli',
  password: process.env.DB_PASSWORD,
  port: Number(process.env.DB_PORT) || 5432,
});

// ==========================================
// 1. API KELOLA EVENT (CRUD)
// ==========================================
app.get('/api/events', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM events ORDER BY tanggal ASC, id ASC');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/events', async (req, res) => {
    const { nama_turnamen, tim_a, tim_b, tanggal, lokasi, harga_tiket, status } = req.body;
    try {
        const result = await pool.query(
            'INSERT INTO events (nama_turnamen, tim_a, tim_b, tanggal, lokasi, harga_tiket, status) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
            [nama_turnamen, tim_a, tim_b, tanggal, lokasi, harga_tiket, status]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/events/:id', async (req, res) => {
    const { id } = req.params;
    const { nama_turnamen, tim_a, tim_b, tanggal, lokasi, harga_tiket, status } = req.body;
    try {
        const result = await pool.query(
            'UPDATE events SET nama_turnamen=$1, tim_a=$2, tim_b=$3, tanggal=$4, lokasi=$5, harga_tiket=$6, status=$7 WHERE id=$8 RETURNING *',
            [nama_turnamen, tim_a, tim_b, tanggal, lokasi, harga_tiket, status, id]
        );
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/events/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM events WHERE id = $1', [req.params.id]);
        res.json({ message: 'Event berhasil dihapus' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ==========================================
// 2. API TRANSAKSI & INVOICE (JOIN + BEGIN/COMMIT/ROLLBACK)
// ==========================================
app.get('/api/transactions', async (req, res) => {
    try {
        const query = `
            SELECT t.*, e.nama_turnamen, e.tim_a, e.tim_b, e.tanggal, e.lokasi, e.harga_tiket
            FROM transactions t
            INNER JOIN events e ON t.event_id = e.id
            ORDER BY t.id DESC
        `;
        const result = await pool.query(query);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/transactions', async (req, res) => {
    const { event_id, nama_pembeli, jumlah_tiket } = req.body;
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Validasi event & ambil harga tiket asli dari database
        const eventRes = await client.query('SELECT harga_tiket FROM events WHERE id = $1', [event_id]);
        if (eventRes.rows.length === 0) {
            throw new Error('Event pertandingan tidak ditemukan');
        }

        const hargaTiket = Number(eventRes.rows[0].harga_tiket);
        const total_bayar = hargaTiket * Number(jumlah_tiket);

        // Buat nomor invoice otomatis: INV-2026-001, dst.
        const countRes = await client.query('SELECT COUNT(*) FROM transactions');
        const nextNum = String(Number(countRes.rows[0].count) + 1).padStart(3, '0');
        const no_invoice = `INV-2026-${nextNum}`;

        const insertRes = await client.query(
            'INSERT INTO transactions (no_invoice, event_id, nama_pembeli, jumlah_tiket, total_bayar) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [no_invoice, event_id, nama_pembeli, jumlah_tiket, total_bayar]
        );

        await client.query('COMMIT');
        res.status(201).json(insertRes.rows[0]);
    } catch (err) {
        await client.query('ROLLBACK');
        res.status(500).json({ error: 'Transaksi dibatalkan (ROLLBACK): ' + err.message });
    } finally {
        client.release();
    }
});

app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
});
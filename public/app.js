const API_URL = 'http://localhost:3000/api';
let eventsCache = [];

function formatRupiah(angka) {
    return 'Rp ' + Number(angka).toLocaleString('id-ID');
}

// ==========================================
// 1. NAVIGASI TAB
// ==========================================
function switchTab(tabName) {
    const eventSec = document.getElementById('eventSection');
    const transSec = document.getElementById('transaksiSection');
    const tabEventBtn = document.getElementById('tabEventBtn');
    const tabTransBtn = document.getElementById('tabTransBtn');

    if (tabName === 'event') {
        eventSec.classList.remove('hidden');
        transSec.classList.add('hidden');
        tabEventBtn.classList.add('active');
        tabTransBtn.classList.remove('active');
    } else {
        eventSec.classList.add('hidden');
        transSec.classList.remove('hidden');
        tabEventBtn.classList.remove('active');
        tabTransBtn.classList.add('active');
    }
}

// ==========================================
// 2. LOGIKA KELOLA EVENT (CRUD)
// ==========================================
const eventForm = document.getElementById('eventForm');
const eventTableBody = document.getElementById('eventTableBody');
const selectEvent = document.getElementById('selectEvent');

async function loadEvents() {
    const res = await fetch(`${API_URL}/events`);
    eventsCache = await res.json();

    eventTableBody.innerHTML = '';
    eventsCache.forEach(ev => {
        const tgl = new Date(ev.tanggal).toISOString().split('T')[0];
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${ev.nama_turnamen}</strong></td>
            <td>${ev.tim_a} vs ${ev.tim_b}</td>
            <td>${tgl}<br><span class="sub-lokasi">${ev.lokasi}</span></td>
            <td>${formatRupiah(ev.harga_tiket)}</td>
            <td>
                <div class="action-group">
                    <button class="btn btn-warning" onclick='editEvent(${JSON.stringify(ev)})'>Edit</button>
                    <button class="btn btn-danger" onclick="deleteEvent(${ev.id})">Hapus</button>
                </div>
            </td>
        `;
        eventTableBody.appendChild(row);
    });

    selectEvent.innerHTML = eventsCache.map(ev =>
        `<option value="${ev.id}" data-harga="${ev.harga_tiket}">${ev.nama_turnamen}: ${ev.tim_a} vs ${ev.tim_b} (${formatRupiah(ev.harga_tiket)})</option>`
    ).join('');

    hitungTotalHarga();
}

eventForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('eventId').value;
    const payload = {
        nama_turnamen: document.getElementById('nama_turnamen').value,
        tim_a: document.getElementById('tim_a').value,
        tim_b: document.getElementById('tim_b').value,
        tanggal: document.getElementById('tanggal').value,
        lokasi: document.getElementById('lokasi').value,
        harga_tiket: document.getElementById('harga_tiket').value,
        status: document.getElementById('status').value
    };

    if (id) {
        await fetch(`${API_URL}/events/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
    } else {
        await fetch(`${API_URL}/events`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
    }

    resetEventForm();
    loadEvents();
});

window.editEvent = (ev) => {
    document.getElementById('eventId').value = ev.id;
    document.getElementById('nama_turnamen').value = ev.nama_turnamen;
    document.getElementById('tim_a').value = ev.tim_a;
    document.getElementById('tim_b').value = ev.tim_b;
    document.getElementById('tanggal').value = new Date(ev.tanggal).toISOString().split('T')[0];
    document.getElementById('lokasi').value = ev.lokasi;
    document.getElementById('harga_tiket').value = ev.harga_tiket;
    document.getElementById('status').value = ev.status;

    document.getElementById('eventFormTitle').textContent = 'Edit Jadwal Pertandingan';
    document.getElementById('eventSubmitBtn').textContent = 'Update Event';
    document.getElementById('cancelEditBtn').classList.remove('hidden');
};

window.deleteEvent = async (id) => {
    if (confirm('Hapus jadwal pertandingan ini?')) {
        await fetch(`${API_URL}/events/${id}`, { method: 'DELETE' });
        loadEvents();
        loadTransactions();
    }
};

function resetEventForm() {
    eventForm.reset();
    document.getElementById('eventId').value = '';
    document.getElementById('eventFormTitle').textContent = 'Tambah Jadwal Pertandingan';
    document.getElementById('eventSubmitBtn').textContent = 'Simpan Event';
    document.getElementById('cancelEditBtn').classList.add('hidden');
}

document.getElementById('cancelEditBtn').addEventListener('click', resetEventForm);

// ==========================================
// 3. LOGIKA TRANSAKSI & CETAK INVOICE
// ==========================================
const jumlahTiketInput = document.getElementById('jumlah_tiket');
const displayTotal = document.getElementById('displayTotal');
const transactionForm = document.getElementById('transactionForm');
const transactionTableBody = document.getElementById('transactionTableBody');

function hitungTotalHarga() {
    const selectedOption = selectEvent.options[selectEvent.selectedIndex];
    if (!selectedOption) {
        displayTotal.textContent = 'Rp 0';
        return 0;
    }
    const harga = Number(selectedOption.getAttribute('data-harga')) || 0;
    const jumlah = Number(jumlahTiketInput.value) || 0;
    const total = harga * jumlah;
    displayTotal.textContent = formatRupiah(total);
    return total;
}

selectEvent.addEventListener('change', hitungTotalHarga);
jumlahTiketInput.addEventListener('input', hitungTotalHarga);

async function loadTransactions() {
    const res = await fetch(`${API_URL}/transactions`);
    const transactions = await res.json();
    transactionTableBody.innerHTML = '';

    transactions.forEach(tr => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${tr.no_invoice}</strong></td>
            <td>${tr.nama_pembeli}</td>
            <td>${tr.tim_a} vs ${tr.tim_b}</td>
            <td>${formatRupiah(tr.total_bayar)}</td>
            <td><span class="badge-lunas">${tr.status_bayar}</span></td>
            <td>
                <button class="btn btn-primary btn-sm" onclick='openInvoice(${JSON.stringify(tr)})'>Invoice</button>
            </td>
        `;
        transactionTableBody.appendChild(row);
    });
}

transactionForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const yakin = confirm(
        'Tiket yang sudah diinput tidak dapat dikembalikan. Lanjutkan simpan transaksi?'
    );
    if (!yakin) {
        return;
    }

    const payload = {
        event_id: selectEvent.value,
        nama_pembeli: document.getElementById('nama_pembeli').value,
        jumlah_tiket: jumlahTiketInput.value
    };

    const res = await fetch(`${API_URL}/transactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    if (res.ok) {
        document.getElementById('nama_pembeli').value = '';
        jumlahTiketInput.value = 1;
        hitungTotalHarga();
        loadTransactions();
    } else {
        const errData = await res.json();
        alert(errData.error);
    }
});

window.openInvoice = (tr) => {
    const tgl = new Date(tr.tanggal).toISOString().split('T')[0];
    document.getElementById('invNumber').textContent = tr.no_invoice;
    document.getElementById('invBuyer').textContent = tr.nama_pembeli;
    document.getElementById('invEvent').textContent = `${tr.nama_turnamen}: ${tr.tim_a} vs ${tr.tim_b}`;
    document.getElementById('invLocation').textContent = `${tr.lokasi} (${tgl})`;
    document.getElementById('invCalc').textContent = `${tr.jumlah_tiket}x Tiket @ ${formatRupiah(tr.harga_tiket)} = ${formatRupiah(tr.total_bayar)}`;
    document.getElementById('invTotal').textContent = formatRupiah(tr.total_bayar);

    document.getElementById('invoiceModal').classList.remove('hidden');
};

window.closeInvoice = () => {
    document.getElementById('invoiceModal').classList.add('hidden');
};

loadEvents();
loadTransactions();
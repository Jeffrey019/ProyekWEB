// Format Tanggal
function formatTanggal(dateStr) {
    const bulan = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const d = new Date(dateStr);
    return d.getDate() + ' ' + bulan[d.getMonth()] + ' ' + d.getFullYear();
}

// =========================
// DATA LAYER (localStorage)
// =========================

// Fungsi mengambil data array dari memori penyimpanan lokal browser
function getData() {
    const rawData = localStorage.getItem('findit_data');
    return rawData ? JSON.parse(rawData) : [];
}

// Fungsi menyimpan/menimpa array data terbaru ke memori browser
function saveData(data) {
    localStorage.setItem('findit_data', JSON.stringify(data));
}

// ==========================================
// FUNGSI FORM INPUT & EDIT DATA (lapor.html)
// ==========================================
function initFormLapor() {
    const formLapor = document.getElementById('formLaporan');
    const errorEl = document.getElementById('formError');
    if (!formLapor) return; // Satpam pengaman agar tidak error di halaman lain

    const urlParams = new URLSearchParams(window.location.search);
    const editId = urlParams.get('edit');
    let editMode = false;

    // Jika dalam mode edit data
    if (editId) {
        const listData = getData();
        const dataLama = listData.find(function (item) { return item.id == editId; });

        if (dataLama) {
            editMode = true

            // Setel nilai-nilai form input dengan data lama dari localStorage
            document.getElementById('tipe').value = dataLama.tipe;
            document.getElementById('nama').value = dataLama.nama || '';
            document.getElementById('nim').value = dataLama.nim || '';
            document.getElementById('telepon').value = dataLama.telepon || '';
            document.getElementById('kategori').value = dataLama.kategori;
            document.getElementById('tanggal').value = dataLama.tanggal || '';
            document.getElementById('barang').value = dataLama.barang || '';
            document.getElementById('lokasi').value = dataLama.lokasi;
            document.getElementById('ciri').value = dataLama.ciri || '';

            const judulForm = document.querySelector('.form-card h2');
            const btnSubmit = formLapor.querySelector('button[type="submit"]');

            if (judulForm) judulForm.textContent = "📝 Edit Laporan Barang";
            if (btnSubmit) btnSubmit.textContent = "✏️ Simpan Perubahan Laporan";
        }
    }

    // PROSES SUBMIT FORM
    formLapor.addEventListener('submit', function (e) {
        // Mencegah form langsung submit
        e.preventDefault();

        // Dapatkan referensi nilai input dan bersihkan spasi di ujungnya (.trim())
        const tipe = document.getElementById('tipe').value;
        const nama = document.getElementById('nama').value.trim();
        const nim = document.getElementById('nim').value.trim();
        const telepon = document.getElementById('telepon').value.trim();
        const kategori = document.getElementById('kategori').value;
        const tanggal = document.getElementById('tanggal').value;
        const barang = document.getElementById('barang').value.trim();
        const lokasi = document.getElementById('lokasi').value.trim();
        const ciri = document.getElementById('ciri').value.trim();

        errorEl.textContent = '';
        errorEl.style.display = 'none';

        // VALIDASI INPUT
        if (!tipe || !nama || !telepon || !kategori || !tanggal || !barang || !lokasi) {
            errorEl.textContent = '❌ Validasi Gagal: Semua field bertanda * wajib diisi!';
            errorEl.style.display = 'block';
            errorEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        if (nama.length < 3) {
            errorEl.textContent = '❌ Validasi Gagal: Nama pelapor minimal harus 3 karakter!';
            errorEl.style.display = 'block';
            errorEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        if (nim !== '') {
            if (nim.length !== 9 || isNaN(nim)) {
                errorEl.textContent = '❌ Validasi Gagal: NIM harus diisi dengan 9 digit angka!';
                errorEl.style.display = 'block';
                errorEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                return;
            }
        }

        if (telepon.length < 10 || telepon.length > 13 || isNaN(telepon)) {
            errorEl.textContent = '❌ Validasi Gagal: Nomor harus terdiri dari 10 hingga 13 digit angka!.';
            errorEl.style.display = 'block';
            errorEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        const listData = getData();

        // -- CRUD LOGIKA: TAMBAH (CREATE) --
        if (!editMode) {
            const item = {
                id: Date.now(),
                tipe: tipe,
                barang: barang,
                ciri: ciri,
                kategori: kategori,
                lokasi: lokasi,
                tanggal: tanggal,
                nama: nama,
                nim: nim,
                telepon: telepon
            };
            listData.push(item)
        }

        // -- CRUD LOGIKA: UBAH (UPDATE) --
        else {
            for (let i = 0; i < listData.length; i++) {
                if (listData[i].id == editId) {
                    listData[i].tipe = tipe;
                    listData[i].barang = barang;
                    listData[i].ciri = ciri;
                    listData[i].kategori = kategori;
                    listData[i].lokasi = lokasi;
                    listData[i].tanggal = tanggal;
                    listData[i].nama = nama;
                    listData[i].nim = nim;
                    listData[i].telepon = telepon;
                    break;
                }
            }
        }

        saveData(listData);
        formLapor.reset();
        errorEl.textContent = '';
        alert(editMode ? '✅ Data laporan berhasil diperbarui!' : '✅ 🎉 Sukses! Laporan barang berhasil disimpan!');
        window.location.href = 'daftar.html'; // Aktifkan pengalihan halaman agar langsung melihat tabel data
    });

    // Proses RESET
    formLapor.addEventListener('reset', function () {
        errorEl.textContent = '';
        errorEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        errorEl.style.display = 'none';
    });
}

// ===========================
// TABEL RIWAYAT (daftar.html)
// ===========================
function renderTableDaftar() {
    const tbody = document.getElementById('tableBody');
    const emptyState = document.getElementById('emptyState');
    const btnHapusSemua = document.getElementById('btnHapusSemua');
    const btnReport = document.querySelector('.btn-report');
    if (!tbody) return;

    const listData = getData();

    // MANIPULASI DOM (Menampilkan empty state jika memori kosong)
    if (listData.length === 0) {
        tbody.innerHTML = '';
        if (emptyState) emptyState.style.display = 'block';
        if (btnReport) btnReport.classList.add('hidden');
        if (btnHapusSemua) btnHapusSemua.style.display = 'none';

        // Tetap setel stats ke 0 jika data benar-benar kosong
        if (document.getElementById('s-total')) document.getElementById('s-total').textContent = 0;
        if (document.getElementById('s-hilang')) document.getElementById('s-hilang').textContent = 0;
        if (document.getElementById('s-temuan')) document.getElementById('s-temuan').textContent = 0;
        return;
    }

    if (emptyState) emptyState.style.display = 'none';
    if (btnReport) btnReport.classList.remove('hidden');
    if (btnHapusSemua) btnHapusSemua.style.display = 'block';


    tbody.innerHTML = '';

    let totalHilang = 0;
    let totalTemuan = 0;

    for (let i = 0; i < listData.length; i++) {
        const item = listData[i];

        if (item.tipe === 'Hilang') {
            totalHilang++;
        } else {
            totalTemuan++;
        }

        const tr = document.createElement('tr');
        let bgTipe = item.tipe === 'Hilang' ? '#fee2e2' : '#dcfce7';
        let warnaTipe = item.tipe === 'Hilang' ? '#991b1b' : '#166534';

        tr.innerHTML = `
            <td class="col-num">${i + 1}</td>
            <td>
                <span class="col-type" style="background-color: ${bgTipe}; color: ${warnaTipe}">
                    ${item.tipe}
                </span>
            </td>
            <td>
                <strong class="col-item">${item.barang}</strong>
                <p class="col-desc">Ciri: ${item.ciri || '-'}</p>
            </td>
            <td>
                <span class="col-category">${item.kategori}</span>
            </td>
            <td>📍 ${item.lokasi}</td>
            <td class="col-date">${formatTanggal(item.tanggal)}</td>
            
            <td>
                <strong class="col-name">${item.nama}</strong>
                <p class="col-nim">NIM: ${item.nim || '-'}</p>
            </td>
            
            <td class="col-phone">
                    ${item.telepon}
            </td>

            <td >
                <div class="btn-group-action">
                    <button class="btn-edit" data-id="${item.id}">✏️ Edit</button>
                    <button class="btn-hapus" data-id="${item.id}">🗑️ Hapus</button>
                </div>
            </td>

        `;
        tbody.appendChild(tr);
    }

    // Update angka statistik
    if (document.getElementById('s-total')) document.getElementById('s-total').textContent = listData.length;
    if (document.getElementById('s-hilang')) document.getElementById('s-hilang').textContent = totalHilang;
    if (document.getElementById('s-temuan')) document.getElementById('s-temuan').textContent = totalTemuan;

    // Event Listener Tombol Edit Per Baris
    const btnEdit = document.querySelectorAll('.btn-edit');
    btnEdit.forEach(function (tombol) {
        tombol.addEventListener('click', function () {
            const idTarget = this.getAttribute('data-id');
            window.location.href = `lapor.html?edit=${idTarget}`;
        });
    });
    
    // Event Listener Tombol Hapus Per Baris
    const btnHapus = document.querySelectorAll('.btn-hapus');
    btnHapus.forEach(function (tombol) {
        tombol.addEventListener('click', function () {
            const idTarget = Number(this.getAttribute('data-id'));
            if (confirm("Apakah Anda yakin ingin menghapus laporan barang ini?")) {
                let currentData = getData();
                currentData = currentData.filter(function (item) {
                    return item.id !== idTarget;
                });
                saveData(currentData);
                renderTableDaftar();
                updateFooterCounter();
            }
        });
    });
}


// =============================
// FITUR PENCARIAN (daftar.html)
// =============================
function initSearchFilter() {
    const inputSearch = document.getElementById('inputSearch');
    const tbody = document.getElementById('tableBody');
    const emptyState = document.getElementById('emptyState');

    if (!inputSearch || !tbody) return;

    // Hitung total data pertama kali saat halaman dimuat
    updateFooterCounter();

    // Event listener untuk mendeteksi setiap ketikan user di kolom pencarian
    inputSearch.addEventListener('input', function () {
        const kataKunci = this.value.toLowerCase();
        const barisTabel = tbody.getElementsByTagName('tr');
        let adaYangCocok = false;

        // Proses Filter Baris Tabel
        for (let i = 0; i < barisTabel.length; i++) {
            const baris = barisTabel[i];
            const teksBaris = baris.textContent.toLowerCase();

            if (teksBaris.includes(kataKunci)) {
                baris.style.display = '';
                adaYangCocok = true;
            } else {
                baris.style.display = 'none';
            }
        }

        // Perbarui angka di footer tabel sesuai hasil pencarian yang muncul
        updateFooterCounter();

        // Logika kontrol empty state asli
        if (emptyState) {
            if (kataKunci.length > 0 && !adaYangCocok) {
                emptyState.style.display = 'block';
            } else {
                if (barisTabel.length === 0) {
                    emptyState.style.display = 'block';
                } else {
                    emptyState.style.display = 'none';
                }
            }
        }
    });
}


// =========================================
// FITUR UPDATE FOOTER COUNTER (daftar.html)
// =========================================
function updateFooterCounter() {
    const tbody = document.getElementById('tableBody');
    if (!tbody) return;

    const barisTabel = tbody.getElementsByTagName('tr');
    const totalBaris = barisTabel.length;
    let totalLolosFilter = 0;

    for (let i = 0; i < totalBaris; i++) {
        if (barisTabel[i].style.display !== 'none') {
            totalLolosFilter++;
        }
    }

    if (document.getElementById('countFilter') && document.getElementById('countTotal')) {
        document.getElementById('countFilter').textContent = totalLolosFilter;
        document.getElementById('countTotal').textContent = totalBaris;
    }
}

// ====================================
// FITUR HAPUS SEMUA DATA (daftar.html)
// ====================================
function initDeleteAll() {
    const btnHapusSemua = document.getElementById('btnHapusSemua');
    if (!btnHapusSemua) return;

    btnHapusSemua.addEventListener('click', function () {
        if (confirm("🚨 Apakah Anda yakin ingin menghapus semua data?")) {

            saveData([]);
            renderTableDaftar();
            updateFooterCounter();
            alert("✅ Sukses! Semua data laporan telah dibersihkan.");
        }
    });
}


// ===================
// INIT (Inisialisasi)
// ===================
document.addEventListener('DOMContentLoaded', function () {
    if (document.getElementById('formLaporan')) {
        initFormLapor();
    }

    if (document.getElementById('tableBody')) {
        renderTableDaftar();
        initSearchFilter();
        initDeleteAll();
    }
});
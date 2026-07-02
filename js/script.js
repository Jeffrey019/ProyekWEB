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

// Database Resmi 26 Kategori PMKS / PPKS Kementerian Sosial RI Lengkap
const listKategoriPPKS = [
    "Anak Balita Terlantar", 
    "Anak Terlantar", 
    "Anak Berhadapan dengan Hukum", 
    "Anak Jalanan",
    "Anak dengan Kedisabilitasan (ADK)", 
    "Anak Korban Tindak Kekerasan", 
    "Anak yang Memerlukan Perlindungan Khusus",
    "Lanjut Usia Terlantar", 
    "Penyandang Disabilitas", 
    "Tuna Susila", 
    "Gelandangan", 
    "Pengemis",
    "Pemulung", 
    "Kelompok Minoritas", 
    "Bekas Warga Binaan Pemasyarakatan (BWBP)", 
    "Korban Penyalahgunaan NAPZA",
    "Orang Dengan HIV/AIDS (ODHA)", 
    "Korban Tindak Kekerasan", 
    "Korban Perdagangan Orang (KPTO)",
    "Korban Bencana Alam", 
    "Korban Bencana Sosial", 
    "Pekerja Migran Bermasalah Sosial (PMBS)",
    "Perempuan Rawan Sosial Ekonomi (PRSE)", 
    "Fakir Miskin", 
    "Keluarga Bermasalah Sosial Psikologis", 
    "Komunitas Adat Terpencil (KAT)"
];

// Database Virtual Berbasis LocalStorage Browser
let dbAkunDesa = JSON.parse(localStorage.getItem('db_akun_desa_lokal')) || [
    { id: "d1", namaDesa: "Desa Sukamaju", namaKades: "Bpk. Hermawan", username: "ops_sukamaju", namaPJ: "Ahmad Saefudin", fotoKades: "", fotoPJ: "", role: "desa", password: "desa123" },
    { id: "d2", namaDesa: "Desa Sukahening", namaKades: "Bpk. Mulyadi", username: "ops_sukahening", namaPJ: "Siti Rahma", fotoKades: "", fotoPJ: "", role: "desa", password: "desa123" }
];

let dbWargaPPKS = JSON.parse(localStorage.getItem('db_warga_ppks_lokal')) || [
    { id: "w1", nik: "3201010000000001", nama: "Supriatna", desa: "Desa Sukamaju", kategori: "Fakir Miskin", status: "Pending", nohp: "0812345678", alamat: "Kampung Sukamaju RT 01 RW 02", fotoRumah: "", fotoOrang: "", fotoKtp: "", catatan: "" },
    { id: "w2", nik: "3201020000000002", nama: "Aminah", desa: "Desa Sukahening", kategori: "Lanjut Usia Terlantar", status: "Disetujui", nohp: "0877123456", alamat: "Dusun Kidul RT 04", fotoRumah: "", fotoOrang: "", fotoKtp: "", catatan: "" }
];

let userAktifSesi = { username: "admin", role: "admin", namaDesa: "Admin Dinsos" };
let kodeCaptchaDesaAktif = "";
let instanceChartKategori = null;

window.addEventListener("DOMContentLoaded", () => {
    initSistemDropdown();
    generateCaptchaDesa();
    // Default awal: Aplikasi terkunci di balik layar login, data dirender setelah login sukses.
});

function switchPage(pageId) {
    document.querySelectorAll('.page-section').forEach(sec => sec.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    
    document.getElementById(`page-${pageId}`).classList.add('active');
    document.getElementById(`btn-nav-${pageId}`).classList.add('active');
}

function initSistemDropdown() {
    const sessionSelect = document.getElementById("current-user-session");
    const filterDesa = document.getElementById("filter-desa");
    const filterKat = document.getElementById("filter-kategori");
    const addDesa = document.getElementById("add-desa");
    const addKat = document.getElementById("add-kategori");

    if(sessionSelect) sessionSelect.innerHTML = `<option value="admin">🔒 Admin Dinas Sosial Pusat</option>`;
    filterDesa.innerHTML = `<option value="Semua">-- Semua Desa --</option>`;
    filterKat.innerHTML = `<option value="Semua">-- Semua Kategori --</option>`;
    addDesa.innerHTML = "";
    addKat.innerHTML = "";

    dbAkunDesa.forEach(d => {
        if(sessionSelect) sessionSelect.innerHTML += `<option value="${d.username}">🟢 Operator: ${d.namaDesa}</option>`;
        filterDesa.innerHTML += `<option value="${d.namaDesa}">${d.namaDesa}</option>`;
        addDesa.innerHTML += `<option value="${d.namaDesa}">${d.namaDesa}</option>`;
    });

    listKategoriPPKS.forEach(k => {
        filterKat.innerHTML += `<option value="${k}">${k}</option>`;
        addKat.innerHTML += `<option value="${k}">${k}</option>`;
    });
}

// LOGIKA UTAMA: MANAJEMEN HAK AKSES DAN PENYARINGAN PERSONAL DESA
function authSessionChange(val) {
    const gisBox = document.getElementById("gis-zone-box");
    const chartLayout = document.getElementById("chart-box-layout");
    const gridLayout = document.getElementById("dashboard-analytics-section");

    if (val === "admin") {
        userAktifSesi = { username: "admin", role: "admin", namaDesa: "Admin Dinsos" };
        document.getElementById("filter-desa-group").classList.remove("hidden");
        document.getElementById("btn-nav-akun").classList.remove("hidden");
        document.getElementById("dashboard-title").innerText = "Dashboard Pantauan Utama";
        document.getElementById("dashboard-subtitle").innerText = "Ringkasan data PPKS real-time kabupaten.";
        
        if(gisBox) gisBox.classList.remove("hidden");
        if(gridLayout) gridLayout.style.gridTemplateColumns = "1fr 1fr";
    } else {
        const desa = dbAkunDesa.find(d => d.username === val);
        userAktifSesi = { username: desa.username, role: "desa", namaDesa: desa.namaDesa };
        document.getElementById("filter-desa-group").classList.add("hidden");
        document.getElementById("btn-nav-akun").classList.add("hidden"); 
        document.getElementById("dashboard-title").innerText = `Dashboard ${userAktifSesi.namaDesa}`;
        document.getElementById("dashboard-subtitle").innerText = "Ringkasan data grafik pribadi wilayah desa.";
        
        if(gisBox) gisBox.classList.add("hidden");
        if(gridLayout) gridLayout.style.gridTemplateColumns = "1fr";
        
        if(document.getElementById("page-akun").classList.contains("active")) switchPage('dashboard');
    }
    document.getElementById("display-user-role").innerText = userAktifSesi.namaDesa;
    applyFilters();
}

function handleFilePreview(input, previewId) {
    const container = document.getElementById(previewId);
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) { container.innerHTML = `<img src="${e.target.result}" alt="Preview">`; };
        reader.readAsDataURL(input.files[0]);
    }
}

function generateCaptchaDesa() {
    const char = "ABCDEFGHJKLMNOPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz0123456789";
    let text = "";
    for (let i = 0; i < 6; i++) text += char.charAt(Math.floor(Math.random() * char.length));
    kodeCaptchaDesaAktif = text;
    const box = document.getElementById("captcha-display-box");
    if(box) box.innerText = text;
}

function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        if (!file) resolve("");
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
}

async function simpanAkunDesaBaru(event) {
    event.preventDefault();
    const captchaVal = document.getElementById("reg-captcha-input").value;
    if(captchaVal !== kodeCaptchaDesaAktif) {
        alert("❌ Kode Keamanan Captcha Validasi Salah!");
        generateCaptchaDesa();
        document.getElementById("reg-captcha-input").value = "";
        return;
    }
    const uname = document.getElementById("reg-username").value.trim().toLowerCase();
    if(uname === 'admin' || dbAkunDesa.some(a => a.username === uname)) {
        alert("❌ Username akses sudah terpakai wilayah lain!");
        return;
    }
    try {
        const objekAkunDesa = {
            id: "desa_" + Date.now(),
            namaDesa: document.getElementById("reg-desa-name").value,
            namaKades: document.getElementById("reg-kades-name").value,
            username: uname,
            password: document.getElementById("reg-password").value,
            namaPJ: document.getElementById("reg-operator").value,
            fotoKades: await fileToBase64(document.getElementById("reg-foto-kades").files[0]),
            fotoPJ: await fileToBase64(document.getElementById("reg-foto-pj").files[0]),
            role: "desa"
        };
        dbAkunDesa.push(objekAkunDesa);
        localStorage.setItem('db_akun_desa_lokal', JSON.stringify(dbAkunDesa));
        alert(`🎉 Sukses Menerbitkan Akun Otoritas ${objekAkunDesa.namaDesa}!`);
        document.getElementById("form-buat-akun").reset();
        initSistemDropdown();
        generateCaptchaDesa();
        applyFilters();
    } catch (e) { alert("❌ Gagal merender file foto."); }
}

function applyFilters() {
    const fDesa = userAktifSesi.role === "admin" ? document.getElementById("filter-desa").value : userAktifSesi.namaDesa;
    const fKategori = document.getElementById("filter-kategori").value;
    const fStatus = document.getElementById("filter-status").value;

    let filtered = dbWargaPPKS;

    if (fDesa !== "Semua") filtered = filtered.filter(w => w.desa === fDesa);
    if (fKategori !== "Semua") filtered = filtered.filter(w => w.kategori === fKategori);
    if (fStatus !== "Semua") filtered = filtered.filter(w => w.status === fStatus);

    document.getElementById("stat-total").innerText = filtered.length;
    document.getElementById("stat-pending").innerText = filtered.filter(w => w.status === 'Pending').length;
    document.getElementById("stat-approved").innerText = filtered.filter(w => w.status === 'Disetujui').length;
    document.getElementById("notif-count").innerText = dbWargaPPKS.filter(w => w.status === 'Pending').length;

    const tBody = document.getElementById("table-body");
    tBody.innerHTML = "";

    filtered.forEach(w => {
        let labelStatus = `<span style="background:#f59e0b; color:white; padding:3px 8px; border-radius:4px; font-size:12px;">Pending</span>`;
        if(w.status === 'Disetujui') labelStatus = `<span style="background:#10b981; color:white; padding:3px 8px; border-radius:4px; font-size:12px;">Disetujui</span>`;
        if(w.status === 'Ditolak') labelStatus = `<span style="background:#ef4444; color:white; padding:3px 8px; border-radius:4px; font-size:12px;">Ditolak</span>`;

        let tombolAksi = "";
        if (userAktifSesi.role === "admin") {
            tombolAksi = `
                <button class="btn-add-main" style="padding:4px 8px; font-size:12px;" onclick="openVerifModal('${w.id}')">🔎 Periksa Berkas</button>
                <button class="btn-danger" style="padding:4px 8px; font-size:12px; margin-left:4px;" onclick="hapusDataPPKS('${w.id}')">🗑️ Hapus</button>
            `;
        } else {
            tombolAksi = `<button class="btn-add-main" style="padding:4px 8px; font-size:12px; background:#475569;" onclick="openVerifModal('${w.id}')">👁️ Lihat Detail</button>`;
        }

        tBody.innerHTML += `
            <tr>
                <td><code>${w.nik}</code></td>
                <td><strong>${w.nama}</strong></td>
                <td>${w.desa}</td>
                <td><span style="color:#2563eb; font-weight:600;">${w.kategori}</span></td>
                <td>${labelStatus}</td>
                <td>${tombolAksi}</td>
            </tr>
        `;
    });
    if(filtered.length === 0) tBody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#94a3b8; font-style:italic;">Tidak ada data PMKS/PPKS milik wilayah Anda.</td></tr>`;

    const accBody = document.getElementById("table-account-body");
    if (accBody) {
        accBody.innerHTML = "";
        dbAkunDesa.forEach(a => {
            accBody.innerHTML += `
                <tr>
                    <td><strong>${a.namaDesa}</strong></td>
                    <td>
                        <div class="table-profile-cell">
                            <img src="${a.fotoKades || 'https://via.placeholder.com/60'}" class="table-img-profile" alt="Kades">
                            <span>${a.namaKades}</span>
                        </div>
                    </td>
                    <td>
                        <div class="table-profile-cell">
                            <img src="${a.fotoPJ || 'https://via.placeholder.com/60'}" class="table-img-profile" alt="PJ">
                            <div>
                                <small style="color:#2563eb; font-weight:bold;">@${a.username}</small><br>
                                <span style="font-size:12px; color:#64748b;">PJ: ${a.namaPJ}</span>
                            </div>
                        </div>
                    </td>
                    <td>
                        <button onclick="hapusAkunDesa('${a.id}')" style="background:#ef4444; color:white; border:none; padding:4px 8px; border-radius:4px; cursor:pointer; font-size:11px;">Hapus</button>
                    </td>
                </tr>
            `;
        });
    }

    renderChartKategoriPPKS(filtered);
}

function hapusDataPPKS(idWarga) {
    if(confirm("Apakah Anda yakin ingin menghapus data warga PPKS ini dari sistem pusat?")) {
        dbWargaPPKS = dbWargaPPKS.filter(w => w.id !== idWarga);
        localStorage.setItem('db_warga_ppks_local', JSON.stringify(dbWargaPPKS));
        alert("🗑️ Data warga berhasil dihapus.");
        applyFilters();
    }
}

function renderChartKategoriPPKS(dataArray) {
    let counts = {};
    listKategoriPPKS.forEach(k => counts[k] = 0);
    dataArray.forEach(d => { if(counts[d.kategori] !== undefined) counts[d.kategori]++; });

    let labels = [];
    let values = [];
    for(let k in counts) { if(counts[k] > 0) { labels.push(k); values.push(counts[k]); } }
    if(labels.length === 0) { labels = ["Belum Ada Data"]; values = [1]; }

    if(instanceChartKategori) instanceChartKategori.destroy();

    const ctx = document.getElementById("chartKategori").getContext("2d");
    instanceChartKategori = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{ data: values, backgroundColor: ['#3b82f6','#10b981','#f59e0b','#ef4444','#8b5cf6','#ec4899','#14b8a6','#6366f1','#fa5252','#be4bdb'] }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } } } }
    });
}

async function simpanDataBaru(event) {
    event.preventDefault();
    const wargaBaru = {
        id: "warga_" + Date.now(),
        nik: document.getElementById("add-nik").value,
        nama: document.getElementById("add-nama").value,
        desa: document.getElementById("add-desa").value,
        nohp: document.getElementById("add-nohp").value,
        kategori: document.getElementById("add-kategori").value,
        alamat: document.getElementById("add-alamat").value,
        fotoRumah: await fileToBase64(document.getElementById("add-foto-rumah").files[0]),
        fotoOrang: await fileToBase64(document.getElementById("add-foto-orang").files[0]),
        fotoKtp: await fileToBase64(document.getElementById("add-foto-ktp").files[0]),
        status: "Pending",
        catatan: ""
    };
    dbWargaPPKS.push(wargaBaru);
    localStorage.setItem('db_warga_ppks_local', JSON.stringify(dbWargaPPKS));
    alert("✨ Berhasil mendaftarkan warga! Berkas masuk antrean verifikasi.");
    document.getElementById("form-tambah-ppks").reset();
    closeAddModal();
    applyFilters();
}

function openAddModal() {
    document.getElementById("add-data-modal").classList.add("active");
    const addDesaSelect = document.getElementById("add-desa");
    if(userAktifSesi.role !== 'admin'){
        addDesaSelect.value = userAktifSesi.namaDesa;
        addDesaSelect.disabled = true;
    } else {
        addDesaSelect.disabled = false;
    }
}
function closeAddModal() { document.getElementById("add-data-modal").classList.remove("active"); }
function closeModal() { document.getElementById("verification-modal").classList.remove("active"); }

function openVerifModal(id) {
    const target = dbWargaPPKS.find(w => w.id === id);
    if(!target) return;

    document.getElementById("modal-id").value = target.id;
    document.getElementById("modal-nama").innerText = target.nama;
    document.getElementById("modal-nik").innerText = target.nik;
    document.getElementById("modal-desa").innerText = target.desa;
    document.getElementById("modal-nohp").innerText = target.nohp;
    document.getElementById("modal-kategori").innerText = target.kategori;
    document.getElementById("modal-alamat").innerText = target.alamat;
    document.getElementById("modal-catatan").value = target.catatan || "";

    document.getElementById("detail-foto-rumah").src = target.fotoRumah || "https://via.placeholder.com/150";
    document.getElementById("detail-foto-orang").src = target.fotoOrang || "https://via.placeholder.com/150";
    document.getElementById("detail-foto-ktp").src = target.fotoKtp || "https://via.placeholder.com/150";

    const footer = document.getElementById("modal-action-footer");
    const catatanAdminArea = document.getElementById("container-catatan-admin");
    footer.innerHTML = "";

    if (userAktifSesi.role === "admin") {
        document.getElementById("modal-evaluasi-title").innerText = "Detail & Log Evaluasi Berkas PPKS (Dinsos)";
        catatanAdminArea.classList.remove("hidden");
        if(target.status === "Pending") {
            footer.innerHTML = `
                <button class="btn-reset" style="background:#ef4444;" onclick="prosesStatusVerif('${target.id}', 'Ditolak')">❌ Tolak Ajuan</button>
                <button class="btn-success" onclick="prosesStatusVerif('${target.id}', 'Disetujui')">✅ Setujui & Masuk DTKS</button>
            `;
        } else {
            footer.innerHTML = `<p style="color:#64748b; font-style:italic; font-size:13px;">Status berkas: <b>${target.status}</b></p>`;
        }
    } else {
        document.getElementById("modal-evaluasi-title").innerText = "Pratinjau Arsip Berkas Ajuan Desa";
        catatanAdminArea.classList.add("hidden"); 
        footer.innerHTML = `
            <div style="text-align:left; width:100%;">
                <p style="font-size:13px; color:#1e293b;">📌 Status Validasi Pusat: <b>${target.status}</b></p>
                ${target.catatan ? `<p style="font-size:12px; color:#ef4444; margin-top:2px;">⚠️ Alasan/Catatan: ${target.catatan}</p>` : ''}
            </div>
            <button class="btn-reset" onclick="closeModal()">Tutup</button>
        `;
    }

    document.getElementById("verification-modal").classList.add("active");
}

function prosesStatusVerif(id, statusBaru) {
    const catatan = document.getElementById("modal-catatan").value;
    if (statusBaru === "Ditolak" && !catatan.trim()) {
        alert("⚠️ Wajib mengisi catatan evaluasi jika menolak berkas desa!");
        return;
    }
    dbWargaPPKS = dbWargaPPKS.map(w => {
        if(w.id === id) { w.status = statusBaru; w.catatan = catatan; }
        return w;
    });
    localStorage.setItem('db_warga_ppks_local', JSON.stringify(dbWargaPPKS));
    alert(`Sukses merubah status berkas menjadi: ${statusBaru}`);
    closeModal();
    applyFilters();
}

function resetFilters() {
    document.getElementById("filter-kategori").value = "Semua";
    document.getElementById("filter-status").value = "Semua";
    if(document.getElementById("filter-desa")) document.getElementById("filter-desa").value = "Semua";
    applyFilters();
}

function eksporDataCSV() {
    let csvContent = "data:text/csv;charset=utf-8,NIK,Nama,Desa,Kategori,Status\n";
    dbWargaPPKS.forEach(w => { csvContent += `${w.nik},${w.nama},${w.desa},${w.kategori},${w.status}\n`; });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Master_Data_PPKS_Dinsos.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function hapusAkunDesa(id) {
    if(confirm("Hapus akun desa ini secara permanen dari pangkalan data?")) {
        dbAkunDesa = dbAkunDesa.filter(a => a.id !== id);
        localStorage.setItem('db_akun_desa_lokal', JSON.stringify(dbAkunDesa));
        initSistemDropdown();
        applyFilters();
    }
}

// ================= LOGIKA AUTENTIKASI LOGIN (BARU & TERINTEGRASI) =================
function pilihTipeLogin(role) {
    document.getElementById('login-role-type').value = role;
    const tabDinsos = document.getElementById('tab-dinsos');
    const tabDesa = document.getElementById('tab-desa');
    const lblUsername = document.getElementById('lbl-username');
    
    document.getElementById('login-username').value = "";
    document.getElementById('login-password').value = "";

    if (role === 'admin') {
        tabDinsos.classList.add('active');
        tabDesa.classList.remove('active');
        lblUsername.innerText = "Username Admin Pusat (Dinsos):";
        document.getElementById('login-username').placeholder = "Contoh: admin";
    } else {
        tabDesa.classList.add('active');
        tabDinsos.classList.remove('active');
        lblUsername.innerText = "Username Akses Operator Desa:";
        document.getElementById('login-username').placeholder = "Contoh: ops_sukamaju";
    }
}

function prosesLoginAplikasi(event) {
    event.preventDefault();
    
    const roleTerpilih = document.getElementById('login-role-type').value;
    const usernameInput = document.getElementById('login-username').value.trim().toLowerCase();
    const passwordInput = document.getElementById('login-password').value;

    if (roleTerpilih === 'admin') {
        if (usernameInput === 'admin' && passwordInput === 'admin123') {
            alert("🔑 Login Berhasil! Selamat datang Super Admin Dinas Sosial.");
            authSessionChange('admin'); 
            document.getElementById('auth-login-screen').classList.add('hidden');
            switchPage('dashboard'); // Pindah langsung ke page dashboard
        } else {
            alert("❌ Gagal Masuk! Username atau Password Admin Dinsos salah.");
        }
    } else {
        const temukanAkunDesa = dbAkunDesa.find(akun => akun.username === usernameInput);
        
        if (temukanAkunDesa) {
            const passwordValid = temukanAkunDesa.password ? temukanAkunDesa.password : "desa123";
            
            if (passwordInput === passwordValid) {
                alert(`🔑 Login Berhasil! Selamat datang Operator ${temukanAkunDesa.namaDesa}.`);
                authSessionChange(temukanAkunDesa.username);
                document.getElementById('auth-login-screen').classList.add('hidden');
                switchPage('dashboard'); // Pindah langsung ke page dashboard pribadi desa
            } else {
                alert("❌ Gagal Masuk! Kata sandi akun desa salah.");
            }
        } else {
            alert("❌ Username Operator Desa tidak ditemukan di sistem kependudukan!");
        }
    }
}

function prosesLogOutAplikasi() {
    if(confirm("Apakah Anda ingin keluar dari sistem?")) {
        document.getElementById('auth-login-screen').classList.remove('hidden');
        document.getElementById('login-username').value = "";
        document.getElementById('login-password').value = "";
        switchPage('dashboard');
    }
}
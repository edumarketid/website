// Toggle Menu Mobile
const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");

if (menuToggle && navMenu) {
  menuToggle.addEventListener("click", () => navMenu.classList.toggle("open"));
  navMenu.querySelectorAll("a, button").forEach((el) => {
    el.addEventListener("click", () => navMenu.classList.remove("open"));
  });
}

// Filter Kategori Produk
const filterButtons = document.querySelectorAll(".filter-btn");
const productCards = document.querySelectorAll(".product-card");

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const filter = btn.getAttribute("data-filter");
    productCards.forEach((card) => {
      const cat = card.getAttribute("data-category");
      if (filter === "all" || cat === filter) {
        card.classList.remove("hidden-filter");
      } else {
        card.classList.add("hidden-filter");
      }
    });
  });
});

// Ringkasan Pilihan Produk & Estimasi RAB
const selectedItemsList = document.getElementById("selectedItemsList");
const totalEstimateEl = document.getElementById("totalEstimate");
const navCartCountEl = document.getElementById("navCartCount");

function formatRupiah(num) {
  return "Rp " + Number(num || 0).toLocaleString("id-ID");
}

function getSelectedProducts() {
  const items = [];
  productCards.forEach((card) => {
    const checkbox = card.querySelector(".product-checkbox");
    if (checkbox && checkbox.checked) {
      items.push({
        id: card.getAttribute("data-id"),
        name: card.getAttribute("data-name"),
        price: Number(card.getAttribute("data-price") || 0),
        unit: card.getAttribute("data-unit") || ""
      });
    }
  });
  return items;
}

function refreshCartSummary() {
  const selected = getSelectedProducts();
  let total = 0;

  if (navCartCountEl) {
    navCartCountEl.textContent = String(selected.length);
  }

  if (!selectedItemsList || !totalEstimateEl) return;

  if (selected.length === 0) {
    selectedItemsList.innerHTML =
      '<li class="empty-state">Belum ada produk yang dipilih. Silakan centang minimal satu produk di katalog atas.</li>';
    totalEstimateEl.textContent = formatRupiah(0);
    return;
  }

  selectedItemsList.innerHTML = selected
    .map((item) => {
      total += item.price;
      return `
        <li class="selected-item">
          <span><strong>${item.name}</strong> <small>(${item.unit.trim()})</small></span>
          <strong>${formatRupiah(item.price)}</strong>
        </li>
      `;
    })
    .join("");

  totalEstimateEl.textContent = formatRupiah(total);
}

productCards.forEach((card) => {
  const checkbox = card.querySelector(".product-checkbox");
  if (!checkbox) return;

  checkbox.addEventListener("change", () => {
    card.classList.toggle("selected", checkbox.checked);
    refreshCartSummary();
  });
});

// Kirim Pesanan ke WhatsApp
const orderForm = document.getElementById("orderForm");

if (orderForm) {
  orderForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const selected = getSelectedProducts();
    const customNote = document.getElementById("customProductNote")?.value.trim() || "";
    const schoolName = document.getElementById("orderSchoolName").value.trim();
    const jenjang = document.getElementById("orderJenjang").value;
    const picName = document.getElementById("orderPic").value.trim();
    const waPic = document.getElementById("orderWa").value.trim();

    if (selected.length === 0 && !customNote) {
      alert("Silakan pilih minimal satu produk di katalog atau tuliskan kebutuhan modul tambahan.");
      return;
    }

    const total = selected.reduce((sum, item) => sum + item.price, 0);
    const produkLines = selected.map(
      (item, idx) => `  ${idx + 1}. ${item.name} — ${formatRupiah(item.price)}${item.unit}`
    );

    const pesan = [
      "Halo Pak Ajiardin, saya ingin memesan produk dari *EduMarket.id*:",
      `- Sekolah: ${schoolName}`,
      `- Jenjang: ${jenjang}`,
      `- Pemesan: ${picName} (${waPic})`,
      "- Produk Dipilih:",
      produkLines.length ? produkLines.join("\n") : "  (Belum memilih dari daftar)",
      customNote ? `- Kebutuhan Tambahan/Lainnya: ${customNote}` : null,
      `- Estimasi Total Awal: ${formatRupiah(total)}`
    ]
      .filter(Boolean)
      .join("\n");

    const waUrl = `https://wa.me/6285298875399?text=${encodeURIComponent(pesan)}`;
    window.open(waUrl, "_blank", "noopener");
  });
}

// Koneksi Supabase Portal Sekolah (Berbasis NPSN) di Halaman EduMarket.id
const PORTAL_SB_URL = "https://dxajtfkjewarkcohnizt.supabase.co";
const PORTAL_SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4YWp0ZmtqZXdhcmtjb2huaXp0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY3MjM3MjYsImV4cCI6MjExMjI5OTcyNn0.2oRM49BZNiBCwbrdikXKusqzpr4grQOqR0RGB9B1uUM";
const portalSupabase = window.supabase ? window.supabase.createClient(PORTAL_SB_URL, PORTAL_SB_KEY) : null;

const portalModal = document.getElementById("portalSekolahModal");
const openPortalBtn = document.getElementById("openPortalBtn");
const heroPortalBtn = document.getElementById("heroPortalBtn");
const orderPortalBtn = document.getElementById("orderPortalBtn");
const closePortalBtn = document.getElementById("closePortalBtn");
const portalTabs = document.querySelectorAll(".portal-tab");
const portalLoginForm = document.getElementById("portalLoginForm");
const portalRegisterForm = document.getElementById("portalRegisterForm");
const portalStatusMsg = document.getElementById("portalStatusMsg");
const portalActiveSchoolBox = document.getElementById("portalActiveSchoolBox");

function computeAutoAcademicPeriod(dateObj = new Date()) {
  const dt = dateObj instanceof Date && !isNaN(dateObj.getTime()) ? dateObj : new Date();
  const year = dt.getFullYear();
  const monthIndex = dt.getMonth(); // 0 = Jan, ..., 6 = Jul, ..., 11 = Des

  if (monthIndex >= 6) {
    return {
      academicYear: `${year}/${year + 1}`,
      semester: "Ganjil"
    };
  }
  return {
    academicYear: `${year - 1}/${year}`,
    semester: "Genap"
  };
}

function ensureRegisterPrincipalFields() {
  if (!portalRegisterForm) return;

  let namaKepsekInput = document.getElementById("regNamaKepsek");
  let nipKepsekInput = document.getElementById("regNipKepsek");
  const alamatInput = document.getElementById("regAlamat");
  const submitBtn = portalRegisterForm.querySelector('button[type="submit"]');

  if (!namaKepsekInput) {
    const wrapperNama = document.createElement("div");
    wrapperNama.className = "form-group";
    wrapperNama.style.marginTop = "10px";
    wrapperNama.innerHTML = `
      <label for="regNamaKepsek" style="display:block;font-weight:700;margin-bottom:4px;">Nama Kepala Sekolah</label>
      <input type="text" id="regNamaKepsek" placeholder="Contoh: Abdul Kaharuddin, S.Pd., M.Pd." required style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:8px;">
    `;

    if (alamatInput && alamatInput.parentElement) {
      alamatInput.parentElement.insertAdjacentElement("afterend", wrapperNama);
    } else if (submitBtn) {
      submitBtn.insertAdjacentElement("beforebegin", wrapperNama);
    } else {
      portalRegisterForm.appendChild(wrapperNama);
    }
    namaKepsekInput = document.getElementById("regNamaKepsek");
  }

  if (!nipKepsekInput) {
    const wrapperNip = document.createElement("div");
    wrapperNip.className = "form-group";
    wrapperNip.style.marginTop = "10px";
    wrapperNip.innerHTML = `
      <label for="regNipKepsek" style="display:block;font-weight:700;margin-bottom:4px;">NIP Kepala Sekolah</label>
      <input type="text" id="regNipKepsek" placeholder="Masukkan NIP (kosongkan atau isi - jika belum ada)" style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:8px;">
    `;

    const anchorAfterNama = namaKepsekInput?.parentElement;
    if (anchorAfterNama) {
      anchorAfterNama.insertAdjacentElement("afterend", wrapperNip);
    } else if (submitBtn) {
      submitBtn.insertAdjacentElement("beforebegin", wrapperNip);
    } else {
      portalRegisterForm.appendChild(wrapperNip);
    }
  }
}

async function fetchPrincipalFromPengaturan(npsn, sekolahId) {
  if (!portalSupabase || (!npsn && !sekolahId)) return { namaKepsek: "", nipKepsek: "" };
  try {
    let query = portalSupabase.from("pengaturan").select("kunci, nilai");
    query = npsn ? query.eq("npsn", npsn) : query.eq("sekolah_id", sekolahId);
    const { data, error } = await query;
    if (error || !Array.isArray(data)) return { namaKepsek: "", nipKepsek: "" };

    let namaKepsek = "";
    let nipKepsek = "";
    data.forEach((row) => {
      const k = String(row.kunci || "").trim();
      const v = String(row.nilai || "").trim();
      if (k === "PRINCIPAL_NAME" && v) namaKepsek = v;
      if (k === "PRINCIPAL_NIP" && v) nipKepsek = v;
    });
    return { namaKepsek, nipKepsek };
  } catch (e) {
    return { namaKepsek: "", nipKepsek: "" };
  }
}

async function syncSchoolIdentityToPengaturan({ npsn, sekolahId, namaSekolah, namaKepsek, nipKepsek }) {
  if (!portalSupabase || !npsn) return;
  const autoPeriod = computeAutoAcademicPeriod(new Date());

  const rows = [
    { npsn, sekolah_id: sekolahId || null, kunci: "SCHOOL_NAME", nilai: namaSekolah || "" },
    { npsn, sekolah_id: sekolahId || null, kunci: "ACADEMIC_YEAR", nilai: autoPeriod.academicYear },
    { npsn, sekolah_id: sekolahId || null, kunci: "SEMESTER", nilai: autoPeriod.semester },
    { npsn, sekolah_id: sekolahId || null, kunci: "PRINCIPAL_NAME", nilai: namaKepsek || "" },
    { npsn, sekolah_id: sekolahId || null, kunci: "PRINCIPAL_NIP", nilai: nipKepsek || "" }
  ];

  await portalSupabase.from("pengaturan").upsert(rows, { onConflict: "npsn,kunci" });
}

function setPortalStatus(msg, isError = false) {
  if (!portalStatusMsg) return;
  portalStatusMsg.classList.remove("hidden");
  portalStatusMsg.textContent = msg;
  portalStatusMsg.style.background = isError ? "#fef2f2" : "#eff6ff";
  portalStatusMsg.style.color = isError ? "#991b1b" : "#1e3a8a";
}

function renderActiveSchoolCard(school) {
  if (!portalActiveSchoolBox || !school) return;
  portalActiveSchoolBox.classList.remove("hidden");

  const autoPeriod = computeAutoAcademicPeriod(new Date());
  const namaKepsek = String(school.nama_kepsek || localStorage.getItem("EDUMARKET_PRINCIPAL_NAME") || "").trim();
  const nipKepsek = String(school.nip_kepsek || localStorage.getItem("EDUMARKET_PRINCIPAL_NIP") || "").trim();

  const titleEl = document.getElementById("activeSchoolTitle");
  const metaEl = document.getElementById("activeSchoolMeta");
  if (titleEl) titleEl.textContent = `${school.nama_sekolah} (${school.npsn})`;
  if (metaEl) {
    const kepsekInfo = namaKepsek ? ` • Kepsek: ${namaKepsek}${nipKepsek ? ` (NIP. ${nipKepsek})` : ""}` : "";
    metaEl.textContent = `Jenjang: ${school.jenjang || "-"} • T.A. ${autoPeriod.academicYear} (${autoPeriod.semester})${kepsekInfo}`;
  }

  const queryParams = new URLSearchParams({
    npsn: school.npsn || "",
    sekolah_id: school.id || "",
    nama_sekolah: school.nama_sekolah || "",
    tahun_ajaran: autoPeriod.academicYear,
    semester: autoPeriod.semester
  });
  if (namaKepsek) queryParams.set("nama_kepsek", namaKepsek);
  if (nipKepsek) queryParams.set("nip_kepsek", nipKepsek);
  const query = queryParams.toString();

  const absensiLink = document.getElementById("launchAbsensiLink");
  const cbtLink = document.getElementById("launchCbtLink");
  const nilaiLink = document.getElementById("launchNilaiLink");
  const ppdbLink = document.getElementById("launchPpdbLink");

  if (absensiLink) absensiLink.href = `https://absensi.edumarket.id/?${query}`;
  if (cbtLink) cbtLink.href = `https://cbt.edumarket.id/?${query}`;
  if (nilaiLink) nilaiLink.href = `https://nilai.edumarket.id/?${query}`;
  if (ppdbLink) ppdbLink.href = `https://ppdb.edumarket.id/?${query}`;
}

function openPortalModal(defaultTab = "login") {
  if (!portalModal) return;
  ensureRegisterPrincipalFields();
  portalModal.classList.remove("hidden");
  portalTabs.forEach((t) => t.classList.toggle("active", t.getAttribute("data-tab") === defaultTab));
  if (defaultTab === "login") {
    portalLoginForm?.classList.remove("hidden");
    portalRegisterForm?.classList.add("hidden");
  } else {
    portalLoginForm?.classList.add("hidden");
    portalRegisterForm?.classList.remove("hidden");
  }

  const cachedNpsn = localStorage.getItem("EDUMARKET_NPSN");
  const cachedNama = localStorage.getItem("EDUMARKET_SCHOOL_NAME");
  const cachedJenjang = localStorage.getItem("EDUMARKET_JENJANG");
  const cachedId = localStorage.getItem("EDUMARKET_SCHOOL_ID");
  const cachedKepsek = localStorage.getItem("EDUMARKET_PRINCIPAL_NAME") || "";
  const cachedNip = localStorage.getItem("EDUMARKET_PRINCIPAL_NIP") || "";

  if (cachedNpsn && cachedNama) {
    renderActiveSchoolCard({
      id: cachedId,
      npsn: cachedNpsn,
      nama_sekolah: cachedNama,
      jenjang: cachedJenjang,
      nama_kepsek: cachedKepsek,
      nip_kepsek: cachedNip
    });
  }
}

[openPortalBtn, heroPortalBtn, orderPortalBtn].forEach((btn) => {
  if (btn) btn.addEventListener("click", () => openPortalModal("login"));
});

if (closePortalBtn && portalModal) {
  closePortalBtn.addEventListener("click", () => portalModal.classList.add("hidden"));
  portalModal.addEventListener("click", (e) => {
    if (e.target === portalModal) portalModal.classList.add("hidden");
  });
}

portalTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const mode = tab.getAttribute("data-tab");
    openPortalModal(mode);
  });
});

if (portalLoginForm) {
  portalLoginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const npsn = document.getElementById("loginNpsn").value.trim();
    if (!npsn) return;
    if (!portalSupabase) {
      setPortalStatus("Klien Supabase belum siap.", true);
      return;
    }

    setPortalStatus("Mencari data sekolah berdasarkan NPSN...");
    const { data, error } = await portalSupabase
      .from("sekolah")
      .select("*")
      .eq("npsn", npsn)
      .maybeSingle();

    if (error) {
      setPortalStatus("Gagal memuat data: " + error.message, true);
      return;
    }
    if (!data) {
      setPortalStatus("NPSN belum terdaftar. Silakan pindah ke tab Daftar Sekolah Baru.", true);
      return;
    }

    const fromCfg = await fetchPrincipalFromPengaturan(data.npsn, data.id);
    const namaKepsek = String(data.nama_kepsek || data.kepala_sekolah || fromCfg.namaKepsek || "").trim();
    const nipKepsek = String(data.nip_kepsek || data.nip || fromCfg.nipKepsek || "").trim();

    localStorage.setItem("EDUMARKET_NPSN", data.npsn);
    localStorage.setItem("EDUMARKET_SCHOOL_ID", data.id || "");
    localStorage.setItem("EDUMARKET_SCHOOL_NAME", data.nama_sekolah || "");
    localStorage.setItem("EDUMARKET_JENJANG", data.jenjang || "");
    localStorage.setItem("EDUMARKET_PRINCIPAL_NAME", namaKepsek);
    localStorage.setItem("EDUMARKET_PRINCIPAL_NIP", nipKepsek);

    const enrichedSchool = { ...data, nama_kepsek: namaKepsek, nip_kepsek: nipKepsek };
    setPortalStatus("Akun sekolah ditemukan. Silakan buka modul yang tersedia di bawah.");
    renderActiveSchoolCard(enrichedSchool);
  });
}

if (portalRegisterForm) {
  ensureRegisterPrincipalFields();
  portalRegisterForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    ensureRegisterPrincipalFields();

    const npsn = document.getElementById("regNpsn").value.trim();
    const namaSekolah = document.getElementById("regNamaSekolah").value.trim();
    const jenjang = document.getElementById("regJenjang").value;
    const alamat = document.getElementById("regAlamat")?.value.trim() || "";
    const namaKepsek = document.getElementById("regNamaKepsek")?.value.trim() || "";
    const nipKepsek = document.getElementById("regNipKepsek")?.value.trim() || "";

    if (!npsn || !namaSekolah || !jenjang || !namaKepsek) {
      setPortalStatus("NPSN, Nama Sekolah, Jenjang, dan Nama Kepala Sekolah wajib diisi.", true);
      return;
    }
    if (!portalSupabase) {
      setPortalStatus("Klien Supabase belum siap.", true);
      return;
    }

    setPortalStatus("Menyimpan pendaftaran sekolah & identitas kepala sekolah...");

    let saved = null;
    const resFull = await portalSupabase
      .from("sekolah")
      .upsert(
        {
          npsn,
          nama_sekolah: namaSekolah,
          jenjang,
          alamat: alamat || null,
          nama_kepsek: namaKepsek,
          nip_kepsek: nipKepsek || null
        },
        { onConflict: "npsn" }
      )
      .select("*")
      .maybeSingle();

    if (resFull.error) {
      // Fallback otomatis jika kolom nama_kepsek / nip_kepsek belum ditambahkan di tabel sekolah
      const resBase = await portalSupabase
        .from("sekolah")
        .upsert(
          {
            npsn,
            nama_sekolah: namaSekolah,
            jenjang,
            alamat: alamat || null
          },
          { onConflict: "npsn" }
        )
        .select("*")
        .maybeSingle();

      if (resBase.error) {
        setPortalStatus("Gagal mendaftarkan sekolah: " + resBase.error.message, true);
        return;
      }
      saved = resBase.data || { npsn, nama_sekolah: namaSekolah, jenjang, alamat };
    } else {
      saved = resFull.data || { npsn, nama_sekolah: namaSekolah, jenjang, alamat };
    }

    try {
      await syncSchoolIdentityToPengaturan({
        npsn: saved.npsn || npsn,
        sekolahId: saved.id || "",
        namaSekolah: saved.nama_sekolah || namaSekolah,
        namaKepsek,
        nipKepsek
      });
    } catch (syncErr) {
      console.warn("Sinkronisasi ke tabel pengaturan:", syncErr);
    }

    localStorage.setItem("EDUMARKET_NPSN", saved.npsn || npsn);
    localStorage.setItem("EDUMARKET_SCHOOL_ID", saved.id || "");
    localStorage.setItem("EDUMARKET_SCHOOL_NAME", saved.nama_sekolah || namaSekolah);
    localStorage.setItem("EDUMARKET_JENJANG", saved.jenjang || jenjang);
    localStorage.setItem("EDUMARKET_PRINCIPAL_NAME", namaKepsek);
    localStorage.setItem("EDUMARKET_PRINCIPAL_NIP", nipKepsek);

    const enrichedSaved = {
      ...saved,
      npsn: saved.npsn || npsn,
      nama_sekolah: saved.nama_sekolah || namaSekolah,
      jenjang: saved.jenjang || jenjang,
      nama_kepsek: namaKepsek,
      nip_kepsek: nipKepsek
    };

    setPortalStatus("Sekolah & data Kepala Sekolah berhasil didaftarkan dan disinkronkan!");
    renderActiveSchoolCard(enrichedSaved);
  });
}

ensureRegisterPrincipalFields();
refreshCartSummary();

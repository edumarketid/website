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

  const titleEl = document.getElementById("activeSchoolTitle");
  const metaEl = document.getElementById("activeSchoolMeta");
  if (titleEl) titleEl.textContent = `${school.nama_sekolah} (${school.npsn})`;
  if (metaEl) metaEl.textContent = `Jenjang: ${school.jenjang || "-"} • ID: ${school.id || "-"}`;

  const query = new URLSearchParams({
    npsn: school.npsn || "",
    sekolah_id: school.id || "",
    nama_sekolah: school.nama_sekolah || ""
  }).toString();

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
  if (cachedNpsn && cachedNama) {
    renderActiveSchoolCard({
      id: cachedId,
      npsn: cachedNpsn,
      nama_sekolah: cachedNama,
      jenjang: cachedJenjang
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
      .select("id, npsn, nama_sekolah, jenjang, alamat")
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

    localStorage.setItem("EDUMARKET_NPSN", data.npsn);
    localStorage.setItem("EDUMARKET_SCHOOL_ID", data.id || "");
    localStorage.setItem("EDUMARKET_SCHOOL_NAME", data.nama_sekolah || "");
    localStorage.setItem("EDUMARKET_JENJANG", data.jenjang || "");

    setPortalStatus("Akun sekolah ditemukan. Silakan buka modul yang tersedia di bawah.");
    renderActiveSchoolCard(data);
  });
}

if (portalRegisterForm) {
  portalRegisterForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const npsn = document.getElementById("regNpsn").value.trim();
    const namaSekolah = document.getElementById("regNamaSekolah").value.trim();
    const jenjang = document.getElementById("regJenjang").value;
    const alamat = document.getElementById("regAlamat").value.trim();

    if (!npsn || !namaSekolah || !jenjang) return;
    if (!portalSupabase) {
      setPortalStatus("Klien Supabase belum siap.", true);
      return;
    }

    setPortalStatus("Menyimpan pendaftaran sekolah...");
    const { data, error } = await portalSupabase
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
      .select("id, npsn, nama_sekolah, jenjang, alamat")
      .maybeSingle();

    if (error) {
      setPortalStatus("Gagal mendaftarkan sekolah: " + error.message, true);
      return;
    }

    const saved = data || { npsn, nama_sekolah: namaSekolah, jenjang };
    localStorage.setItem("EDUMARKET_NPSN", saved.npsn);
    localStorage.setItem("EDUMARKET_SCHOOL_ID", saved.id || "");
    localStorage.setItem("EDUMARKET_SCHOOL_NAME", saved.nama_sekolah || "");
    localStorage.setItem("EDUMARKET_JENJANG", saved.jenjang || "");

    setPortalStatus("Sekolah berhasil didaftarkan/diperbarui!");
    renderActiveSchoolCard(saved);
  });
}

refreshCartSummary();

// Toggle Menu Mobile
const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");

if (menuToggle && navMenu) {
  menuToggle.addEventListener("click", () => navMenu.classList.toggle("open"));
  navMenu.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => navMenu.classList.remove("open"));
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

refreshCartSummary();

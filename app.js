// Toggle Menu Mobile
const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");

if (menuToggle && navMenu) {
  menuToggle.addEventListener("click", () => {
    navMenu.classList.toggle("open");
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => navMenu.classList.remove("open"));
  });
}

// Form Konsultasi Cepat ke WhatsApp
const quickContactForm = document.getElementById("quickContactForm");

if (quickContactForm) {
  quickContactForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const senderName = document.getElementById("senderName").value.trim();
    const schoolName = document.getElementById("schoolName").value.trim();
    const topicSelect = document.getElementById("topicSelect").value;

    const message = [
      "Halo Pak Ajiardin, saya menghubungi dari *EduMarket.id*:",
      `- Nama/Jabatan: ${senderName}`,
      `- Sekolah: ${schoolName}`,
      `- Topik: ${topicSelect}`
    ].join("\n");

    const waUrl = `https://wa.me/6285298875399?text=${encodeURIComponent(message)}`;
    window.open(waUrl, "_blank", "noopener");
  });
}
// Kontrol Modal RAB Website & Domain .sch.id
const rabModal = document.getElementById("rabModal");
const openRabBtn = document.getElementById("openRabBtn");
const closeRabBtn = document.getElementById("closeRabBtn");

if (rabModal && openRabBtn && closeRabBtn) {
  openRabBtn.addEventListener("click", () => {
    rabModal.classList.remove("hidden");
  });

  closeRabBtn.addEventListener("click", () => {
    rabModal.classList.add("hidden");
  });

  rabModal.addEventListener("click", (e) => {
    if (e.target === rabModal) {
      rabModal.classList.add("hidden");
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !rabModal.classList.contains("hidden")) {
      rabModal.classList.add("hidden");
    }
  });
}

// Tombol Pilih Paket di dalam Tabel RAB -> Langsung Buka WhatsApp
document.querySelectorAll(".pilih-paket-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const namaPaket = btn.getAttribute("data-paket");
    const pesan = [
      "Halo Pak Ajiardin, saya tertarik memesan layanan dari *EduMarket.id*:",
      `- Pilihan: ${namaPaket}`,
      "- Nama Sekolah: ",
      "- Kab/Kota: "
    ].join("\n");

    const waUrl = `https://wa.me/6285298875399?text=${encodeURIComponent(pesan)}`;
    window.open(waUrl, "_blank", "noopener");
  });
});

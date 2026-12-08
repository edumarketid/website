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

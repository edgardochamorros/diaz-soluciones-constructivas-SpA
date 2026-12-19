const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.textContent = isOpen ? "×" : "☰";
  });
  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.textContent = "☰";
  }));
}

// Completar cuando se confirme el número oficial de WhatsApp y el correo de la empresa.
const CONTACT = { whatsapp: "56921819646", email: "diazsolucionesconstructivasspa@outlook.com" };
const whatsappLink = document.getElementById("whatsapp-link");
if (whatsappLink && CONTACT.whatsapp) {
  const message = encodeURIComponent("Hola, quisiera solicitar una cotización para un trabajo.");
  whatsappLink.href = "https://wa.me/" + CONTACT.whatsapp.replace(/\D/g, "") + "?text=" + message;
  whatsappLink.textContent = "Solicitar cotización por WhatsApp ↗";
  whatsappLink.setAttribute("aria-label", "Solicitar cotización por WhatsApp");
}
if (whatsappLink && !CONTACT.whatsapp) {
  whatsappLink.href = "mailto:" + (CONTACT.email || "CONTACTO_PENDIENTE");
}

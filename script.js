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

// Preparar una solicitud de cotización personalizada según el servicio elegido.
const CONTACT = { whatsapp: "56921819646", email: "diazsolucionesconstructivasspa@outlook.com" };
const whatsappLink = document.getElementById("whatsapp-link");
if (whatsappLink) {
  whatsappLink.addEventListener("click", (event) => {
    const service = document.getElementById("quote-service");
    const details = document.getElementById("quote-details");
    if (!service || !service.value) {
      event.preventDefault();
      if (service) {
        service.setCustomValidity("Por favor, selecciona el tipo de servicio.");
        service.reportValidity();
        service.addEventListener("change", () => service.setCustomValidity(""), { once: true });
      }
      return;
    }
    const description = details?.value.trim() || "Aún no tengo más detalles.";
    const message = [
      "Hola, quisiera solicitar una cotización.",
      "",
      "Tipo de servicio: " + service.value + ".",
      "Detalles del trabajo: " + description,
      "",
      "Quedo atento/a a su respuesta. Muchas gracias."
    ].join("\\n");
    whatsappLink.href = "https://wa.me/" + CONTACT.whatsapp + "?text=" + encodeURIComponent(message);
    // Abrir el enlace actualizado en una pestaña nueva.
    event.preventDefault();
    window.open(whatsappLink.href, "_blank", "noopener,noreferrer");
  });
}

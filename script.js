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

// Desplegar el formulario solo cuando el visitante lo solicite.
const quoteToggle = document.getElementById("quote-toggle");
const quoteForm = document.getElementById("quote-form");
if (quoteToggle && quoteForm) {
  quoteToggle.addEventListener("click", () => {
    const isOpening = quoteForm.hidden;
    quoteForm.hidden = !isOpening;
    quoteToggle.setAttribute("aria-expanded", String(isOpening));
    quoteToggle.innerHTML = isOpening
      ? 'Ocultar formulario <b>−</b>'
      : 'Solicitar cotización por WhatsApp <b>↗</b>';
    if (isOpening) {
      quoteForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
      document.getElementById("quote-service")?.focus({ preventScroll: true });
    }
  });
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
    event.preventDefault();
    window.open(whatsappLink.href, "_blank", "noopener,noreferrer");
  });
}


// Galería pública: las fotografías se guardan en la carpeta /galeria del repositorio.
// No requiere R2, claves privadas, backend ni servicios de almacenamiento adicionales.
const galleryGrid = document.getElementById("gallery-grid");
const galleryStatus = document.getElementById("gallery-status");
const GITHUB_GALLERY_API = "https://api.github.com/repos/edgardochamorros/diaz-soluciones-constructivas-SpA/contents/galeria";

function escapeGalleryText(value) {
  return String(value || "").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[character]));
}

async function loadGallery() {
  if (!galleryGrid || !galleryStatus) return;
  try {
    const response = await fetch(GITHUB_GALLERY_API, {
      headers: { Accept: "application/vnd.github+json" },
      cache: "no-store"
    });
    if (!response.ok) throw new Error("No se pudo consultar la carpeta de fotografías.");
    const files = await response.json();
    const images = (Array.isArray(files) ? files : [])
      .filter(file => file.type === "file" && /\.(jpe?g|png|webp)$/i.test(file.name) && file.download_url)
      .sort((a, b) => a.name.localeCompare(b.name, "es", { numeric: true }));

    if (!images.length) {
      galleryStatus.textContent = "Pronto compartiremos fotografías de nuestros trabajos.";
      galleryGrid.innerHTML = '<p class="gallery-empty">La galería se está preparando. Vuelve pronto para conocer nuestros proyectos.</p>';
      return;
    }

    galleryStatus.textContent = images.length + (images.length === 1 ? " fotografía" : " fotografías");
    galleryGrid.innerHTML = images.map(file => {
      const title = file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ");
      return '<figure class="gallery-item"><a href="' + escapeGalleryText(file.download_url) + '" target="_blank" rel="noopener noreferrer" aria-label="Ver fotografía: ' + escapeGalleryText(title) + '"><img loading="lazy" src="' + escapeGalleryText(file.download_url) + '" alt="' + escapeGalleryText(title || "Trabajo realizado por Díaz Soluciones Constructivas SpA") + '"></a><figcaption>' + escapeGalleryText(title || "Díaz Soluciones Constructivas SpA") + '</figcaption></figure>';
    }).join("");
  } catch (error) {
    galleryStatus.textContent = "No pudimos cargar las fotografías en este momento.";
    galleryGrid.innerHTML = '<p class="gallery-empty">Intenta nuevamente más tarde o visita nuestra página en otra oportunidad.</p>';
  }
}

loadGallery();

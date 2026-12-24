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


// Galería administrable con almacenamiento Cloudflare R2.
const galleryGrid=document.getElementById("gallery-grid");
const galleryStatus=document.getElementById("gallery-status");
const galleryAdmin=document.getElementById("gallery-admin");
const galleryAdminToggle=document.getElementById("gallery-admin-toggle");
const galleryToken=document.getElementById("gallery-token");
const galleryAdminStatus=document.getElementById("gallery-admin-status");
const galleryUpload=document.getElementById("gallery-upload");
const galleryFiles=document.getElementById("gallery-files");
const galleryCaption=document.getElementById("gallery-caption");
let galleryItems=[];
function escapeGalleryText(value){return String(value||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function loadGallery(){
  if(!galleryGrid)return;
  try{
    const response=await fetch("/api/gallery",{headers:{Accept:"application/json"}});
    if(!response.ok)throw new Error("No fue posible consultar la galería.");
    const data=await response.json();galleryItems=Array.isArray(data.items)?data.items:[];
    galleryStatus.textContent=galleryItems.length?galleryItems.length+" fotografías":"Próximamente compartiremos fotografías de nuestros trabajos.";
    galleryGrid.innerHTML=galleryItems.map(item=>'<figure class="gallery-item"><img loading="lazy" src="'+escapeGalleryText(item.url)+'" alt="'+escapeGalleryText(item.caption||"Trabajo realizado por Díaz Soluciones Constructivas SpA")+'"><figcaption>'+escapeGalleryText(item.caption||"Díaz Soluciones Constructivas SpA")+'</figcaption><button class="gallery-delete" type="button" data-key="'+escapeGalleryText(item.key)+'" aria-label="Eliminar fotografía">Eliminar</button></figure>').join("");
    galleryGrid.querySelectorAll(".gallery-delete").forEach(button=>button.addEventListener("click",()=>deleteGalleryImage(button.dataset.key,button)));
  }catch(error){galleryStatus.textContent="La galería estará disponible cuando se complete la conexión de almacenamiento.";galleryGrid.innerHTML="";}
}
galleryAdminToggle?.addEventListener("click",()=>{galleryAdmin.hidden=!galleryAdmin.hidden;if(!galleryAdmin.hidden)galleryAdmin.scrollIntoView({behavior:"smooth",block:"center"});});
document.getElementById("gallery-admin-close")?.addEventListener("click",()=>galleryAdmin.hidden=true);
async function deleteGalleryImage(key,button){
  const token=galleryToken?.value.trim();if(!token){galleryAdminStatus.textContent="Ingresa tu clave de administración.";galleryAdmin.hidden=false;return;}
  if(!confirm("¿Eliminar esta fotografía de la galería?"))return;
  button.disabled=true;
  try{const response=await fetch("/api/gallery?key="+encodeURIComponent(key),{method:"DELETE",headers:{Authorization:"Bearer "+token}});const data=await response.json();if(!response.ok)throw new Error(data.error||"No se pudo eliminar.");galleryAdminStatus.textContent="Fotografía eliminada.";await loadGallery();}catch(error){galleryAdminStatus.textContent=error.message;}finally{button.disabled=false;}
}
galleryUpload?.addEventListener("click",async()=>{
  const token=galleryToken?.value.trim();const files=Array.from(galleryFiles?.files||[]);
  if(!token){galleryAdminStatus.textContent="Ingresa tu clave de administración.";return;}
  if(!files.length){galleryAdminStatus.textContent="Selecciona al menos una fotografía.";return;}
  if(files.some(file=>file.size>10*1024*1024)){galleryAdminStatus.textContent="Cada fotografía debe pesar máximo 10 MB.";return;}
  galleryUpload.disabled=true;galleryAdminStatus.textContent="Subiendo fotografías…";
  try{for(const file of files){const form=new FormData();form.append("file",file);form.append("caption",galleryCaption?.value.trim()||"");const response=await fetch("/api/gallery",{method:"POST",headers:{Authorization:"Bearer "+token},body:form});const data=await response.json();if(!response.ok)throw new Error(data.error||"Error al subir "+file.name);}galleryFiles.value="";galleryCaption.value="";galleryAdminStatus.textContent="Fotografías publicadas correctamente.";await loadGallery();}catch(error){galleryAdminStatus.textContent=error.message;}finally{galleryUpload.disabled=false;}
});
loadGallery();

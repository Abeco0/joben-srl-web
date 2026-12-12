(() => {
  const pages = [
    ["Inicio", "inicio"],
    ["Nosotros", "nosotros_d35cf6"],
    ["Equipos y maquinarias", "equipos-y-maquinarias_cd4248"],
    ["Servicios", "servicios_0c1325"],
    ["Proyectos", "proyectos_578da8"],
    ["Contacto", "contacto_25618c"]
  ];

  const dialog = document.createElement("dialog");
  dialog.className = "joben-menu";
  dialog.setAttribute("aria-label", "Menú de navegación");
  const close = document.createElement("button");
  close.type = "button";
  close.className = "joben-menu__close";
  close.setAttribute("aria-label", "Cerrar menú");
  close.textContent = "×";
  close.addEventListener("click", () => dialog.close());
  const nav = document.createElement("nav");
  nav.setAttribute("aria-label", "Navegación principal");
  for (const [label, folder] of pages) {
    const link = document.createElement("a");
    link.href = `../${folder}/index.html`;
    link.textContent = label;
    nav.append(link);
  }
  dialog.append(close, nav);
  document.body.append(dialog);

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href*='elementor-action%3Aaction%3Dpopup%3Aopen']");
    if (!link) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!dialog.open) dialog.showModal();
  }, true);

  const labels = {
    nombres: "Nombres",
    apellidos: "Apellidos",
    celular: "Celular",
    correo: "Correo electrónico",
    razon: "Razón social",
    ruc: "RUC",
    mensaje: "Mensaje"
  };
  for (const form of document.querySelectorAll("form.wpcf7-form")) {
    const whatsapp = document.querySelector('a[href^="https://wa.me/"]');
    const number = whatsapp && new URL(whatsapp.href).pathname.slice(1);
    if (!number || !/^\d+$/.test(number)) {
      console.error("No se encontró un número de WhatsApp válido para el formulario.");
      continue;
    }

    for (const name of Object.keys(labels)) {
      const field = form.elements.namedItem(name);
      if (field) field.required = true;
    }
    const consent = form.elements.namedItem("terminos");
    if (consent) consent.required = true;
    const submit = form.querySelector('[type="submit"]');
    if (submit) {
      submit.value = "CONTINUAR EN WHATSAPP";
      const notice = document.createElement("p");
      notice.textContent = "Se abrirá WhatsApp con tus datos. Revisa y envía el mensaje allí.";
      submit.closest("p").before(notice);
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const message = ["Hola, quisiera información sobre sus servicios."];
      for (const [name, label] of Object.entries(labels)) {
        message.push(`${label}: ${data.get(name) || ""}`);
      }
      window.location.href = `https://wa.me/${number}?text=${encodeURIComponent(message.join("\n"))}`;
    }, true);
  }
})();

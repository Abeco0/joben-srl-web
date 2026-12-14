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

  const all = (selector, root=document) => [...root.querySelectorAll(selector)];
  for (const node of all('.copyright-joben')) {
    node.textContent = node.textContent.replace('2026', new Date().getFullYear());
  }
  const params = new URLSearchParams(location.search);
  for (const form of all('form.wpcf7-form')) {
    const wa = document.querySelector('a[href^="https://wa.me/"]');
    if (!wa) continue;
    const destination = new URL(wa.href);
    const fields = form.elements;
    const submit = form.querySelector('[type=submit]');
    submit.disabled = false;
    submit.value = 'REVISAR MENSAJE';
    const review = document.createElement('div');
    review.className = 'vista-cotizacion';
    const message = document.createElement('p');
    const next = document.createElement('a');
    next.textContent = 'Continuar a WhatsApp ↗';
    next.rel = 'noreferrer';
    review.hidden = true;
    review.append(message, next);
    form.append(review);
    const note = document.createElement('p');
    note.textContent = 'Revisa tus datos antes de compartirlos con WhatsApp. Tú decides cuándo enviar el mensaje.';
    submit.closest('p').before(note);
    const selected = (params.get('equipo') || params.get('servicio') || '').slice(0,150);
    if (selected && !fields.mensaje.value) fields.mensaje.value = 'Solicito una cotización para '+selected+'. ';
    function resetReview() {
      review.hidden = true;
      next.removeAttribute('href');
      message.textContent = '';
      submit.disabled = false;
    }
    form.addEventListener('input', e => {
      e.target.setCustomValidity('');
      resetReview();
    });
    window.addEventListener('pageshow', resetReview);
    next.addEventListener('click', () => setTimeout(resetReview));
    form.addEventListener('submit', event => {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!review.hidden) return;
      const lines = ['Hola, quisiera información sobre sus servicios.'];
      for (const [name,label] of Object.entries(labels)) {
        const field = fields.namedItem(name);
        const value = field.value.trim();
        let error = '';
        if (!value && !['ruc','razon'].includes(name)) error = 'Completa el campo '+label+'.';
        else if (name==='correo' && (field.validity.typeMismatch || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value))) error = 'Escribe un correo válido.';
        else if (name==='celular' && (!/^\+?[\d ()-]+$/.test(value) || !/^\d{7,15}$/.test(value.replace(/\D/g,'')))) error = 'Revisa el teléfono. Debe tener de 7 a 15 dígitos.';
        else if (name==='ruc' && value) {
          const sum = [5,4,3,2,7,6,5,4,3,2].reduce((a,w,i)=>a+w*Number(value[i]),0);
          if (!/^\d{11}$/.test(value) || /^(\d)\1+$/.test(value) || (11-sum%11)%10 !== Number(value[10])) error='Revisa los 11 dígitos del RUC.';
        }
        field.setCustomValidity(error);
        field.setAttribute('aria-invalid',String(Boolean(error)));
        if (value) lines.push(label+': '+value);
      }
      fields.terminos.setCustomValidity(fields.terminos.checked ? '' : 'Confirma tu consentimiento para continuar.');
      if (!form.reportValidity()) return;
      message.textContent = lines.join('\n');
      destination.searchParams.set('text',message.textContent);
      next.href = destination.href;
      review.hidden = false;
      submit.disabled = true;
      next.focus();
    },true);
  }

  const equipment = document.querySelector('.selector-equipo select');
  if (equipment) equipment.onchange = () => {
    for (const item of all('.joben-info-card')) item.hidden = !!equipment.value && item.querySelector('h3').textContent.trim() !== equipment.value;
  };

  // Los dos paneles originales de Elementor comparten un único estado.
  const panels = all('.buscar-obras');
  if (panels.length) {
    const cards = all('[data-obra][data-nombre]');
    const norm = text => text.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    const state = {q:'',sector:'',min:2025,max:2026,services:new Set()};
    const initial = {...state};
    function filter() {
      let count=0;
      for (const card of cards) {
        const d = card.dataset;
        const year = d.anos ? d.anos.split(',').some(y=>+y>=state.min && +y<=state.max) : state.min===2025 && state.max===2026;
        card.hidden = !year || !norm(d.nombre).includes(norm(state.q)) ||
          (!!state.sector && state.sector!==d.sector) ||
          (!!state.services.size && !d.categorias.split('|').some(v=>state.services.has(v)));
        if (!card.hidden) count++;
      }
      document.querySelector('.sin-obras').hidden = count>0;
      for (const panel of panels) {
        const box = panel.parentElement;
        panel.querySelector('input').value = state.q;
        panel.querySelector('select').value = state.sector;
        panel.querySelector('output').textContent = count+(count===1?' resultado':' resultados');
        for (const c of all('[name=categoria]',box)) c.checked=state.services.has(c.value);
        for (const input of all('.jet-range input',box)) input.value = input.className.includes('min') ? state.min : state.max;
        const track=box.querySelector('.jet-range__slider__track__range');
        track.style.left=(state.min-2025)*100+'%';
        track.style.width=(state.max-state.min)*100+'%';
      }
    }
    for (const p of panels) {
      const root=p.parentElement;
      p.querySelector('input').oninput=e=>{state.q=e.target.value;filter()};
      p.querySelector('select').onchange=e=>{state.sector=e.target.value;filter()};
      p.querySelector('button').onclick=()=>{Object.assign(state,initial,{services:new Set()});filter()};
      for (const c of all('[name=categoria]',root)) c.onchange=()=>{
        if(c.checked) state.services.add(c.value); else state.services.delete(c.value);
        filter();
      };
      for (const input of all('.jet-range input',root)) {
        const key=input.className.includes('min')?'min':'max';
        function change() {
          if (/^202[56]$/.test(input.value)) {
            state[key]=Number(input.value);
            if(state.min>state.max) state.min=state.max=state[key];
          }
          filter();
        }
        input.onchange=change;
        if(input.type==='range') input.oninput=change;
      }
    }
    window.addEventListener('pageshow',filter);
    filter();
  }
  const zoom = document.createElement('dialog');
  zoom.className='foto-joben';
  const image=document.createElement('img');
  const dismiss=document.createElement('button');
  dismiss.textContent='Cerrar ×';
  dismiss.onclick=()=>zoom.close();
  zoom.append(dismiss,image);
  zoom.setAttribute('aria-label','Imagen de obra');
  document.body.append(zoom);
  document.addEventListener('click',e=>{
    const a=e.target.closest('a.ampliar-obra');
    if(a){
      e.preventDefault();
      e.stopImmediatePropagation();
      image.src=a.href;
      image.alt=document.querySelector('h1').textContent.trim();
      zoom.showModal();
      return;
    }
    const card=e.target.closest('[data-obra]');
    if(card && !e.target.closest('a,button,input') && !window.getSelection().toString()) {
      const link=card.querySelector('a[href]');
      if(link) link.click();
    }
  },true);
})();

/* Conservar el contenido del panel móvil y abrirlo sin las acciones de WordPress. */
(() => {
  const canvas = document.querySelector('#off-canvas-c7f80b0');
  if (!canvas) return;
  const opener = document.querySelector('[data-id="8e375a6"] a');
  const content = canvas.querySelector('.e-off-canvas__content');
  const panel = document.createElement('dialog');
  panel.className = 'panel-obras';
  panel.id = 'filtros-moviles';
  panel.setAttribute('aria-label','Filtros de proyectos');
  panel.setAttribute('data-lenis-prevent','');
  opener.setAttribute('aria-controls',panel.id);
  opener.setAttribute('aria-haspopup','dialog');
  canvas.after(panel);
  panel.append(content);
  document.addEventListener('click',e=>{
    const a = e.target.closest('a[href*="off_canvas"]');
    if(!a && e.target!==panel) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if(a===opener) panel.showModal();
    else panel.close();
  },true);
  panel.addEventListener('close',()=>opener.focus({preventScroll:true}));
})();

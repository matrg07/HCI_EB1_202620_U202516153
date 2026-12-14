// Navegación entre vistas: muestra una <section> y oculta las demás
document.addEventListener('DOMContentLoaded', () => {
  const botones = document.querySelectorAll('.tab-btn');
  const vistas = document.querySelectorAll('.view');

  function mostrarVista(idDestino) {
    vistas.forEach((vista) => {
      const activa = vista.id === idDestino;
      vista.classList.toggle('active', activa);
      vista.hidden = !activa;
    });

    botones.forEach((btn) => {
      const activo = btn.dataset.target === idDestino;
      btn.classList.toggle('active', activo);
      btn.setAttribute('aria-selected', String(activo));
    });
  }

  botones.forEach((btn) => {
    btn.addEventListener('click', () => mostrarVista(btn.dataset.target));
  });
});

// ---------- Utilidad ----------
const $ = (id) => document.getElementById(id);

// ---------- Segmento 1: filtros, comparador, sugerencia y pago ----------
const productos = [
  { id: 1, nombre: 'Audífonos Bluetooth', precio: 120, envio: 12, stock: 8, garantia: 12, nota: 4.6, entrega: '2 días' },
  { id: 2, nombre: 'Audífonos con cable', precio: 45, envio: 10, stock: 20, garantia: 0, nota: 4.0, entrega: '4 días' },
  { id: 3, nombre: 'Teclado inalámbrico', precio: 90, envio: 0, stock: 5, garantia: 6, nota: 4.4, entrega: '1 día' },
  { id: 4, nombre: 'Mouse ergonómico', precio: 60, envio: 8, stock: 0, garantia: 6, nota: 4.5, entrega: '3 días' },
];
let comparados = [];
let verSugerencia = true;
const total = (p) => p.precio + p.envio;

function pintarProductos() {
  const texto = $('buscar').value.toLowerCase();
  const max = Number($('precio-max').value) || Infinity;
  const lista = productos.filter((p) =>
    p.nombre.toLowerCase().includes(texto) && total(p) <= max &&
    (!$('solo-stock').checked || p.stock > 0) &&
    (!$('solo-garantia').checked || p.garantia > 0));

  $('productos').innerHTML = lista.map((p) => `
    <article class="panel">
      <h3>${p.nombre}</h3>
      <p class="precio">S/ ${total(p)} en total</p>
      <p>Producto S/ ${p.precio} + envío S/ ${p.envio}<br>
      Stock: ${p.stock} · Garantía: ${p.garantia} meses<br>
      Reseñas verificadas: ${p.nota}/5 · Llega en ${p.entrega}</p>
      <div class="acciones">
        <button class="btn" data-comprar="${p.id}" ${p.stock ? '' : 'disabled'}>Comprar</button>
        <button class="btn-sec" data-comparar="${p.id}" aria-pressed="${comparados.includes(p.id)}">
          ${comparados.includes(p.id) ? 'Quitar' : 'Comparar'}</button>
      </div>
    </article>`).join('') || '<p>No hay productos con esos filtros. Prueba limpiarlos.</p>';

  const mejor = [...lista].sort((a, b) => b.nota - a.nota || total(a) - total(b))[0];
  $('sugerencia').textContent = !verSugerencia ? 'Sugerencia desactivada.' : mejor
    ? `${mejor.nombre}: tiene la mejor reseña (${mejor.nota}/5) entre tus filtros. Puedes cambiarlos cuando quieras.`
    : 'Sin sugerencias para estos filtros.';
}

function pintarComparador() {
  const sel = comparados.map((id) => productos.find((p) => p.id === id));
  const fila = (titulo, dato) => `<tr><th>${titulo}</th>${sel.map((p) => `<td>${dato(p)}</td>`).join('')}</tr>`;
  $('comparador').innerHTML = sel.length
    ? `<table class="tabla">${fila('Producto', (p) => p.nombre)}${fila('Total', (p) => 'S/ ' + total(p))}${fila('Garantía', (p) => p.garantia + ' meses')}${fila('Entrega', (p) => p.entrega)}${fila('Reseñas', (p) => p.nota + '/5')}</table>`
    : 'Elige productos con el botón Comparar.';
}

$('productos').addEventListener('click', (e) => {
  const { comparar, comprar } = e.target.dataset;
  if (comparar) {
    const id = Number(comparar);
    if (comparados.includes(id)) comparados = comparados.filter((x) => x !== id);
    else if (comparados.length < 2) comparados.push(id);
    else $('estado-pago').textContent = 'Ya tienes 2 productos. Quita uno para comparar otro.';
    pintarProductos();
    pintarComparador();
  }
  if (comprar) {
    const p = productos.find((x) => x.id === Number(comprar));
    if (!confirm(`¿Confirmas la compra de ${p.nombre} por S/ ${total(p)} (envío incluido)?`)) return;
    e.target.disabled = true; // evita el doble pago
    $('estado-pago').textContent = 'Procesando pago, no presiones otra vez...';
    setTimeout(() => {
      $('estado-pago').textContent = `Pago confirmado. ${p.nombre} llega en ${p.entrega}.`;
      e.target.textContent = 'Comprado';
    }, 1500);
  }
});
['buscar', 'precio-max', 'solo-stock', 'solo-garantia'].forEach((id) => $(id).addEventListener('input', pintarProductos));
$('limpiar').addEventListener('click', () => {
  $('buscar').value = $('precio-max').value = '';
  $('solo-stock').checked = $('solo-garantia').checked = false;
  pintarProductos();
});
$('quitar-sugerencia').addEventListener('click', (e) => {
  verSugerencia = !verSugerencia;
  e.target.textContent = verSugerencia ? 'Quitar sugerencia' : 'Mostrar sugerencia';
  pintarProductos();
});
pintarProductos();
pintarComparador();

// ---------- Segmento 2: flujo guiado y voz ----------
const pasos = document.querySelectorAll('.paso');
const ayudas = [
  'Paso uno. Escribe tu nombre y tu celular. Luego presiona Continuar.',
  'Paso dos. Escribe la dirección donde quieres recibir tu pedido.',
  'Paso tres. Elige cómo pagar, revisa tus datos y confirma.',
];
let paso = 0;
let conVoz = false;

function hablar() {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  if (!conVoz) return;
  const mensaje = new SpeechSynthesisUtterance(ayudas[paso]);
  mensaje.lang = 'es-PE';
  mensaje.rate = 0.9;
  speechSynthesis.speak(mensaje);
}

function mostrarPaso() {
  pasos.forEach((p, i) => { p.hidden = i !== paso; });
  [...$('pasos').children].forEach((li, i) => {
    if (i === paso) li.setAttribute('aria-current', 'step');
    else li.removeAttribute('aria-current');
  });
  $('volver').disabled = paso === 0;
  $('seguir').textContent = paso === 2 ? 'Confirmar pedido' : 'Continuar';
  const f = $('guia').elements;
  $('resumen').textContent = `Entregaremos a ${f.nombre.value} en ${f.direccion.value}.`;
  hablar();
}

$('guia').addEventListener('submit', (e) => {
  e.preventDefault();
  const falta = [...pasos[paso].querySelectorAll('[required]')].find((c) => !c.value.trim());
  if (falta) {
    $('aviso').textContent = `Falta completar: ${falta.parentElement.firstChild.textContent.trim()}.`;
    falta.focus();
    return;
  }
  $('aviso').textContent = '';
  if (paso < 2) { paso++; mostrarPaso(); }
  else {
    $('aviso').textContent = 'Listo. Tu pedido fue registrado.';
    $('seguir').disabled = $('volver').disabled = true;
  }
});
$('volver').addEventListener('click', () => {
  paso--;
  $('aviso').textContent = '';
  $('seguir').disabled = false;
  mostrarPaso();
});
$('voz').addEventListener('click', (e) => {
  conVoz = !conVoz;
  e.target.setAttribute('aria-pressed', String(conVoz));
  e.target.textContent = conVoz ? 'Desactivar ayuda por voz' : 'Activar ayuda por voz';
  hablar();
});
$('devolver').addEventListener('click', () => {
  $('devolucion').textContent = 'Solicitud iniciada: 1) Guarda el producto. 2) Lo recogemos en tu casa. 3) Te devolvemos tu dinero.';
});
mostrarPaso();

// ---------- Segmento 3: panel del vendedor ----------
const inventario = [{ nombre: 'Mochila', cantidad: 2 }, { nombre: 'Gorra', cantidad: 15 }];
const pedidos = [
  { cliente: 'Luis P.', producto: 'Mochila', enviado: false },
  { cliente: 'Carla M.', producto: 'Gorra', enviado: false },
];
const esc = (t) => t.replace(/[<>&]/g, '');

function pintarTienda() {
  $('pedidos').innerHTML = pedidos.map((p, i) => `<li>${p.cliente}: ${p.producto}
    <button class="btn-sec" data-pedido="${i}">${p.enviado ? 'Enviado (deshacer)' : 'Marcar enviado'}</button></li>`).join('');
  $('stock').innerHTML = inventario.map((p) =>
    `<li>${esc(p.nombre)}: ${p.cantidad} ${p.cantidad < 5 ? '<strong>(stock bajo)</strong>' : ''}</li>`).join('');
}
$('pedidos').addEventListener('click', (e) => {
  const i = e.target.dataset.pedido;
  if (i === undefined) return;
  pedidos[i].enviado = !pedidos[i].enviado;
  $('estado-tienda').textContent = 'Pedido actualizado.';
  pintarTienda();
});

function decidir(reponer) {
  if (reponer) inventario[0].cantidad += 10;
  $('texto-alerta').textContent = reponer ? 'Reposición aprobada: se sumaron 10 mochilas.' : 'Sugerencia ignorada. No se cambió nada.';
  $('aprobar').hidden = $('ignorar').hidden = true;
  $('deshacer').hidden = false;
  $('deshacer').dataset.repuesto = reponer ? '10' : '0';
  pintarTienda();
}
$('aprobar').addEventListener('click', () => decidir(true));
$('ignorar').addEventListener('click', () => decidir(false));
$('deshacer').addEventListener('click', () => {
  inventario[0].cantidad -= Number($('deshacer').dataset.repuesto);
  $('texto-alerta').textContent = 'Quedan pocas mochilas. Sugerimos reponer 10 unidades.';
  $('aprobar').hidden = $('ignorar').hidden = false;
  $('deshacer').hidden = true;
  pintarTienda();
});

const etapas = ['revisar la solicitud', 'recibir el producto', 'devolver el dinero'];
let etapa = 0;
$('avanzar').addEventListener('click', () => {
  if (!confirm(`¿Confirmas que ya terminaste: ${etapas[etapa]}?`)) return;
  etapa++;
  $('avance').value = etapa + 1;
  const fin = etapa === etapas.length;
  $('etapa').textContent = fin ? 'Devolución completada' : `Paso ${etapa + 1} de 3: ${etapas[etapa]}`;
  $('avanzar').disabled = fin;
});
$('publicar').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target.elements;
  inventario.push({ nombre: f.nombre.value, cantidad: Number(f.cantidad.value) });
  $('estado-tienda').textContent = 'Producto publicado y agregado al stock.';
  e.target.reset();
  pintarTienda();
});
pintarTienda();

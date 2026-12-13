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

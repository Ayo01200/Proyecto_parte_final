document.addEventListener("DOMContentLoaded", () => {
  // 1. Número de WhatsApp del negocio (cámbialo por el número real sin el +)
  const WHATSAPP_NEGOCIO = "593999999999";

  // 2. Respaldo visual automático si todavía no colocas tus fotos en /assets/
  document.querySelectorAll(".img-producto").forEach((img) => {
    img.addEventListener("error", () => {
      const titulo = img.closest(".card")?.querySelector(".card-title")?.textContent || "El Trigo Dorado";
      const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="400" height="220">
          <rect width="100%" height="100%" fill="#F6EDE2"/>
          <rect x="12" y="12" width="376" height="196" rx="12" fill="none" stroke="#D48C2E" stroke-width="2" stroke-dasharray="6 4"/>
          <text x="50%" y="48%" dominant-baseline="middle" text-anchor="middle" fill="#5C3A21" font-family="Georgia, serif" font-size="20" font-weight="bold">${titulo}</text>
          <text x="50%" y="64%" dominant-baseline="middle" text-anchor="middle" fill="#8B5E3C" font-family="Arial, sans-serif" font-size="13">Panadería El Trigo Dorado</text>
        </svg>`;
      img.src = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
    });
  });

  // 3. Fecha mínima de entrega = hoy
  const fechaInput = document.getElementById("fechaEntrega");
  if (fechaInput) {
    const hoy = new Date().toISOString().split("T")[0];
    fechaInput.min = hoy;
    fechaInput.value = hoy;
  }

  // 4. Filtro de la tabla de precios por categoría
  const botonesFiltro = document.querySelectorAll(".btn-filtro");
  const filasTabla = document.querySelectorAll("#tablaPrecios tbody tr");

  botonesFiltro.forEach((boton) => {
    boton.addEventListener("click", () => {
      botonesFiltro.forEach((b) => b.classList.remove("active"));
      boton.classList.add("active");

      const categoria = boton.dataset.categoria;
      filasTabla.forEach((fila) => {
        const coincide = categoria === "todos" || fila.dataset.categoria === categoria;
        fila.style.display = coincide ? "" : "none";
      });
    });
  });

  // 5. Cálculo automático del total estimado
  const productoSelect = document.getElementById("productoSelect");
  const cantidadInput = document.getElementById("cantidadProducto");
  const totalEstimadoEl = document.getElementById("totalEstimado");

  function actualizarTotal() {
    const opcion = productoSelect.options[productoSelect.selectedIndex];
    const precio = parseFloat(opcion?.dataset?.precio || "0");
    const cantidad = Math.max(0, parseInt(cantidadInput.value || "0", 10));
    const total = precio * cantidad;
    totalEstimadoEl.textContent = `$${total.toFixed(2).replace(".", ",")}`;
    return total;
  }

  productoSelect.addEventListener("change", actualizarTotal);
  cantidadInput.addEventListener("input", actualizarTotal);

  // 6. Validación HTML5 y envío estructurado a WhatsApp
  const form = document.getElementById("formPedido");
  const resultado = document.getElementById("resultadoPedido");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      return;
    }

    form.classList.add("was-validated");

    const nombre = document.getElementById("nombreCliente").value.trim();
    const telefono = document.getElementById("telefonoCliente").value.trim();
    const correo = document.getElementById("correoCliente").value.trim();
    const fecha = document.getElementById("fechaEntrega").value;
    const producto = productoSelect.value;
    const cantidad = cantidadInput.value;
    const direccion = document.getElementById("direccionEntrega").value.trim();
    const notas = document.getElementById("notasPedido").value.trim() || "Ninguna";
    const total = actualizarTotal().toFixed(2);

    const mensaje =
      `Hola Panadería El Trigo Dorado, deseo realizar un pedido:%0A` +
      `• Cliente: ${encodeURIComponent(nombre)}%0A` +
      `• Teléfono: ${encodeURIComponent(telefono)}%0A` +
      `• Correo: ${encodeURIComponent(correo)}%0A` +
      `• Producto: ${encodeURIComponent(producto)}%0A` +
      `• Cantidad: ${encodeURIComponent(cantidad)}%0A` +
      `• Fecha de entrega: ${encodeURIComponent(fecha)}%0A` +
      `• Entrega / Retiro: ${encodeURIComponent(direccion)}%0A` +
      `• Notas: ${encodeURIComponent(notas)}%0A` +
      `• Total estimado: $${total} USD%0A` +
      `(Consentimiento LOPDP aceptado)`;

    const urlWhatsApp = `https://wa.me/${WHATSAPP_NEGOCIO}?text=${mensaje}`;

    resultado.classList.remove("d-none");
    resultado.innerHTML = `
      <strong>¡Pedido validado correctamente!</strong> Total estimado: <strong>$${total.replace(".", ",")}</strong>.<br>
      <a href="${urlWhatsApp}" target="_blank" rel="noopener noreferrer" class="btn btn-success btn-sm mt-2">
        <i class="bi bi-whatsapp me-1"></i>Abrir WhatsApp para confirmar envío
      </a>
    `;

    window.open(urlWhatsApp, "_blank", "noopener,noreferrer");
  });

  document.getElementById("btnLimpiar").addEventListener("click", () => {
    form.classList.remove("was-validated");
    resultado.classList.add("d-none");
    setTimeout(actualizarTotal, 10);
  });
});

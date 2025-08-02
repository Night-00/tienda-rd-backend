// ====================================================================
// CÓDIGO COMPLETO Y DEFINITIVO PARA:  static/js/script.js
// (Con la funcionalidad de Lightbox integrada y corregida)
// ====================================================================

document.addEventListener("DOMContentLoaded", () => {
  const numeroWhatsApp = "18096573871";

  // --- Referencias a los elementos del Lightbox ---
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.querySelector(".lightbox-close");
  const productGridContainers = document.querySelectorAll(".product-grid");

  /**
   * Dibuja una lista de productos en un contenedor HTML.
   */
  const mostrarProductos = (productos, container) => {
    if (!container) return;
    container.innerHTML = "";
    if (!productos || productos.length === 0) {
      container.innerHTML =
        '<p class="mensaje-vacio">No hay productos en esta sección por el momento.</p>';
      return;
    }

    productos.forEach((producto) => {
      const infoTallas =
        producto.talla && producto.talla.trim() !== ""
          ? `\n*Tallas disponibles:* ${producto.talla.trim()}`
          : "";
      const mensajeWhatsApp = encodeURIComponent(
        `¡Hola! Estoy interesado en el siguiente producto:\n\n*Producto:* ${
          producto.nombre
        }\n*ID de Referencia:* ${producto.id}\n*Precio:* $${parseFloat(
          producto.precio
        ).toFixed(2)}${infoTallas}`
      );
      const enlaceWhatsApp = `https://wa.me/${numeroWhatsApp}?text=${mensajeWhatsApp}`;

      let tallasHtml = "";
      if (producto.talla && producto.talla.trim() !== "") {
        const tallasArray = producto.talla.split(",").map((t) => t.trim());
        tallasHtml = `<div class="product-sizes"><span class="sizes-label">Tallas:</span>${tallasArray
          .map((talla) => `<span class="size-tag">${talla}</span>`)
          .join("")}</div>`;
      }

      const tarjeta = document.createElement("div");
      tarjeta.className = "product-card";
      tarjeta.innerHTML = `
                <img src="${producto.imagen}" alt="${
        producto.nombre
      }" data-title="${producto.nombre}" class="product-image-thumbnail">
                <div class="product-info">
                    <h3>${producto.nombre}</h3>
                    <p class="product-price">$${parseFloat(
                      producto.precio
                    ).toFixed(2)}</p>
                    <p class="product-ref">ID: ${producto.id}</p>
                    ${tallasHtml}
                    <a href="${enlaceWhatsApp}" class="btn-whatsapp" target="_blank">Contactar por WhatsApp</a>
                </div>
            `;
      container.appendChild(tarjeta);
    });
  };

  /**
   * Función principal que se encarga de TODO
   */
  const inicializarTienda = async () => {
    let todosLosProductos = [];
    try {
      const response = await fetch("/api/productos");
      if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
      todosLosProductos = await response.json();
      const categorias = [
        "Ropa",
        "Calzado",
        "Interiores",
        "Accesorios",
        "Cosméticos",
        "Hogar",
      ];
      const normalizarNombre = (nombre) =>
        nombre.toLowerCase().replace("é", "e");
      categorias.forEach((cat) => {
        const gridContainer = document.getElementById(
          `grid-${normalizarNombre(cat)}`
        );
        if (gridContainer) {
          const productosDeCategoria = todosLosProductos.filter(
            (p) => p.categoria === cat
          );
          mostrarProductos(productosDeCategoria, gridContainer);
        }
      });
      document.querySelectorAll(".filtros button").forEach((button) => {
        button.addEventListener("click", (e) => {
          const botonClicado = e.target;
          const categoria = botonClicado.dataset.categoria;
          const subcategoria = botonClicado.dataset.subcategoria;
          const gridContainer = document.getElementById(
            `grid-${normalizarNombre(categoria)}`
          );
          if (gridContainer) {
            const productosDeCategoria = todosLosProductos.filter(
              (p) => p.categoria === categoria
            );
            const productosFiltrados =
              subcategoria === "Todo"
                ? productosDeCategoria
                : productosDeCategoria.filter(
                    (p) => p.subcategoria === subcategoria
                  );
            mostrarProductos(productosFiltrados, gridContainer);
            botonClicado.parentElement
              .querySelectorAll("button")
              .forEach((btn) => btn.classList.remove("active"));
            botonClicado.classList.add("active");
          }
        });
      });
    } catch (error) {
      console.error("Error al inicializar la tienda:", error);
      document.querySelectorAll(".product-grid").forEach((grid) => {
        grid.innerHTML =
          '<p class="mensaje-vacio">Error al conectar con servidor.</p>';
      });
    }
  };

  // --- LÓGICA DEL LIGHTBOX (MODIFICADA) ---
  const abrirLightbox = (imgElement) => {
    if (lightbox && lightboxImg) {
      lightbox.classList.add("visible");
      lightboxImg.src = imgElement.src;
      // La línea del caption ha sido eliminada para que no se muestre el título
    }
  };

  const cerrarLightbox = () => {
    if (lightbox) lightbox.classList.remove("visible");
  };

  document.body.addEventListener("click", function (e) {
    if (
      e.target.tagName === "IMG" &&
      e.target.classList.contains("product-image-thumbnail")
    ) {
      abrirLightbox(e.target);
    }
  });

  if (lightboxClose) lightboxClose.addEventListener("click", cerrarLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) {
        cerrarLightbox();
      }
    });
  }

  inicializarTienda();
});

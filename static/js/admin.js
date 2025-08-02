// ====================================================================
// CÓDIGO COMPLETO Y DEFINITIVO PARA:  static/js/admin.js
// (Con todas las correcciones y funcionalidades)
// ====================================================================

document.addEventListener("DOMContentLoaded", () => {
  const initAdminPanel = async () => {
    // 1. VERIFICACIÓN DE SEGURIDAD
    try {
      const sessionResponse = await fetch("/api/check_session");
      if (!sessionResponse.ok) throw new Error("Error de red");
      const sessionData = await sessionResponse.json();
      if (!sessionData.logged_in) {
        window.location.href = "/login";
        return;
      }
    } catch (error) {
      console.error("Error de conexión, redirigiendo al login:", error);
      window.location.href = "/login";
      return;
    }

    // 2. REFERENCIAS A ELEMENTOS DEL HTML
    const form = document.getElementById("form-agregar-producto");
    const listaAdmin = document.getElementById("lista-productos-admin");
    const btnLogout = document.getElementById("btn-logout");
    const selectCategoria = document.getElementById("categoria");
    const selectSubcategoria = document.getElementById("subcategoria");
    const modalContainer = document.getElementById("modal-container");
    const modalTitle = document.getElementById("modal-title");
    const modalMessage = document.getElementById("modal-message");
    const modalBtnConfirm = document.getElementById("modal-btn-confirm");
    const modalBtnCancel = document.getElementById("modal-btn-cancel");
    const grupoTalla = document.getElementById("grupo-talla");

    // Mapa de subcategorías para la lógica dinámica
    const subcategoriasPorCategoria = {
      Ropa: ["Dama", "Caballero", "Niña", "Niño"],
      Calzado: ["Dama", "Caballero", "Niña", "Niño"],
      Interiores: ["Dama", "Caballero", "Niña", "Niño"],
      Accesorios: ["Dama", "Caballero", "Niña", "Niño"],
      Cosméticos: [
        "Maquillaje",
        "Cuidado de Piel",
        "Perfumes",
        "Cabello",
        "N/A",
      ],
      Hogar: ["N/A"],
    };

    const actualizarSubcategorias = () => {
      const categoria = selectCategoria.value;
      const subcategorias = subcategoriasPorCategoria[categoria] || [];
      selectSubcategoria.innerHTML = "";
      subcategorias.forEach((sub) => {
        const option = document.createElement("option");
        option.value = sub;
        option.textContent = sub;
        selectSubcategoria.appendChild(option);
      });
    };

    const actualizarCamposDinamicos = () => {
      const categoria = selectCategoria.value;
      const categoriasConTalla = ["Ropa", "Calzado", "Interiores"];
      if (grupoTalla) {
        grupoTalla.style.display = categoriasConTalla.includes(categoria)
          ? "block"
          : "none";
      }
    };

    const mostrarModal = (title, message, showCancelButton = false) => {
      return new Promise((resolve) => {
        modalTitle.textContent = title;
        modalMessage.textContent = message;
        modalBtnCancel.style.display = showCancelButton
          ? "inline-block"
          : "none";
        modalBtnConfirm.textContent = showCancelButton
          ? "Confirmar"
          : "Aceptar";
        modalContainer.classList.add("visible");
        const confirmListener = () => {
          modalContainer.classList.remove("visible");
          cleanup();
          resolve(true);
        };
        const cancelListener = () => {
          modalContainer.classList.remove("visible");
          cleanup();
          resolve(false);
        };
        const cleanup = () => {
          modalBtnConfirm.removeEventListener("click", confirmListener);
          modalBtnCancel.removeEventListener("click", cancelListener);
        };
        modalBtnConfirm.addEventListener("click", confirmListener, {
          once: true,
        });
        modalBtnCancel.addEventListener("click", cancelListener, {
          once: true,
        });
      });
    };

    const leerArchivo = (file) =>
      new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(file);
      });

    const cargarProductos = async () => {
      try {
        const res = await fetch("/api/productos");
        if (!res.ok)
          throw new Error("No se pudo obtener la lista de productos");
        const productos = await res.json();
        listaAdmin.innerHTML = "";
        if (productos.length === 0) {
          listaAdmin.innerHTML = "<p>No hay productos en la base de datos.</p>";
          return;
        }
        productos.forEach((p, index) => {
          const item = document.createElement("div");
          item.className = "admin-product-item";
          item.innerHTML = `
                        <span class="product-id">ID: ${p.id}</span>
                        <span class="product-name">${p.nombre}</span>
                        <span class="product-price">$${p.precio.toFixed(
                          2
                        )}</span>
                        <button class="btn-delete" data-id="${
                          p.id
                        }">Eliminar</button>
                    `;
          listaAdmin.appendChild(item);
          setTimeout(() => item.classList.add("visible"), index * 50);
        });
      } catch (e) {
        console.error("Error al cargar productos en el panel:", e);
        listaAdmin.innerHTML = "<p>Error al cargar la lista de productos.</p>";
      }
    };

    // 3. LÓGICA DE EVENTOS
    selectCategoria.addEventListener("change", () => {
      actualizarSubcategorias();
      actualizarCamposDinamicos();
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const file = document.getElementById("imagen").files[0];
      if (!file) {
        await mostrarModal("Error", "Por favor, selecciona una imagen.");
        return;
      }
      const producto = {
        nombre: document.getElementById("nombre").value,
        precio: parseFloat(document.getElementById("precio").value),
        categoria: selectCategoria.value,
        subcategoria: selectSubcategoria.value,
        talla: document.getElementById("talla")
          ? document.getElementById("talla").value
          : "",
        imagen: await leerArchivo(file),
      };
      const response = await fetch("/api/productos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(producto),
      });
      if (response.ok) {
        form.reset();
        actualizarSubcategorias();
        actualizarCamposDinamicos();
        document.getElementById("file-name").textContent =
          "Ningún archivo seleccionado";
        cargarProductos();
      } else {
        const errorData = await response.json();
        await mostrarModal(
          "Error del Servidor",
          errorData.message || "Error desconocido."
        );
      }
    });

    listaAdmin.addEventListener("click", async (e) => {
      if (e.target && e.target.classList.contains("btn-delete")) {
        const id = e.target.dataset.id;
        const confirmado = await mostrarModal(
          "Confirmar Eliminación",
          `¿Estás seguro de que quieres borrar el producto con ID ${id}?`,
          true
        );
        if (confirmado) {
          const itemParaBorrar = e.target.closest(".admin-product-item");
          itemParaBorrar.classList.remove("visible");
          setTimeout(async () => {
            try {
              const response = await fetch(`/api/productos/${id}`, {
                method: "DELETE",
              });
              if (response.ok) {
                itemParaBorrar.remove();
                if (listaAdmin.children.length === 0) {
                  listaAdmin.innerHTML =
                    "<p>No hay productos en la base de datos.</p>";
                }
              } else {
                await mostrarModal(
                  "Error",
                  "El servidor no pudo eliminar el producto."
                );
                itemParaBorrar.classList.add("visible");
              }
            } catch (error) {
              console.error("Error en fetch DELETE:", error);
              await mostrarModal(
                "Error",
                "Fallo de conexión al intentar eliminar."
              );
              itemParaBorrar.classList.add("visible");
            }
          }, 400);
        }
      }
    });

    btnLogout.addEventListener("click", async () => {
      await fetch("/api/logout", { method: "POST" });
      window.location.href = "/login";
    });

    document.getElementById("imagen").addEventListener("change", (e) => {
      if (e.target.files.length > 0) {
        document.getElementById("file-name").textContent =
          e.target.files[0].name;
      }
    });

    // 4. Carga Inicial
    actualizarSubcategorias();
    actualizarCamposDinamicos();
    cargarProductos();
  };

  initAdminPanel();
});

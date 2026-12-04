const API_URL = "https://passionate-learning-production-da1094b6.up.railway.app";
let productosActuales = [];

const loginSection = document.getElementById("loginSection");
const appSection = document.getElementById("appSection");
const estadoSesion = document.getElementById("estadoSesion");
const tablaProductos = document.getElementById("tablaProductos");
const contadorProductos = document.getElementById("contadorProductos");
const productoForm = document.getElementById("productoForm");
const mensaje = document.getElementById("mensaje");

document.getElementById("loginForm").addEventListener("submit", iniciarSesion);
productoForm.addEventListener("submit", guardarProducto);
document.getElementById("btnRecargar").addEventListener("click", cargarProductos);
document.getElementById("btnCerrarSesion").addEventListener("click", cerrarSesion);
document.getElementById("btnCancelarEdicion").addEventListener("click", cancelarEdicion);
document.getElementById("btnLimpiarFiltros").addEventListener("click", cargarProductos);
document.getElementById("buscarIdForm").addEventListener("submit", buscarPorId);
document.getElementById("precioForm").addEventListener("submit", filtrarPorPrecio);
document.getElementById("variadoForm").addEventListener("submit", filtroCombinado);

verificarSesion();

function verificarSesion() {
    if (localStorage.getItem("token")) {
        mostrarAplicacion();
        cargarProductos();
    } else {
        loginSection.classList.remove("oculto");
        appSection.classList.add("oculto");
        estadoSesion.textContent = "Sin sesión";
    }
}

async function iniciarSesion(event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    try {
        const respuesta = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
        "Content-Type": "application/json"
    },
    body: JSON.stringify({ username, password })
    });

    if (!respuesta.ok) {
    throw new Error("Credenciales no válidas.");
    }

    const data = await respuesta.json();
    const token = data.token;

    if (!token) {
    throw new Error("El backend no devolvió un token.");
    }

    localStorage.setItem("token", token);
        mostrarAplicacion();
        mostrarMensaje("Sesión iniciada correctamente.", "exito");
        cargarProductos();
    } catch (error) {
        localStorage.removeItem("token");
        mostrarMensaje(error.message, "error");
    }
}

function mostrarAplicacion() {
    loginSection.classList.add("oculto");
    appSection.classList.remove("oculto");
    estadoSesion.textContent = "Sesión activa";
}

function cerrarSesion() {
    localStorage.removeItem("token");
    productosActuales = [];
    cancelarEdicion();
    verificarSesion();
    mostrarMensaje("Sesión cerrada.", "exito");
}

async function apiFetch(ruta, opciones = {}) {
    const token = localStorage.getItem("token");

    const respuesta = await fetch(`${API_URL}${ruta}`, {
        ...opciones,
        headers: {
            ...(opciones.body ? { "Content-Type": "application/json" } : {}),
            Authorization: `Bearer ${token}`,
            ...(opciones.headers || {})
        }
    });

    if (respuesta.status === 401 || respuesta.status === 403) {
        cerrarSesion();
        throw new Error("Tu sesión no es válida. Inicia sesión nuevamente.");
    }

    if (!respuesta.ok) {
        let detalle = "Ocurrió un error al procesar la solicitud.";

        try {
            const cuerpo = await respuesta.json();
            detalle = cuerpo.message || cuerpo.error || JSON.stringify(cuerpo);
        } catch {
            const texto = await respuesta.text();
            if (texto) detalle = texto;
        }

        throw new Error(detalle);
    }

    if (respuesta.status === 204) {
        return null;
    }

    return respuesta.json();
}

async function cargarProductos() {
    try {
        const productos = await apiFetch("/api/producto");
        renderizarProductos(productos);
    } catch (error) {
        mostrarMensaje(error.message, "error");
    }
}

function renderizarProductos(productos) {
    productosActuales = Array.isArray(productos) ? productos : [productos];
    contadorProductos.textContent = `${productosActuales.length} registro(s)`;

    if (productosActuales.length === 0) {
        tablaProductos.innerHTML = `
            <tr>
                <td colspan="7" class="vacio">No se encontraron productos.</td>
            </tr>
        `;
        return;
    }

    tablaProductos.innerHTML = productosActuales.map(producto => `
        <tr>
            <td>${producto.id}</td>
            <td>${escaparHtml(producto.nombre)}</td>
            <td>${escaparHtml(producto.marca)}</td>
            <td>${formatearPrecio(producto.precioCompra)}</td>
            <td>${formatearPrecio(producto.precioVenta)}</td>
            <td>${producto.stock}</td>
            <td>
                <div class="acciones-tabla">
                    <button type="button" class="secundario" onclick="editarProducto(${producto.id})">
                        Editar
                    </button>
                    <button type="button" class="peligro" onclick="eliminarProducto(${producto.id})">
                        Eliminar
                    </button>
                </div>
            </td>
        </tr>
    `).join("");
}

async function guardarProducto(event) {
    event.preventDefault();

    const id = document.getElementById("productoId").value;
    const producto = {
        nombre: document.getElementById("nombre").value.trim(),
        marca: document.getElementById("marca").value.trim(),
        precioCompra: Number(document.getElementById("precioCompra").value),
        precioVenta: Number(document.getElementById("precioVenta").value),
        stock: Number(document.getElementById("stock").value)
    };

    try {
        if (id) {
            await apiFetch(`/api/producto/${id}`, {
                method: "PUT",
                body: JSON.stringify(producto)
            });
            mostrarMensaje("Producto actualizado correctamente.", "exito");
        } else {
            await apiFetch("/api/producto", {
                method: "POST",
                body: JSON.stringify(producto)
            });
            mostrarMensaje("Producto creado correctamente.", "exito");
        }

        cancelarEdicion();
        cargarProductos();
    } catch (error) {
        mostrarMensaje(error.message, "error");
    }
}

async function editarProducto(id) {
    try {
        const producto = await apiFetch(`/api/producto/${id}`);

        document.getElementById("productoId").value = producto.id;
        document.getElementById("nombre").value = producto.nombre;
        document.getElementById("marca").value = producto.marca;
        document.getElementById("precioCompra").value = producto.precioCompra;
        document.getElementById("precioVenta").value = producto.precioVenta;
        document.getElementById("stock").value = producto.stock;

        document.getElementById("tituloFormulario").textContent = `Editar producto #${producto.id}`;
        document.getElementById("btnGuardar").textContent = "Actualizar producto";
        document.getElementById("btnCancelarEdicion").classList.remove("oculto");

        window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
        mostrarMensaje(error.message, "error");
    }
}

function cancelarEdicion() {
    productoForm.reset();
    document.getElementById("productoId").value = "";
    document.getElementById("tituloFormulario").textContent = "Crear producto";
    document.getElementById("btnGuardar").textContent = "Crear producto";
    document.getElementById("btnCancelarEdicion").classList.add("oculto");
}

async function eliminarProducto(id) {
    if (!confirm(`¿Deseas eliminar el producto con ID ${id}?`)) {
        return;
    }

    try {
        await apiFetch(`/api/producto/${id}`, { method: "DELETE" });
        mostrarMensaje("Producto eliminado correctamente.", "exito");
        cargarProductos();
    } catch (error) {
        mostrarMensaje(error.message, "error");
    }
}

async function buscarPorId(event) {
    event.preventDefault();

    try {
        const id = document.getElementById("buscarId").value;
        const producto = await apiFetch(`/api/producto/${id}`);
        renderizarProductos([producto]);
    } catch (error) {
        mostrarMensaje(error.message, "error");
    }
}

async function filtrarPorPrecio(event) {
    event.preventDefault();

    try {
        const precio = document.getElementById("precioFiltro").value;
        const productos = await apiFetch(`/api/producto/precioCompra?precio=${encodeURIComponent(precio)}`);
        renderizarProductos(productos);
    } catch (error) {
        mostrarMensaje(error.message, "error");
    }
}

async function filtroCombinado(event) {
    event.preventDefault();

    try {
        const parametros = new URLSearchParams({
            nombre: document.getElementById("filtroNombre").value.trim(),
            marca: document.getElementById("filtroMarca").value.trim(),
            precioVenta: document.getElementById("filtroPrecioVenta").value
        });

        const productos = await apiFetch(`/api/producto/filtroVariado?${parametros}`);
        renderizarProductos(productos);
    } catch (error) {
        mostrarMensaje(error.message, "error");
    }
}

function formatearPrecio(valor) {
    return new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0
    }).format(valor);
}

function escaparHtml(valor) {
    const elemento = document.createElement("div");
    elemento.textContent = valor ?? "";
    return elemento.innerHTML;
}

let temporizadorMensaje;

function mostrarMensaje(texto, tipo = "") {
    clearTimeout(temporizadorMensaje);
    mensaje.textContent = texto;
    mensaje.className = `mensaje ${tipo}`;

    temporizadorMensaje = setTimeout(() => {
        mensaje.className = "mensaje oculto";
    }, 4500);
}
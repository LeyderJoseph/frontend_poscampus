/**
@GetMapping("/api/detalle/{id}")
@GetMapping("/api/detalle/producto/id")
@PostMapping("/api/detalle")
@PutMapping("/api/detalle/{id}")
@DeleteMapping("/api/detalle/{id}")
 */

//Funcion base para no repetir codigo:
function apiFetch(url, options = {}) {

    const token = localStorage.getItem("token");

    if (!token) {
        alert("Debes iniciar sesión");
        return Promise.reject("No token");
    }

    return fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token,
            ...options.headers
        }
    })
    .then(response => {

        if (response.status === 401) {
            localStorage.removeItem("token");
            throw new Error("Sesión expirada");
        }

        if (!response.ok) {
            throw new Error("Error en la petición");
        }

        return response.json();
    });
}


//@GetMapping("/api/detalle/{id}")
function getProductoId(id) {

    apiFetch(`http://localhost:8080/api/producto/${id}`)
        .then(data => {
            console.log(data);
            alert(JSON.stringify(data, null, 2));
        })
        .catch(error => alert(error));
}

//@GetMapping("/api/detalle");
function listar() {

    apiFetch(`http://localhost:8080/api/producto`)
        .then(data => {
            console.log(data);
            alert(JSON.stringify(data, null, 2));
        })
        .catch(error => alert(error));
}

//@PostMapping("/api/producto")
function crearProducto(nombre, marca, stock,precioCompra, precioVenta) {

    const nuevoProducto = {
        nombre: nombre,
        marca: marca,
        stock: stock,
        precioCompra: precioCompra,
        precioVenta: precioVenta
    };

    apiFetch("https://passionate-learning-production-da1094b6.up.railway.app/api/producto", {
        method: "POST",
        body: JSON.stringify(nuevoProducto)
    })
    .then(data => {
        alert("Creado correctamente: \n"+JSON.stringify(data, null, 2));
        console.log(data);
    })
    .catch(error => alert(error));
}

//@PutMapping("/api/producto/{id}")
function actualizarProducto(id,nombre, marca, stock,precioCompra, precioVenta) {
    alert("ENTRA");
    const datosActualizados = {
        nombre: nombre,
        marca: marca,
        stock: stock,
        precioCompra: precioCompra,
        precioVenta: precioVenta
    };

    apiFetch(`https://passionate-learning-production-da1094b6.up.railway.app/api/producto/${id}`, {
        method: "PUT",
        body: JSON.stringify(datosActualizados)
    })
    .then(data => {
        alert("Actualizado correctamente\n"+JSON.stringify(data, null, 2));
        console.log(data);
    })
    .catch(error => alert(error));
}

//@DeleteMapping("/api/producto/{id}")
function eliminarProfesion(id) {

    apiFetch(`https://passionate-learning-production-da1094b6.up.railway.app/api/producto/${id}`, {
        method: "DELETE"
    })
    .then(() => {
        alert("Eliminado correctamente");
    })
    .catch(error => alert(error));
}


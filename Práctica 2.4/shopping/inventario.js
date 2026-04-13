class Producto {
    constructor(nombre, cantidad, precio, imagen) {
        this.nombre = nombre;
        this.cantidad = cantidad;
        this.precio = precio;
        this.imagen = imagen;
    }

    get subtotal() {
        return this.cantidad * this.precio;
    }

    set cambiarPrecio(nuevoPrecio) {
        if (nuevoPrecio >= 0) {
            this.precio = nuevoPrecio;
        } else {
            alert("El precio no puede ser negativo.");
        }
    }

    set cambiarCantidad(nuevaCantidad) {
        if (nuevaCantidad >= 0) {
            this.cantidad = nuevaCantidad;
        } else {
            alert("La cantidad no puede ser negativa.");
        }
    }
}

class ItemCarrito {
    constructor(nombre, cantidad, precio) {
        this.nombre = nombre;
        this.cantidad = cantidad;
        this.precio = precio;
    }
    get subtotal() {
        return this.cantidad * this.precio;
    }
}

let datosInventario = JSON.parse(localStorage.getItem("productos")) || [];
let productos = datosInventario.map(p => new Producto(p.nombre, p.cantidad, p.precio, p.imagen));

let datosCarrito = JSON.parse(localStorage.getItem("carrito")) || [];
let carrito = datosCarrito.map(c => new ItemCarrito(c.nombre, c.cantidad, c.precio));

function guardar() {
    localStorage.setItem("productos", JSON.stringify(productos));
}

function agregarProducto() {
    let nombre = document.getElementById("nombre").value;
    let cantidad = parseInt(document.getElementById("cantidad").value);
    let precio = parseFloat(document.getElementById("precio").value);
    let imagen = document.getElementById("imagen").value;

    if (!nombre || isNaN(cantidad) || isNaN(precio)) {
        alert("Por favor, llena los campos numéricos y el nombre correctamente.");
        return;
    }

    productos.push(new Producto(nombre, cantidad, precio, imagen));
    guardar();
    mostrar();
}

function eliminarProducto(index) {
    let confirmacion = confirm(`¿Estás seguro de que deseas eliminar "${productos[index].nombre}" del inventario?`);
    if (confirmacion) {
        productos.splice(index, 1); 
        guardar();
        mostrar();
    }
}

function editarProducto(index) {
    let productoActual = productos[index];
    
    let nuevoPrecio = parseFloat(prompt(`Ingresa el nuevo PRECIO para ${productoActual.nombre}:`, productoActual.precio));
    let nuevaCantidad = parseInt(prompt(`Ingresa el nuevo STOCK para ${productoActual.nombre}:`, productoActual.cantidad));

    if (!isNaN(nuevoPrecio) && !isNaN(nuevaCantidad)) {
        productoActual.cambiarPrecio = nuevoPrecio;
        productoActual.cambiarCantidad = nuevaCantidad;
        guardar();
        mostrar();
        alert(`✅ Datos de ${productoActual.nombre} actualizados correctamente.`);
    } else {
        alert("❌ Error: Datos inválidos. Operación cancelada.");
    }
}

function mostrar() {
    let lista = document.getElementById("lista");
    lista.innerHTML = "";

    productos.forEach((p, index) => {
        let controlesVenta = p.cantidad > 0
            ? `<input type="number" id="cant-compra-${index}" min="1" max="${p.cantidad}" placeholder="Cant." style="width: 60px;">
               <button onclick="agregarAlCarrito(${index})">🛒 Agregar al Carrito</button>`
            : `<strong style="color: red;">Agotado</strong>`;
        lista.innerHTML += `
            <li style="margin-bottom: 15px;">
                <strong>${p.nombre}</strong> - Stock Disponible: ${p.cantidad} - Precio: $${p.precio.toFixed(2)}
                <br>
                ${controlesVenta}
                <br>
                <img src="${p.imagen}" width="50" style="margin-top: 5px;" alt="${p.nombre}">
                
                <div style="margin-top: 15px; display: flex; gap: 5px; width: 100%;">
                    <button onclick="editarProducto(${index})" style="background-color: #3498db; padding: 5px; font-size: 12px;">✏️ Editar</button>
                    <button onclick="eliminarProducto(${index})" style="background-color: #e74c3c; padding: 5px; font-size: 12px;">🗑️ Eliminar</button>
                </div>
            </li>
        `;
    });
}

function guardarCarrito() {
    localStorage.setItem("carrito", JSON.stringify(carrito));
}

function agregarAlCarrito(index) {
    let producto = productos[index]; 
    let inputCantidad = document.getElementById(`cant-compra-${index}`);
    let cantidadAComprar = parseInt(inputCantidad.value);

    if (isNaN(cantidadAComprar) || cantidadAComprar <= 0) {
        alert("Ingresa una cantidad válida para comprar.");
        return;
    }
    if (cantidadAComprar > producto.cantidad) {
        alert("No hay suficiente stock en el inventario.");
        return;
    }

    producto.cantidad -= cantidadAComprar;
    guardar();
    mostrar();

    let itemExistente = carrito.find(item => item.nombre === producto.nombre);

    if (itemExistente) {
        itemExistente.cantidad += cantidadAComprar;
    } else {
        carrito.push(new ItemCarrito(producto.nombre, cantidadAComprar, producto.precio));
    }

    guardarCarrito();
    mostrarCarrito();
}

function mostrarCarrito() {
    let listaCarrito = document.getElementById("lista-carrito");
    let etiquetaTotal = document.getElementById("total-carrito");

    listaCarrito.innerHTML = "";
    let totalAcumulado = 0;

    carrito.forEach((item) => {
        totalAcumulado += item.subtotal; 

        listaCarrito.innerHTML += `
            <li>
             <span>${item.cantidad}x ${item.nombre}</span> <strong>$${item.subtotal.toFixed(2)}</strong>
            </li>
        `;
    });

    etiquetaTotal.innerText = `Total: $${totalAcumulado.toFixed(2)}`;
}

function imprimir() {
    window.print();
}

mostrar();
mostrarCarrito();
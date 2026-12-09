// Obtener el paquete seleccionado desde la URL
const parametros = new URLSearchParams(window.location.search);
const paqueteURL = parametros.get("paquete");

// Obtener elementos del formulario
const formulario = document.getElementById("formCotizacion");
const campoPaquete = document.getElementById("paquete");
const fotosExtra = document.getElementById("fotosExtra");

// Elementos del resumen
const resumenPaquete = document.getElementById("resumenPaquete");
const precioPaquete = document.getElementById("precioPaquete");
const precioExtra = document.getElementById("precioExtra");
const total = document.getElementById("total");

// Precios de los paquetes
const precios = {
    Basico: 150,
    Estandar: 250,
    Premium: 450
};

// Nombres de los paquetes
const nombres = {
    Basico: "Básico",
    Estandar: "Estándar",
    Premium: "Premium"
};

// Precio de las fotografías adicionales
const precioFotografiasExtra = 100;

// Seleccionar automáticamente el paquete de la URL
if (paqueteURL && precios[paqueteURL]) {
    campoPaquete.value = paqueteURL;
}

// Actualizar el resumen
function actualizarResumen() {
    const paquete = campoPaquete.value;

    const precio = precios[paquete] || 0;
    const extra = fotosExtra.checked ? precioFotografiasExtra : 0;

    const cantidadTotal = precio + extra;

    resumenPaquete.textContent = nombres[paquete] || "No seleccionado";
    precioPaquete.textContent = "$" + precio + " MXN";
    precioExtra.textContent = "$" + extra + " MXN";
    total.textContent = "$" + cantidadTotal + " MXN";
}

// Eventos para actualizar el resumen
campoPaquete.addEventListener("change", actualizarResumen);
fotosExtra.addEventListener("change", actualizarResumen);

// Mostrar resumen inicial
actualizarResumen();

// Validar y enviar el formulario
formulario.addEventListener("submit", async function(evento) {
    evento.preventDefault();

    const nombre = document.getElementById("nombre").value.trim();
    const correo = document.getElementById("correo").value.trim();
    const telefono = document.getElementById("telefono").value.trim();
    const fecha = document.getElementById("fecha").value;
    const tipo = document.getElementById("tipoFoto").value;
    const paquete = campoPaquete.value;

    // Validar campos obligatorios
    if (!nombre || !correo || !telefono || !fecha || !paquete || !tipo) {
        alert("Por favor, completa todos los campos obligatorios.");
        return;
    }

    // Validar correo
    const expresionCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!expresionCorreo.test(correo)) {
        alert("Ingresa un correo electrónico válido.");
        return;
    }

    // Validar fecha
    const hoy = new Date();
    const anio = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, "0");
    const dia = String(hoy.getDate()).padStart(2, "0");

    const fechaActual = `${anio}-${mes}-${dia}`;

    if (fecha < fechaActual) {
        alert("Selecciona una fecha igual o posterior a hoy.");
        return;
    }

    // Enviar los datos a PHP sin abandonar la página
    try {
        const respuesta = await fetch(formulario.action, {
            method: "POST",
            body: new FormData(formulario)
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok || !resultado.success) {
            alert(resultado.message || "No fue posible enviar tu solicitud.");
            return;
        }

        // Mostrar confirmación
        alert(resultado.message);

        // Limpiar los campos
        formulario.reset();

        // Actualizar el resumen después de limpiar
        actualizarResumen();

    } catch (error) {
        alert("Ocurrió un error al enviar tu solicitud. Inténtalo nuevamente.");
    }
});

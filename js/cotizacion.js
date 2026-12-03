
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

// Función para actualizar el resumen
function actualizarResumen() {

    const paquete = campoPaquete.value;

    let precio = precios[paquete] || 0;
    let extra = fotosExtra.checked ? precioFotografiasExtra : 0;

    let cantidadTotal = precio + extra;

    // Actualizar los datos en pantalla
    resumenPaquete.textContent = nombres[paquete] || "No seleccionado";

    precioPaquete.textContent = "$" + precio + " MXN";

    precioExtra.textContent = "$" + extra + " MXN";

    total.textContent = "$" + cantidadTotal + " MXN";
}

// Actualizar cuando cambie el paquete
campoPaquete.addEventListener("change", actualizarResumen);

// Actualizar cuando se seleccionen fotografías adicionales
fotosExtra.addEventListener("change", actualizarResumen);

// Mostrar el resumen al abrir la página
actualizarResumen();

// Validar cuando se envíe el formulario
formulario.addEventListener("submit", function(evento) {

    evento.preventDefault();

    // Obtener los datos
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
    hoy.setHours(0, 0, 0, 0);

    const fechaElegida = new Date(fecha + "T00:00:00");

    if (fechaElegida < hoy) {
        alert("Selecciona una fecha igual o posterior a hoy.");
        return;
    }

    // Confirmación de solicitud
    alert(
        "¡Tu solicitud de cotización fue validada correctamente, " +
        nombre +
        "!\n\n" +
        "Paquete: " + nombres[paquete] +
        "\nTotal estimado: " + total.textContent
    );

    formulario.reset();

    // Actualizar resumen después de limpiar el formulario
    actualizarResumen();
});


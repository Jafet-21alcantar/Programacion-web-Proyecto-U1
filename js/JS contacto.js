const formulario = document.querySelector('.formulario-contacto');

const nombre = document.querySelector('#nombre');
const telefono = document.querySelector('#telefono');
const email = document.querySelector('#correo');
const mensaje = document.querySelector('#mensaje');

// Validar el formulario antes de enviarlo
formulario.addEventListener('submit', function(evento) {

    evento.preventDefault();

    const datos = {
        nombre: nombre.value.trim(),
        telefono: telefono.value.trim(),
        email: email.value.trim(),
        mensaje: mensaje.value.trim()
    };

    // Validar campos obligatorios
    if (
        datos.nombre === '' ||
        datos.email === '' ||
        datos.mensaje === ''
    ) {
        mostrarError('Completa todos los campos obligatorios.');
        return;
    }

    // Validar correo
    const expresionCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!expresionCorreo.test(datos.email)) {
        mostrarError('Ingresa un correo electrónico válido.');
        return;
    }

    // Permitir el envío real hacia PHP
    formulario.submit();

});

function mostrarError(mensaje) {

    const alertaAnterior = formulario.querySelector('.error');

    if (alertaAnterior) {
        alertaAnterior.remove();
    }

    const error = document.createElement('p');

    error.textContent = mensaje;
    error.classList.add('error');

    formulario.appendChild(error);

}

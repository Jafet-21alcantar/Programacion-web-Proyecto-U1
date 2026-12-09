const formulario = document.querySelector('.formulario-contacto');

const nombre = document.querySelector('#nombre');
const telefono = document.querySelector('#telefono');
const email = document.querySelector('#correo');
const mensaje = document.querySelector('#mensaje');

formulario.addEventListener('submit', async function(evento) {
    evento.preventDefault();

    const datos = {
        nombre: nombre.value.trim(),
        telefono: telefono.value.trim(),
        email: email.value.trim(),
        mensaje: mensaje.value.trim()
    };

    if (datos.nombre === '' || datos.email === '' || datos.mensaje === '') {
        mostrarError('Completa todos los campos obligatorios.');
        return;
    }

    const expresionCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!expresionCorreo.test(datos.email)) {
        mostrarError('Ingresa un correo electrónico válido.');
        return;
    }

    try {
        const respuesta = await fetch(formulario.action, {
            method: 'POST',
            body: new FormData(formulario)
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok || !resultado.success) {
            mostrarError(resultado.message || 'No fue posible enviar tu mensaje.');
            return;
        }

        alert(resultado.message);
        formulario.reset();

        const alertaAnterior = formulario.querySelector('.error');
        if (alertaAnterior) alertaAnterior.remove();

    } catch (error) {
        mostrarError('Ocurrió un error al enviar el mensaje. Inténtalo nuevamente.');
    }
});

function mostrarError(mensaje) {
    const alertaAnterior = formulario.querySelector('.error');

    if (alertaAnterior) alertaAnterior.remove();

    const error = document.createElement('p');
    error.textContent = mensaje;
    error.classList.add('error');

    formulario.appendChild(error);
}

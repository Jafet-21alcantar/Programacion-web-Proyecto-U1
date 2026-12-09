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

    if (
        datos.nombre === '' ||
        datos.email === '' ||
        datos.mensaje === ''
    ) {
        mostrarError('Completa todos los campos obligatorios.');
        return;
    }

    const expresionCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!expresionCorreo.test(datos.email)) {
        mostrarError('Ingresa un correo electrónico válido.');
        return;
    }

    quitarError();

    const boton = formulario.querySelector('[type="submit"]');
    boton.disabled = true;

    try {

        const respuesta = await fetch(formulario.action, {
            method: 'POST',
            body: new FormData(formulario)
        });

        const resultado = await respuesta.json();

        if (resultado.ok) {
            alert(resultado.mensaje);
            formulario.reset();
        } else {
            mostrarError(resultado.mensaje);
        }

    } catch (error) {
        mostrarError('No se pudo conectar con el servidor.');
    } finally {
        boton.disabled = false;
    }

});

function quitarError() {

    const alertaAnterior = formulario.querySelector('.error');

    if (alertaAnterior) {
        alertaAnterior.remove();
    }

}

function mostrarError(mensaje) {

    quitarError();

    const error = document.createElement('p');

    error.textContent = mensaje;
    error.classList.add('error');

    formulario.appendChild(error);

}
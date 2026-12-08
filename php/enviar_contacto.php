<?php

require_once __DIR__ . '/conexion_mail.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    exit('Método no permitido.');
}

// Recibir los datos del formulario
$nombre = trim($_POST['nombre'] ?? '');
$correo = trim($_POST['correo'] ?? '');
$telefono = trim($_POST['telefono'] ?? '');
$mensaje = trim($_POST['mensaje'] ?? '');

// Validar campos obligatorios
if ($nombre === '' || $correo === '' || $mensaje === '') {
    exit('Por favor, completa los campos obligatorios.');
}

// Validar correo electrónico
if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) {
    exit('El correo electrónico no es válido.');
}

try {

    $mail = crearCorreo();

    // Responder directamente al correo del cliente
    $mail->addReplyTo($correo, $nombre);

    // Configurar el mensaje
    $mail->isHTML(true);
    $mail->Subject = 'Nuevo mensaje desde Contactanos - Immersive Lens';

    $mail->Body = "
        <h2>Nuevo mensaje de contacto</h2>
        <p><strong>Nombre:</strong> " . htmlspecialchars($nombre) . "</p>
        <p><strong>Correo:</strong> " . htmlspecialchars($correo) . "</p>
        <p><strong>Teléfono:</strong> " . htmlspecialchars($telefono) . "</p>
        <p><strong>Mensaje:</strong><br>" . nl2br(htmlspecialchars($mensaje)) . "</p>
    ";

    $mail->AltBody =
        "Nombre: $nombre\n" .
        "Correo: $correo\n" .
        "Teléfono: $telefono\n" .
        "Mensaje: $mensaje";

    // Enviar correo
    $mail->send();

    echo "¡Tu mensaje se envió correctamente!";

} catch (Throwable $e) {

    error_log('Error al enviar contacto: ' . $e->getMessage());

    if (isset($mail)) {
        error_log('PHPMailer ErrorInfo: ' . $mail->ErrorInfo);
    }

    http_response_code(500);
    echo "No fue posible enviar tu mensaje. Revisa el registro de errores.";
}

<?php

require_once __DIR__ . '/conexion_mail.php';

header('Content-Type: application/json; charset=utf-8');

function responder($ok, $mensaje, $codigo = 200)
{
    http_response_code($codigo);
    echo json_encode(['ok' => $ok, 'mensaje' => $mensaje]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responder(false, 'Método no permitido.', 405);
}

$nombre = trim($_POST['nombre'] ?? '');
$correo = trim($_POST['correo'] ?? '');
$telefono = trim($_POST['telefono'] ?? '');
$mensaje = trim($_POST['mensaje'] ?? '');

if ($nombre === '' || $correo === '' || $mensaje === '') {
    responder(false, 'Por favor, completa los campos obligatorios.', 400);
}

if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) {
    responder(false, 'El correo electrónico no es válido.', 400);
}

try {

    $mail = crearCorreo();

    $mail->addReplyTo($correo, $nombre);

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

    $mail->send();

    responder(true, '¡Tu mensaje se envió correctamente!');

} catch (Throwable $e) {

    error_log('Error al enviar contacto: ' . $e->getMessage());

    if (isset($mail)) {
        error_log('PHPMailer ErrorInfo: ' . $mail->ErrorInfo);
    }

    responder(false, 'No fue posible enviar tu mensaje. Inténtalo de nuevo más tarde.', 500);
}

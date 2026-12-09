<?php
require_once __DIR__ . '/conexion_mail.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método no permitido.']);
    exit;
}

$nombre = trim($_POST['nombre'] ?? '');
$correo = trim($_POST['correo'] ?? '');
$telefono = trim($_POST['telefono'] ?? '');
$mensaje = trim($_POST['mensaje'] ?? '');

if ($nombre === '' || $correo === '' || $mensaje === '') {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Completa los campos obligatorios.']);
    exit;
}

if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'El correo electrónico no es válido.']);
    exit;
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

    $mail->AltBody = "Nombre: $nombre\nCorreo: $correo\nTeléfono: $telefono\nMensaje: $mensaje";

    $mail->send();

    echo json_encode([
        'success' => true,
        'message' => '¡Tu mensaje se envió correctamente!'
    ]);

} catch (Throwable $e) {
    error_log('Error al enviar contacto: ' . $e->getMessage());

    if (isset($mail)) {
        error_log('PHPMailer ErrorInfo: ' . $mail->ErrorInfo);
    }

    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'No fue posible enviar tu mensaje. Inténtalo nuevamente.'
    ]);
}

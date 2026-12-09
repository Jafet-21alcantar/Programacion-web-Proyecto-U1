<?php
require_once __DIR__ . '/conexion_mail.php';

header('Content-Type: application/json; charset=utf-8');

function responder($success, $message, $status = 200) {
    http_response_code($status);
    echo json_encode([
        'success' => $success,
        'message' => $message
    ]);
    exit;
}

// Comprobar que la solicitud sea POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responder(false, 'Método no permitido.', 405);
}

// Recibir los datos del formulario
$nombre = trim($_POST['nombre'] ?? '');
$correo = trim($_POST['correo'] ?? '');
$telefono = trim($_POST['telefono'] ?? '');
$fecha = trim($_POST['fecha'] ?? '');
$tipoFoto = trim($_POST['tipoFoto'] ?? '');
$paquete = trim($_POST['paquete'] ?? '');
$fotosExtra = isset($_POST['fotosExtra']);
$comentarios = trim($_POST['comentarios'] ?? '');

// Validar campos obligatorios
if ($nombre === '' || $correo === '' || $telefono === '' || $fecha === '' || $tipoFoto === '' || $paquete === '') {
    responder(false, 'Por favor, completa todos los campos obligatorios.', 400);
}

// Validar correo
if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) {
    responder(false, 'El correo electrónico no es válido.', 400);
}

// Definir precios
$precios = [
    'Basico' => 150,
    'Estandar' => 250,
    'Premium' => 450
];

$nombres = [
    'Basico' => 'Básico',
    'Estandar' => 'Estándar',
    'Premium' => 'Premium'
];

// Comprobar paquete
if (!isset($precios[$paquete])) {
    responder(false, 'El paquete seleccionado no es válido.', 400);
}

// Calcular precios en el servidor
$precioPaquete = $precios[$paquete];
$precioExtra = $fotosExtra ? 100 : 0;
$total = $precioPaquete + $precioExtra;

// Validar fecha
$fechaObjeto = DateTime::createFromFormat('!Y-m-d', $fecha);

if (!$fechaObjeto || $fechaObjeto->format('Y-m-d') !== $fecha) {
    responder(false, 'La fecha seleccionada no es válida.', 400);
}

$hoy = new DateTime('today');

if ($fechaObjeto < $hoy) {
    responder(false, 'La fecha debe ser igual o posterior a hoy.', 400);
}

// Preparar y enviar correo
try {
    $mail = crearCorreo();

    $mail->addReplyTo($correo, $nombre);
    $mail->isHTML(true);
    $mail->Subject = 'Nueva solicitud de cotización - Immersive Lens';

    $mail->Body = "
        <h2>Nueva solicitud de cotización</h2>

        <h3>Datos del cliente</h3>
        <p><strong>Nombre:</strong> " . htmlspecialchars($nombre, ENT_QUOTES, 'UTF-8') . "</p>
        <p><strong>Correo:</strong> " . htmlspecialchars($correo, ENT_QUOTES, 'UTF-8') . "</p>
        <p><strong>Teléfono:</strong> " . htmlspecialchars($telefono, ENT_QUOTES, 'UTF-8') . "</p>

        <h3>Detalles de la sesión</h3>
        <p><strong>Fecha solicitada:</strong> " . htmlspecialchars($fecha, ENT_QUOTES, 'UTF-8') . "</p>
        <p><strong>Tipo de fotografía:</strong> " . htmlspecialchars($tipoFoto, ENT_QUOTES, 'UTF-8') . "</p>
        <p><strong>Paquete:</strong> " . htmlspecialchars($nombres[$paquete], ENT_QUOTES, 'UTF-8') . "</p>
        <p><strong>Fotografías adicionales:</strong> " . ($fotosExtra ? 'Sí' : 'No') . "</p>

        <h3>Resumen de precios</h3>
        <p><strong>Precio del paquete:</strong> $" . $precioPaquete . " MXN</p>
        <p><strong>Adicionales:</strong> $" . $precioExtra . " MXN</p>
        <p><strong>Total estimado:</strong> $" . $total . " MXN</p>

        <h3>Comentarios del cliente</h3>
        <p>" . nl2br(htmlspecialchars($comentarios, ENT_QUOTES, 'UTF-8')) . "</p>
    ";

    $mail->AltBody =
        "Nueva solicitud de cotización\n\n" .
        "Nombre: $nombre\n" .
        "Correo: $correo\n" .
        "Teléfono: $telefono\n" .
        "Fecha: $fecha\n" .
        "Tipo de fotografía: $tipoFoto\n" .
        "Paquete: " . $nombres[$paquete] . "\n" .
        "Fotografías adicionales: " . ($fotosExtra ? 'Sí' : 'No') . "\n" .
        "Precio del paquete: $" . $precioPaquete . " MXN\n" .
        "Adicionales: $" . $precioExtra . " MXN\n" .
        "Total: $" . $total . " MXN\n" .
        "Comentarios: $comentarios";

    $mail->send();

    responder(true, '¡Solicitud enviada correctamente! Hemos recibido tu solicitud de cotización.');

} catch (Throwable $e) {
    error_log('Error al enviar cotización: ' . $e->getMessage());

    if (isset($mail)) {
        error_log('PHPMailer ErrorInfo: ' . $mail->ErrorInfo);
    }

    responder(false, 'No fue posible enviar tu solicitud. Inténtalo nuevamente.', 500);
}

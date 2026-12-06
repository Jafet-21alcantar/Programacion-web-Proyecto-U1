
<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

echo "PHP FUNCIONA CORRECTAMENTE";

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    exit('Método no permitido.');
}
require_once __DIR__ . '/conexion_mail.php';

// Comprobar que la solicitud sea POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    exit('Método no permitido.');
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
if (
    $nombre === '' ||
    $correo === '' ||
    $telefono === '' ||
    $fecha === '' ||
    $tipoFoto === '' ||
    $paquete === ''
) {
    exit('Por favor, completa todos los campos obligatorios.');
}

// Validar correo
if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) {
    exit('El correo electrónico no es válido.');
}

// Validar paquetes y precios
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

if (!array_key_exists($paquete, $precios)) {
    exit('El paquete seleccionado no es válido.');
}

// Calcular precios en el servidor
$precioPaquete = $precios[$paquete];
$precioExtra = $fotosExtra ? 100 : 0;
$total = $precioPaquete + $precioExtra;

// Validar fecha
$fechaObjeto = DateTime::createFromFormat('!Y-m-d', $fecha);

if (!$fechaObjeto || $fechaObjeto->format('Y-m-d') !== $fecha) {
    exit('La fecha seleccionada no es válida.');
}

$hoy = new DateTime('today');

if ($fechaObjeto < $hoy) {
    exit('La fecha debe ser igual o posterior a hoy.');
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

        <p><strong>Nombre:</strong> " . htmlspecialchars($nombre) . "</p>
        <p><strong>Correo:</strong> " . htmlspecialchars($correo) . "</p>
        <p><strong>Teléfono:</strong> " . htmlspecialchars($telefono) . "</p>

        <h3>Detalles de la sesión</h3>

        <p><strong>Fecha solicitada:</strong> " . htmlspecialchars($fecha) . "</p>
        <p><strong>Tipo de fotografía:</strong> " . htmlspecialchars($tipoFoto) . "</p>
        <p><strong>Paquete:</strong> " . htmlspecialchars($nombres[$paquete]) . "</p>
        <p><strong>Fotografías adicionales:</strong> " . ($fotosExtra ? 'Sí' : 'No') . "</p>

        <h3>Resumen de precios</h3>

        <p><strong>Precio del paquete:</strong> $" . $precioPaquete . " MXN</p>
        <p><strong>Adicionales:</strong> $" . $precioExtra . " MXN</p>
        <p><strong>Total estimado:</strong> $" . $total . " MXN</p>

        <h3>Comentarios del cliente</h3>

        <p>" . nl2br(htmlspecialchars($comentarios)) . "</p>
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

    echo "
        <h2>¡Solicitud enviada correctamente!</h2>
        <p>Gracias, " . htmlspecialchars($nombre) . ".</p>
        <p>Hemos recibido tu solicitud de cotización.</p>
        <a href='../cotizacion.html'>Regresar</a>
    ";

} catch (Throwable $e) {

    error_log('Error en cotización: ' . $e->getMessage());

    http_response_code(500);

    echo 'No fue posible enviar tu solicitud. Inténtalo nuevamente.';
}

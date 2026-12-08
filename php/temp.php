<?php

require_once __DIR__ . '/conexion_mail.php';

try {

    $mail = crearCorreo();

    // Comprobar conexión y autenticación SMTP
    $mail->smtpConnect();

    echo "¡CONEXIÓN SMTP EXITOSA!";
    echo "<br>Hostinger pudo conectarse y autenticar tu cuenta de correo.";

    $mail->smtpClose();

} catch (Throwable $e) {

    echo "ERROR DE CONEXIÓN SMTP.";
    echo "<br>Detalle: " . htmlspecialchars($e->getMessage());

}

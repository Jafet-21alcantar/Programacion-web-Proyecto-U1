<?php

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require_once __DIR__ . '/../PHPMailer/src/Exception.php';
require_once __DIR__ . '/../PHPMailer/src/PHPMailer.php';
require_once __DIR__ . '/../PHPMailer/src/SMTP.php';

function crearCorreo() {

    $mail = new PHPMailer(true);

    $mail->isSMTP();

    // Configuración SMTP
    $mail->Host       = 'srv761.hstgr.io';
    $mail->SMTPAuth   = true;
    $mail->Username   = 'u438998469_oliver';
    $mail->Password   = 'g29EY5gVH8HVnj4';
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
    $mail->Port       = 3306;

    // Configuración del remitente
    $mail->CharSet = 'UTF-8';
    $mail->setFrom('oliver.martinez@immersive-lens.com', 'Immersive Lens');

    // Destinatario
    $mail->addAddress('oliver.martinez@immersive-lens.com');

    return $mail;
}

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
    $mail->Host       = 'smtp.hostinger.com';
    $mail->SMTPAuth   = true;
    $mail->Username   = 'oliver.martinez@immersive-lens.com';
    $mail->Password   = 'teFhow-dyjdof-sudfe7';
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
    $mail->Port       = 465;

    // Configuración del remitente
    $mail->CharSet = 'UTF-8';
    $mail->setFrom('oliver.martinez@immersive-lens.com', 'Immersive Lens');

    // Destinatario
    $mail->addAddress('oliver.martinez@immersive-lens.com');

    return $mail;
}

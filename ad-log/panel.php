<?php
session_start();

if (!isset($_SESSION["admin_id"])) {
    header("Location: index.php");
    exit;
}
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard | Immersive Lens</title>
</head>
<body>
    <h1>Panel administrativo</h1>
    <p>Bienvenido, <?= htmlspecialchars($_SESSION["admin_usuario"]) ?>.</p>
    <p>Has iniciado sesión correctamente.</p>
    <a href="logout.php">Cerrar sesión</a>
</body>
</html>

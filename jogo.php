<?php
session_start();
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $json = json_decode(file_get_contents('php://input'), true);

    if (isset($json['reset']) && $json['reset'] === true) {
        unset($_SESSION['jogo']);
        echo json_encode(['status' => 'resetado']);
        exit;
    }

    if (is_array($json)) {
        $_SESSION['jogo'] = $json;
        echo json_encode(['status' => 'salvo']);
        exit;
    }

    echo json_encode(['status' => 'erro', 'mensagem' => 'Dados inválidos']);
    exit;
}
 
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    echo json_encode($_SESSION['jogo'] ?? null);
    exit;
}
?>

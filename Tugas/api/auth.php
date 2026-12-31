<?php
header("Content-Type: application/json");
include "koneksi.php";

if ($_SERVER["REQUEST_METHOD"] != "POST") {
  http_response_code(405);
  echo json_encode(["error" => "Method tidak diizinkan"]);
  exit;
}

$aksi = $_GET["action"] ?? "";
$input = json_decode(file_get_contents("php://input"), true);

$username = trim($input["username"] ?? "");
$email = trim($input["email"] ?? "");
$password = $input["password"] ?? "";

if ($aksi == "register") {
  if ($username == "" || $email == "" || strlen($password) < 8) {
    http_response_code(400);
    echo json_encode(["error" => "Username, email, dan password minimal 8 karakter."]);
    exit;
  }

  $cek = mysqli_prepare($koneksi, "SELECT id FROM users WHERE username = ? OR email = ?");
  mysqli_stmt_bind_param($cek, "ss", $username, $email);
  mysqli_stmt_execute($cek);
  $hasil = mysqli_stmt_get_result($cek);

  if (mysqli_fetch_assoc($hasil)) {
    http_response_code(409);
    echo json_encode(["error" => "Username atau email sudah dipakai."]);
    exit;
  }

  $hash = password_hash($password, PASSWORD_DEFAULT);
  $simpan = mysqli_prepare($koneksi, "INSERT INTO users (username, email, password) VALUES (?, ?, ?)");
  mysqli_stmt_bind_param($simpan, "sss", $username, $email, $hash);
  mysqli_stmt_execute($simpan);

  http_response_code(201);
  echo json_encode(["message" => "Registrasi berhasil, silakan login."]);
  exit;
}

if ($aksi == "login") {
  if ($username == "" || $password == "") {
    http_response_code(400);
    echo json_encode(["error" => "Username dan password wajib diisi."]);
    exit;
  }

  $stmt = mysqli_prepare($koneksi, "SELECT id, username, password FROM users WHERE username = ? OR email = ?");
  mysqli_stmt_bind_param($stmt, "ss", $username, $username);
  mysqli_stmt_execute($stmt);
  $user = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt));

  if (!$user || !password_verify($password, $user["password"])) {
    http_response_code(401);
    echo json_encode(["error" => "Username/email atau password salah."]);
    exit;
  }

  echo json_encode([
    "user" => [
      "id" => (int)$user["id"],
      "username" => $user["username"]
    ]
  ]);
  exit;
}

http_response_code(400);
echo json_encode(["error" => "Action tidak valid"]);
?>

<?php
$host = "localhost";
$user = "root";
$pass = "";
$db = "job_loker";

$koneksi = mysqli_connect($host, $user, $pass, $db);

if (!$koneksi) {
  http_response_code(500);
  echo json_encode(["error" => "Koneksi database gagal: " . mysqli_connect_error()]);
  exit;
}

mysqli_set_charset($koneksi, "utf8mb4");
?>

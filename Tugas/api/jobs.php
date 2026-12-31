<?php
header("Content-Type: application/json");
include "koneksi.php";
/** @var mysqli $koneksi */
$method = $_SERVER["REQUEST_METHOD"];

if ($method == "GET") {
  $user_id = (int)($_GET["user_id"] ?? 0);
  $stmt = mysqli_prepare($koneksi, "SELECT id, user_id, company, position, status, application_date, notes FROM jobs WHERE user_id = ? ORDER BY id DESC");
  mysqli_stmt_bind_param($stmt, "i", $user_id);
  mysqli_stmt_execute($stmt);
  $hasil = mysqli_stmt_get_result($stmt);

  $data = [];
  while ($row = mysqli_fetch_assoc($hasil)) {
    $row["id"] = (int)$row["id"];
    $row["user_id"] = (int)$row["user_id"];
    $data[] = $row;
  }

  echo json_encode(["jobs" => $data]);
  exit;
}

if ($method == "POST") {
  $input = json_decode(file_get_contents("php://input"), true);
  $user_id = (int)($input["user_id"] ?? 0);
  $company = trim($input["company"] ?? "");
  $position = trim($input["position"] ?? "");
  $status = $input["status"] ?? "Applied";
  $tanggal = $input["application_date"] ?? "";
  $notes = trim($input["notes"] ?? "");

  if ($user_id <= 0 || $company == "" || $position == "" || $tanggal == "") {
    http_response_code(400);
    echo json_encode(["error" => "Data lamaran belum lengkap."]);
    exit;
  }

  $stmt = mysqli_prepare($koneksi, "INSERT INTO jobs (user_id, company, position, status, application_date, notes) VALUES (?, ?, ?, ?, ?, ?)");
  mysqli_stmt_bind_param($stmt, "isssss", $user_id, $company, $position, $status, $tanggal, $notes);
  mysqli_stmt_execute($stmt);

  http_response_code(201);
  echo json_encode([
    "job" => [
      "id" => (int)mysqli_insert_id($koneksi),
      "user_id" => $user_id,
      "company" => $company,
      "position" => $position,
      "status" => $status,
      "application_date" => $tanggal,
      "notes" => $notes
    ]
  ]);
  exit;
}

if ($method == "PUT") {
  $input = json_decode(file_get_contents("php://input"), true);
  $id = (int)($input["id"] ?? 0);
  $user_id = (int)($input["user_id"] ?? 0);
  $company = trim($input["company"] ?? "");
  $position = trim($input["position"] ?? "");
  $status = $input["status"] ?? "Applied";
  $tanggal = $input["application_date"] ?? "";
  $notes = trim($input["notes"] ?? "");

  $stmt = mysqli_prepare($koneksi, "UPDATE jobs SET company = ?, position = ?, status = ?, application_date = ?, notes = ? WHERE id = ? AND user_id = ?");
  mysqli_stmt_bind_param($stmt, "sssssii", $company, $position, $status, $tanggal, $notes, $id, $user_id);
  mysqli_stmt_execute($stmt);

  echo json_encode([
    "job" => [
      "id" => $id,
      "user_id" => $user_id,
      "company" => $company,
      "position" => $position,
      "status" => $status,
      "application_date" => $tanggal,
      "notes" => $notes
    ]
  ]);
  exit;
}

if ($method == "DELETE") {
  $id = (int)($_GET["id"] ?? 0);
  $user_id = (int)($_GET["user_id"] ?? 0);

  $stmt = mysqli_prepare($koneksi, "DELETE FROM jobs WHERE id = ? AND user_id = ?");
  mysqli_stmt_bind_param($stmt, "ii", $id, $user_id);
  mysqli_stmt_execute($stmt);

  echo json_encode(["deleted" => true]);
  exit;
}
?>

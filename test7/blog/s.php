<?php
/* Посилання для соцмереж: показує назву, анонс і обкладинку саме цього матеріалу, а людину веде в блог.
   Приклад: learnlab.digital/blog/s.php?p=padlet-kimnaty */
$id = is_string($_GET['p'] ?? null) && preg_match('/^[a-z0-9_-]{1,40}$/i', $_GET['p']) ? $_GET['p'] : '';
$f = __DIR__ . '/../api/data/site.json';
$d = is_file($f) ? json_decode((string)file_get_contents($f), true) : [];
$p = $id !== '' ? ($d['posts'][$id] ?? null) : null;
if (!$p || !empty($p['hidden'])) { header('Location: ./', true, 302); exit; }
$h = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$base = 'https://learnlab.digital/';
$img = preg_match('~^uploads/[a-f0-9]{16}\.(jpg|png|webp)$~', $p['img'] ?? '') ? $base . 'api/' . $p['img'] : $base . 'favicon-512.png';
header('Content-Type: text/html; charset=utf-8');
?><!DOCTYPE html><html lang="uk"><head><meta charset="utf-8"><title><?= $h($p['t']) ?> · learnlab.digital</title>
<meta property="og:type" content="article"><meta property="og:site_name" content="learnlab.digital">
<meta property="og:title" content="<?= $h($p['t']) ?>"><meta property="og:description" content="<?= $h($p['ex'] ?? '') ?>"><meta name="description" content="<?= $h($p['ex'] ?? '') ?>">
<meta property="og:url" content="<?= $h($base . 'blog/s.php?p=' . $id) ?>"><meta property="og:image" content="<?= $h($img) ?>"><meta name="twitter:card" content="summary_large_image">
<script>location.replace("./#p-<?= $h($id) ?>")</script></head>
<body><p><a href="./#p-<?= $h($id) ?>"><?= $h($p['t']) ?></a></p></body></html>

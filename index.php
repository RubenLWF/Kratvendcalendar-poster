<?php
// The server (FrankenPHP/Caddy) only uses index.php as a directory index, so
// /kratvend/ would otherwise fall through to the site's root index.php.
// Assets are versioned by modification time: the server sends no cache headers, so
// browsers would otherwise keep running stale copies after a deploy.
$html = file_get_contents(__DIR__ . '/index.html');
foreach (['styles.css', 'script.js'] as $asset) {
    $version = filemtime(__DIR__ . '/' . $asset);
    $html = str_replace("\"$asset\"", "\"$asset?v=$version\"", $html);
}
echo $html;

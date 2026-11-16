<?php
// The server (FrankenPHP/Caddy) only uses index.php as a directory index, so
// /kratvend/ would otherwise fall through to the site's root index.php.
readfile(__DIR__ . '/index.html');

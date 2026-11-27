<?php
/**
 * Offlo Root Index Handler
 * When accessed through local Apache (e.g. http://localhost/offlo/)
 * Automatically forwards to the built production distribution.
 */

// If requested via Vite dev server, this file is not used.
if (file_exists(__DIR__ . '/dist/index.html')) {
    header("Location: dist/");
    exit;
}

echo "Offlo build not found. Please run 'npm run build' or 'bun run build'.";

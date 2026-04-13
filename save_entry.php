<?php
// save_entry.php — Server-side processing for Soundlog Music Mood Journal
// Receives POST data, validates it, and saves entries to a JSON log file.

header('Content-Type: application/json');

// ─── CONFIGURATION ────────────────────────────────────────────
define('LOG_FILE', __DIR__ . '/data/entries.json');
define('MAX_ENTRIES', 500);

// ─── HELPER: sanitize string ──────────────────────────────────
function clean(string $input, int $maxLen = 200): string {
    return htmlspecialchars(trim(substr($input, 0, $maxLen)), ENT_QUOTES, 'UTF-8');
}

// ─── HANDLE GET: return all entries ──────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (!file_exists(LOG_FILE)) {
        echo json_encode([]);
        exit;
    }
    $raw     = file_get_contents(LOG_FILE);
    $entries = json_decode($raw, true) ?: [];
    echo json_encode(array_reverse($entries)); // newest first
    exit;
}

// ─── HANDLE POST: save a new entry ───────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    // Validate required fields
    $required = ['song', 'artist', 'genre', 'mood'];
    foreach ($required as $field) {
        if (empty($_POST[$field])) {
            http_response_code(400);
            echo json_encode(['error' => "Missing field: $field"]);
            exit;
        }
    }

    // Allowed mood values (whitelist)
    $allowedMoods = ['Happy', 'Sad', 'Energetic', 'Chill', 'Romantic', 'Focused', 'Nostalgic', 'Angry'];
    if (!in_array($_POST['mood'], $allowedMoods)) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid mood value.']);
        exit;
    }

    // Build entry object
    $entry = [
        'id'     => uniqid('sl_', true),
        'song'   => clean($_POST['song']),
        'artist' => clean($_POST['artist']),
        'genre'  => clean($_POST['genre']),
        'mood'   => clean($_POST['mood']),
        'note'   => clean($_POST['note'] ?? '', 500),
        'date'   => date('c'),   // ISO 8601 timestamp
        'ip'     => hash('sha256', $_SERVER['REMOTE_ADDR'] ?? ''),  // hashed for privacy
    ];

    // Ensure data directory exists
    $dataDir = __DIR__ . '/data';
    if (!is_dir($dataDir)) {
        mkdir($dataDir, 0755, true);
    }

    // Load existing entries
    $entries = [];
    if (file_exists(LOG_FILE)) {
        $raw     = file_get_contents(LOG_FILE);
        $entries = json_decode($raw, true) ?: [];
    }

    // Append and cap size
    $entries[] = $entry;
    if (count($entries) > MAX_ENTRIES) {
        $entries = array_slice($entries, -MAX_ENTRIES);
    }

    // Write back
    $written = file_put_contents(LOG_FILE, json_encode($entries, JSON_PRETTY_PRINT));

    if ($written === false) {
        http_response_code(500);
        echo json_encode(['error' => 'Could not write to log file.']);
        exit;
    }

    echo json_encode(['success' => true, 'entry' => $entry]);
    exit;
}

// ─── HANDLE DELETE ────────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    parse_str(file_get_contents('php://input'), $input);
    $id = clean($input['id'] ?? '');

    if (empty($id) || !file_exists(LOG_FILE)) {
        http_response_code(400);
        echo json_encode(['error' => 'Bad request or no log file.']);
        exit;
    }

    $raw     = file_get_contents(LOG_FILE);
    $entries = json_decode($raw, true) ?: [];
    $entries = array_values(array_filter($entries, fn($e) => $e['id'] !== $id));

    file_put_contents(LOG_FILE, json_encode($entries, JSON_PRETTY_PRINT));
    echo json_encode(['success' => true]);
    exit;
}

// ─── FALLBACK ─────────────────────────────────────────────────
http_response_code(405);
echo json_encode(['error' => 'Method not allowed.']);
?>

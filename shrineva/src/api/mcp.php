<?php
/**
 * SHRINEVA for AI assistants: a small read-only MCP server (Model Context Protocol, https://modelcontextprotocol.io) at https://<domain>/mcp.
 *
 * It answers from one file, property.json next to it, which the website's build writes from the same texts as the pages (scripts/build-seo.js), so it can never
 * say more than the site. There is nothing to log in to, nothing is stored and nothing can be sent or changed: an assistant that wants to book a visit gets the
 * address of the form and the phone number. The card that tells assistants about it is /.well-known/mcp/server-card.json.
 *
 * Speaks protocol 2026-07-28 (every request complete in itself) and the earlier versions that begin with "initialize". PHP 7.4+, no dependencies.
 */
declare(strict_types=1);

const MODERN = '2026-07-28';
const LEGACY = ['2025-11-25', '2025-06-18', '2025-03-26'];
const M = 'io.modelcontextprotocol/';

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');
// Public, read-only and without any login or cookie: a web page on any other site may ask too, there is nothing for it to misuse.
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, Authorization, MCP-Protocol-Version, Mcp-Method, Mcp-Name, Mcp-Session-Id, Last-Event-ID');

$id = null;
$modern = false;

function out(int $status, ?array $body): void
{
    http_response_code($status);
    if ($body !== null) {
        echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    }
    exit;
}
function fail(int $code, string $message, int $status = 200, ?array $data = null): void
{
    global $id;
    out($status, ['jsonrpc' => '2.0', 'id' => $id, 'error' => ['code' => $code, 'message' => $message] + ($data ? ['data' => $data] : [])]);
}
function done(array $result): void
{
    global $id, $modern;
    out(200, ['jsonrpc' => '2.0', 'id' => $id, 'result' => $modern ? ['resultType' => 'complete'] + $result : $result]);
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method === 'OPTIONS') {
    out(204, null);
}
if ($method !== 'POST') {
    header('Allow: POST, OPTIONS');
    out(405, ['about' => 'This is the SHRINEVA MCP server for AI assistants. It takes POST requests only.', 'card' => '/.well-known/mcp/server-card.json', 'website' => 'https://shrineva.in/']);
}

$raw = file_get_contents('php://input', false, null, 0, 65537);
if ($raw === false || strlen($raw) > 65536) {
    fail(-32600, 'Request too large', 413);
}
$q = json_decode($raw, true);
if (!is_array($q)) {
    fail(-32700, 'Parse error: the body must be one JSON-RPC message', 400);
}
if (!isset($q['method']) || !is_string($q['method']) || ($q['jsonrpc'] ?? '') !== '2.0') {
    fail(-32600, 'Invalid request: one JSON-RPC 2.0 request at a time', 400);
}
$id = isset($q['id']) && (is_int($q['id']) || is_string($q['id'])) ? $q['id'] : null;
$name = $q['method'];
$p = isset($q['params']) && is_array($q['params']) ? $q['params'] : [];
if ($id === null) {
    out(202, null);                                                          // a notification ("initialized", "cancelled"): nothing to do
}

$data = json_decode((string)@file_get_contents(__DIR__ . '/property.json'), true);
if (!is_array($data)) {
    fail(-32603, 'The property data is missing', 500);
}

// ── Which protocol ────────────────────────────────────────────────────────────────────
$asked = $p['_meta'][M . 'protocolVersion'] ?? null;
$header = $_SERVER['HTTP_MCP_PROTOCOL_VERSION'] ?? null;
if ($asked !== null || $header === MODERN) {
    if ($asked !== null && $header !== null && $asked !== $header) {
        fail(-32020, 'Header mismatch: MCP-Protocol-Version does not match the request', 400);
    }
    $version = (string)($asked ?? $header);
    if ($version !== MODERN && !in_array($version, LEGACY, true)) {
        fail(-32022, 'Unsupported protocol version', 400, ['supported' => array_merge([MODERN], LEGACY), 'requested' => $version]);
    }
    $modern = $version === MODERN;
    if ($modern && isset($_SERVER['HTTP_MCP_METHOD']) && $_SERVER['HTTP_MCP_METHOD'] !== $name) {
        fail(-32020, 'Header mismatch: Mcp-Method does not match the request', 400);
    }
}
$cache = $modern ? ['ttlMs' => 3600000, 'cacheScope' => 'public'] : [];
$info = ['name' => 'shrineva', 'title' => 'SHRINEVA Varanasi', 'version' => $data['server']['version']];
$abilities = ['tools' => ['listChanged' => false]];

// ── The tools ─────────────────────────────────────────────────────────────────────────
/** An answer: readable text for the model, the same facts as data. */
function tell(string $text, array $facts): void
{
    global $data;
    done(['content' => [['type' => 'text', 'text' => $text . "\n\nSource: " . $data['website'] . ' (' . $data['updated'] . ')']], 'structuredContent' => $facts, 'isError' => false]);
}
function wrong(string $text): void
{
    done(['content' => [['type' => 'text', 'text' => $text]], 'isError' => true]);
}
$lines = function (array $rows): string {
    return implode("\n", array_map(function ($r) { return is_array($r) ? '- ' . $r['label'] . ': ' . $r['value'] . (!empty($r['note']) ? ' (' . $r['note'] . ')' : '') : '- ' . $r; }, $rows));
};
/** Words of a question, without the small ones. */
function words(string $s): array
{
    $s = mb_strtolower($s, 'UTF-8');
    preg_match_all('/[\p{L}\p{M}\p{N}]+/u', $s, $m);
    $small = ['the', 'is', 'a', 'an', 'of', 'at', 'in', 'on', 'to', 'for', 'and', 'or', 'how', 'what', 'which', 'where', 'when', 'can', 'i', 'do', 'does', 'it', 'there', 'are', 'be', 'by', 'with', 'my', 'we', 'you', 'any', 'have', 'has', 'shrineva', 'varanasi'];
    return array_values(array_unique(array_map(function ($w) { return mb_strlen($w) > 4 ? rtrim($w, 's') : $w; }, array_diff($m[0], $small))));
}

switch ($name) {
    case 'initialize':
        $want = (string)($p['protocolVersion'] ?? '');
        done(['protocolVersion' => in_array($want, LEGACY, true) ? $want : LEGACY[0], 'capabilities' => $abilities, 'serverInfo' => $info, 'instructions' => $data['server']['instructions']]);

    case 'server/discover':
        done(['supportedVersions' => array_merge([MODERN], LEGACY), 'capabilities' => $abilities, '_meta' => [M . 'serverInfo' => $info], 'instructions' => $data['server']['instructions']] + $cache);

    case 'ping':
        out(200, ['jsonrpc' => '2.0', 'id' => $id, 'result' => $modern ? ['resultType' => 'complete'] : new stdClass()]);

    case 'tools/list':
        $tools = array_map(function ($t) {
            if (!$t['inputSchema']['properties']) {
                $t['inputSchema']['properties'] = new stdClass();              // {} and not [] when a tool asks for nothing
            }
            return $t;
        }, $data['tools']);
        done(['tools' => $tools] + $cache);

    case 'tools/call':
        $tool = (string)($p['name'] ?? '');
        $a = isset($p['arguments']) && is_array($p['arguments']) ? $p['arguments'] : [];
        switch ($tool) {
            case 'get_building_facts':
                tell($data['summary'] . "\n\n" . $lines($data['facts']), ['summary' => $data['summary'], 'facts' => $data['facts'], 'status' => $data['status'], 'contact' => $data['contact']]);

            case 'get_floor':
                $f = null;
                foreach ($data['floors'] as $x) {
                    if ($x['id'] === ($a['floor'] ?? '')) {
                        $f = $x;
                    }
                }
                if (!$f) {
                    wrong('Unknown floor. Use one of: ' . implode(', ', array_column($data['floors'], 'id')) . '.');
                }
                tell($f['name'] . ' (' . $f['status'] . "). " . $f['text'] . "\n" . $lines($f['facts']) . "\nPicture of the opened floor: " . $f['picture'] . "\nFloor plan: " . $f['plan'], $f);

            case 'get_location':
                $l = $data['location'];
                tell($l['address'] . "\nMap: " . $l['map'] . "\nDirections: " . $l['directions'] . "\n\nDistances (approximate):\n" . $lines($l['distances']), $l);

            case 'get_documents':
                tell(implode("\n", array_map(function ($d) { return '- ' . $d['title'] . ' (PDF, ' . $d['pages'] . ' pages, ' . $d['size'] . '): ' . $d['url']; }, $data['documents'])) . "\nBoth open straight away, with no form.", ['documents' => $data['documents']]);

            case 'book_a_visit':
                $b = $data['visit'];
                tell($b['text'] . "\nForm: " . $b['form'] . "\nCall or WhatsApp: " . $data['contact']['phone'] . "\nEmail: " . $data['contact']['email'], $b + ['contact' => $data['contact']]);

            case 'find_answer':
                $w = words((string)($a['question'] ?? ''));
                if (!$w) {
                    wrong('Give a question, for example: "How many cars can park?"');
                }
                $hit = [];
                foreach ($data['faq'] as $f) {
                    $head = words($f['question']);
                    $body = words($f['answer']);
                    $score = 3 * count(array_intersect($w, $head)) + count(array_intersect($w, $body));
                    if ($score > 0) {
                        $hit[] = ['score' => $score] + $f;
                    }
                }
                usort($hit, function ($x, $y) { return $y['score'] <=> $x['score']; });
                $hit = array_map(function ($h) { unset($h['score']); return $h; }, array_slice($hit, 0, 3));
                if (!$hit) {
                    tell('The website does not answer this. Please ask the leasing team: ' . $data['contact']['phone'] . ', ' . $data['contact']['email'] . '.', ['answers' => []]);
                }
                tell(implode("\n\n", array_map(function ($h) { return $h['question'] . "\n" . $h['answer']; }, $hit)), ['answers' => $hit]);

            default:
                fail(-32602, 'Unknown tool: ' . mb_substr($tool, 0, 80));
        }

    default:
        fail(-32601, 'Method not found: ' . mb_substr($name, 0, 80), $modern ? 404 : 200);
}

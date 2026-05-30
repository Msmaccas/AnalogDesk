"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startServer = startServer;
const http_1 = __importDefault(require("http"));
const url_1 = __importDefault(require("url"));
const providers_1 = require("../providers");
const analogWorkflow_1 = require("../workflows/analogWorkflow");
const provider = new providers_1.FixtureDataProvider({
    path: process.env.FIXTURE_DATA_DIR,
    screenshots: process.env.FIXTURE_SCREENSHOT_DIR,
});
function handleRequest(req, res) {
    const parsed = url_1.default.parse(req.url || '', true);
    const method = req.method || 'GET';
    if (method === 'GET' && parsed.pathname === '/health') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'ok' }));
        return;
    }
    if (method === 'POST' && parsed.pathname === '/analyze') {
        let body = '';
        req.on('data', (chunk) => {
            body += chunk;
            // protect against huge bodies
            if (body.length > 1e6)
                req.socket.destroy();
        });
        req.on('end', async () => {
            try {
                const json = JSON.parse(body || '{}');
                const symbol = json.symbol;
                if (!symbol || typeof symbol !== 'string') {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Missing symbol' }));
                    return;
                }
                const report = await (0, analogWorkflow_1.runAnalogAnalysis)({ symbol, provider, useVision: false });
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(report));
            }
            catch (err) {
                console.error(err);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Analysis failed' }));
            }
        });
        return;
    }
    if (method === 'GET' && parsed.pathname === '/') {
        // Simple HTML page for demonstration
        const html = `<!DOCTYPE html>
    <html lang="en"><head><meta charset="UTF-8"><title>AnalogDesk</title><style>
    body { font-family: sans-serif; padding: 2rem; }
    input { padding: 0.5rem; margin-right: 0.5rem; }
    button { padding: 0.5rem; }
    pre { background: #f5f5f5; padding: 1rem; white-space: pre-wrap; }
    </style></head><body>
    <h1>AnalogDesk</h1>
    <p>Enter a ticker symbol to analyse its pattern similarity.</p>
    <input id="symbol" placeholder="e.g. AAPL" />
    <button onclick="analyze()">Analyze</button>
    <pre id="result"></pre>
    <script>
    async function analyze() {
      const symbol = document.getElementById('symbol').value.trim();
      const res = await fetch('/analyze', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ symbol }) });
      const data = await res.json();
      document.getElementById('result').textContent = JSON.stringify(data, null, 2);
    }
    </script>
    </body></html>`;
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(html);
        return;
    }
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not found');
}
/**
 * Start the HTTP server. The port is read from the PORT environment
 * variable or defaults to 3000. Returns a promise that resolves once
 * the server is listening.
 */
function startServer() {
    const port = process.env.PORT ? parseInt(process.env.PORT) : 3000;
    const server = http_1.default.createServer(handleRequest);
    return new Promise((resolve) => {
        server.listen(port, () => {
            console.log(`AnalogDesk server running on port ${port}`);
            resolve();
        });
    });
}
// If run directly via node
if (require.main === module) {
    startServer();
}

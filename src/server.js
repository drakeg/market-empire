const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { createCompany, transact, advance, summary } = require('./domain');
const DATA = process.env.DATA_FILE || path.join(process.cwd(), 'data', 'company.json');
function load() { try { return JSON.parse(fs.readFileSync(DATA, 'utf8')); } catch { return null; } }
function save(company) { fs.mkdirSync(path.dirname(DATA), { recursive: true }); fs.writeFileSync(DATA, JSON.stringify(company, null, 2)); }
let company = load();
function send(res, status, body, type = 'application/json') { res.writeHead(status, { 'content-type': `${type}; charset=utf-8` }); res.end(type === 'application/json' ? JSON.stringify(body) : body); }
function body(req) { return new Promise((resolve, reject) => { let data = ''; req.on('data', chunk => data += chunk); req.on('end', () => { try { resolve(data ? JSON.parse(data) : {}); } catch (e) { reject(new Error('Invalid JSON')); } }); }); }
const server = http.createServer(async (req, res) => {
  try {
    if (req.method === 'GET' && req.url === '/') return send(res, 200, fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8'), 'text/html');
    if (req.method === 'GET' && req.url === '/api/company') return send(res, 200, company ? summary(company) : { company: null });
    if (req.method === 'POST' && req.url === '/api/company') { company = createCompany((await body(req)).name); save(company); return send(res, 201, summary(company)); }
    if (!company) return send(res, 409, { error: 'Create a company first' });
    if (req.method === 'POST' && req.url === '/api/trade') { const input = await body(req); transact(company, input.asset, input.quantity); save(company); return send(res, 200, summary(company)); }
    if (req.method === 'POST' && req.url === '/api/advance') { advance(company, Number((await body(req)).days || 1)); save(company); return send(res, 200, summary(company)); }
    send(res, 404, { error: 'Not found' });
  } catch (error) { send(res, 400, { error: error.message }); }
});
if (require.main === module) server.listen(Number(process.env.PORT || 3000), process.env.HOST || '0.0.0.0', () => console.log('Market Empire listening'));
module.exports = server;

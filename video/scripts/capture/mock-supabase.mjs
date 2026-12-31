// A tiny local stand-in for the sign-in service, so the real app can run here with a fictional teacher. Nothing leaves this machine.
import http from 'node:http';
const PORT = 54321;
const user = { id: '00000000-0000-4000-8000-000000000091', aud: 'authenticated', role: 'authenticated', email: 'luz.liwanag@bagongumaga.edu.ph', email_confirmed_at: '2026-06-01T00:00:00Z', app_metadata: { provider: 'email' }, user_metadata: { full_name: 'Luz Liwanag' }, identities: [{}], created_at: '2026-06-01T00:00:00Z', updated_at: '2026-06-01T00:00:00Z' };
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const session = () => { const exp = Math.floor(Date.now() / 1000) + 86400; return { access_token: `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: user.id, email: user.email, role: 'authenticated', aud: 'authenticated', exp })}.local`, token_type: 'bearer', expires_in: 86400, expires_at: exp, refresh_token: 'local', user }; };
let row = null;
http.createServer((req, res) => {
  let body = '';
  req.on('data', (d) => { body += d; });
  req.on('end', () => {
    const cors = { 'Access-Control-Allow-Origin': req.headers.origin ?? '*', 'Access-Control-Allow-Headers': req.headers['access-control-request-headers'] ?? '*', 'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS,HEAD', 'Access-Control-Expose-Headers': '*' };
    const send = (code, data) => { res.writeHead(code, { ...cors, 'Content-Type': 'application/json' }); res.end(data === undefined ? '' : JSON.stringify(data)); };
    if (req.method === 'OPTIONS') return send(200);
    const u = new URL(req.url, 'http://x');
    if (u.pathname === '/auth/v1/token') return send(200, session());
    if (u.pathname === '/auth/v1/user') return send(200, user);
    if (u.pathname.startsWith('/auth/v1/')) return send(200, {});
    if (u.pathname.startsWith('/rest/v1/rpc/')) return send(200, 0);
    if (u.pathname === '/rest/v1/workspace_backups') {
      if (req.method === 'POST') { const b = JSON.parse(body); row = Array.isArray(b) ? b[0] : b; return send(201, { updated_at: row.updated_at }); }
      return send(200, row ? [row] : []);
    }
    return send(404, { message: 'not mocked' });
  });
}).listen(PORT, () => console.log('mock supabase on', PORT));

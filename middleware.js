// Password-protects /admin (HTTP Basic auth). The password is the ADMIN_PASSWORD
// environment variable set in the Vercel project. If it is not set, /admin stays
// locked for everyone (fails closed).
export const config = { matcher: ['/admin', '/admin/:path*'] };

const deny = (msg, status = 401) =>
  new Response(msg, {
    status,
    headers: {
      'WWW-Authenticate': 'Basic realm="Family Chow admin", charset="UTF-8"',
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });

export default function middleware(request) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return deny('Admin is locked: ADMIN_PASSWORD is not set for this project.', 503);

  const header = request.headers.get('authorization') || '';
  if (header.startsWith('Basic ')) {
    try {
      const decoded = atob(header.slice(6));
      const given = decoded.slice(decoded.indexOf(':') + 1);
      if (given.length === password.length) {
        let diff = 0;
        for (let i = 0; i < given.length; i++) diff |= given.charCodeAt(i) ^ password.charCodeAt(i);
        if (diff === 0) return new Response(null, { headers: { 'x-middleware-next': '1', 'Cache-Control': 'no-store' } });
      }
    } catch { /* fall through */ }
  }
  return deny('Authentication required.');
}

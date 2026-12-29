// The old /admin portal moved to /vault (sign-in is not enabled yet; guests can continue).
export const config = { matcher: ['/admin', '/admin/:path*'] };
export default function middleware(request) {
  return Response.redirect(new URL('/vault/', request.url), 307);
}

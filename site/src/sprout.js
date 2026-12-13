// The ikada docs app: every request is a file from the Astro build (env.ASSETS). Visitors reach
// it at sproutboat.com/ikada, where the sproutboat.com sprout forwards /ikada and /ikada/* here
// over a service binding; it also answers on its own hostname.
// The security headers. The edge applies the same list to the files it serves from the asset store (dist/_headers, written by
// scripts/postbuild.ts from scripts/security-headers.ts); test/security-headers.test.ts fails when the two differ. Built into the header
// object of each response, not set on a finished Response.
const SECURITY_HEADERS = {
  "strict-transport-security": "max-age=31536000",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy":
    "accelerometer=(), camera=(), display-capture=(), geolocation=(), gyroscope=(), hid=(), magnetometer=(), microphone=(), midi=(), payment=(), serial=(), usb=(), xr-spatial-tracking=()",
  "x-frame-options": "SAMEORIGIN",
  "content-security-policy": "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'",
};

function headersWith(own) {
  const out = {};
  const base = Object.keys(SECURITY_HEADERS);
  for (let i = 0; i < base.length; i++) out[base[i]] = SECURITY_HEADERS[base[i]];
  const names = Object.keys(own);
  for (let i = 0; i < names.length; i++) out[names[i]] = own[names[i]];
  return out;
}

export default {
  // Workers semantics (wrangler.jsonc): env is the handler's second argument, not a global.
  fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/" || url.pathname === "/ikada") {
      return new Response(null, { status: 308, headers: headersWith({ location: "/ikada/" }) });
    }
    return env.ASSETS.fetch(request);
  },
};

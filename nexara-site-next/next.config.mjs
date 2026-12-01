import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // CSS ships as external, immutable-cached files. Inlining it (experimental.inlineCss) put ~326 KB of CSS in
  // every HTML response twice (once in <style>, once in the RSC payload): ~700 KB per page, never cached.
  async headers() {
    // Baseline hardening, as on Happy Farms. No CSP yet: gtag, inline JSON-LD and the WebGL hero need an allowlist first.
    // The site uses no camera, mic, location or payments, so Permissions-Policy switches them off.
    return [{ source: '/:path*', headers: [
      { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
    ] }];
  },
  async redirects() {
    // Marketing / Academy are one scrolling page each: every old detail URL lands on its in-page anchor.
    const marketingMoves = [['brand', 'presence'], ['web', 'visibility'], ['growth', 'performance'], ['presence', 'presence'], ['visibility', 'visibility'], ['performance', 'performance']];
    const academyMoves = [['tracks', 'tracks'], ['internships', 'internships'], ['placements', 'placements']];
    return [{source:'/gateway',destination:'/',permanent:true},{source:'/trust/home',destination:'/trust',permanent:true},{source:'/neo',destination:'/',permanent:true},{source:'/neo/home',destination:'/',permanent:true},{source:'/about',destination:'/neo/company',permanent:true},
      ...marketingMoves.flatMap(([from, to]) => [
        { source: `/neo/marketing/${from}`, destination: `/neo/marketing#${to}`, permanent: true },
        { source: `/trust/marketing/${from}`, destination: `/trust/marketing#${to}`, permanent: true },
        { source: `/marketing/${from}`, destination: `/neo/marketing#${to}`, permanent: true },
      ]),
      ...academyMoves.flatMap(([from, to]) => [
        { source: `/neo/academy/${from}`, destination: `/neo/academy#${to}`, permanent: true },
        { source: `/trust/academy/${from}`, destination: `/trust/academy#${to}`, permanent: true },
        { source: `/academy/${from}`, destination: `/neo/academy#${to}`, permanent: true },
      ]),
      // Academy & Sports merged into forms (Happy Forms registration).
      { source: '/neo/labs/academy-sports', destination: '/neo/labs/forms', permanent: true },
      { source: '/trust/labs/academy-sports', destination: '/trust/labs/forms', permanent: true },
      { source: '/labs/academy-sports', destination: '/neo/labs/forms', permanent: true },
      ...['privacy-policy','terms-of-service','cookie-policy','data-deletion','giveaway-terms'].map(page=>({source:'/'+page,destination:'/'+page+'.html',permanent:true})),
      ...['academy','marketing','labs','customers','company','contact'].map(page=>({source:'/'+page+'/:detail*',destination:'/neo/'+page+'/:detail*',permanent:true}))];
  },
};

initOpenNextCloudflareForDev();

export default nextConfig;

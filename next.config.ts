import type { NextConfig } from "next";

// The project generator also turned on `cacheComponents` and `partialPrefetching`
// (experimental). They were removed on purpose: this app decides what to show from
// a login token that only exists in the browser, so there is nothing to prerender
// or cache on the server, and those options only produced validation errors.
const nextConfig: NextConfig = {};

export default nextConfig;

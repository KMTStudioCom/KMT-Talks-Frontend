// @ts-ignore `.open-next/worker.ts` is generated at build time
import { default as handler } from "./.open-next/worker.js";

// Augment DOM typings so TypeScript recognizes Cloudflare's `caches.default`
declare global {
  interface CacheStorage {
    default: Cache;
  }
}
interface Env {
  // 靜態資源綁定（wrangler.assets.binding）
  ASSETS: Fetcher;
  NEXT_INC_CACHE_R2_BUCKET: R2Bucket;
}
export default {
  async fetch(
    request: Request,
    env: Env,
    ctx: ExecutionContext,
  ): Promise<Response> {
    if (request.url.endsWith("/robots.txt")) {
      let robotsTxt = `User-agent: *\nDisallow: /`;
      if (request.url.startsWith("https://talks.kmt.studio")) {
        robotsTxt = `User-agent: *\nAllow: /`;
      }
      return new Response(robotsTxt, {
        status: 200,
        headers: {
          "Content-Type": "text/plain",
          "Cache-Control": "public, max-age=3600",
        },
      });
    }
    if (request.url.endsWith("/og") || request.url.endsWith("/og/")) {
      const cacheUrl = new URL(request.url);
      const cacheKey = new Request(cacheUrl.toString(), request);
      const cache = caches.default;

      let response = await cache.match(cacheKey);

      if (!response) {
        console.log(
          `Response for request url: ${request.url} not present in cache. Fetching and caching request.`,
        );

        const originResponse = await handler.fetch(request, env, ctx);

        // Only cache successful responses (status 200)
        if (originResponse.status === 200) {
          // Reconstruct the response so we can safely modify headers
          response = new Response(originResponse.body, {
            headers: new Headers(originResponse.headers),
            status: originResponse.status,
            statusText: originResponse.statusText,
          });

          // Cache API respects Cache-Control headers
          response.headers.set(
            "Cache-Control",
            "public, s-maxage=86400, max-age=86400, immutable",
          );

          ctx.waitUntil(cache.put(cacheKey, response.clone()));
        } else {
          // Return the original response without caching
          response = originResponse;
        }
      } else {
        console.log(`Cache hit for: ${request.url}.`);
      }

      // Ensure response is always defined at this point
      if (!response) {
        throw new Error("Response should always be defined at this point");
      }

      return response;
    }
    return handler.fetch(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;

// The re-export is only required if your app uses the DO Queue and DO Tag Cache
// See https://opennext.js.org/cloudflare/caching for details
// @ts-ignore `.open-next/worker.ts` is generated at build time
export { DOQueueHandler, DOShardedTagCache } from "./.open-next/worker.js";

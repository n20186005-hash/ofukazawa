// Cloudflare Worker: server-side weather proxy for ofukazawa.com
// Fetches Open-Meteo (no API key required) on behalf of visitors and caches
// the response at the edge so the browser never calls a third-party API and
// the origin stays fast. Static assets are served by the assets binding.

const LAT = 38.7403;
const LON = 140.6918;
const UPSTREAM =
  `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}` +
  `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_gusts_10m,uv_index` +
  `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,uv_index_max,sunrise,sunset` +
  `&timezone=Asia%2FTokyo&forecast_days=7`;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Always serve over HTTPS so the http:// variant is never indexed.
    if (url.protocol === "http:") {
      url.protocol = "https:";
      return Response.redirect(url.toString(), 301);
    }

    if (url.pathname === "/api/weather") {
      return handleWeather(ctx);
    }

    // Everything else is a static asset.
    return env.ASSETS.fetch(request);
  }
};

async function handleWeather(ctx) {
  const cache = caches.default;
  const cacheKey = new Request(UPSTREAM);

  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  const upstream = await fetch(UPSTREAM, {
    headers: { Accept: "application/json" }
  });

  const response = new Response(upstream.body, upstream);
  response.headers.set("Cache-Control", "public, max-age=1800, s-maxage=1800");
  response.headers.set("Access-Control-Allow-Origin", "*");

  ctx.waitUntil(cache.put(cacheKey, response.clone()));
  return response;
}

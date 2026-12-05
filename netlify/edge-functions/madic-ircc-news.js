export const config = { path: "/api/madic-ircc-news" };

export default async function (request) {
  const reply = (status) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });
  if (request.method !== "GET") return reply(405);
  const lang = new URL(request.url).searchParams.get("lang");
  if (lang !== "fr" && lang !== "en") return reply(400);
  const url = new URL(`https://api.io.canada.ca/io-server/gc/news/${lang}/v2`);
  url.search = new URLSearchParams({ dept: "departmentofcitizenshipandimmigration", sort: "publishedDate", orderBy: "desc", pick: "20", format: "atom", type: "newsreleases" }).toString();
  try {
    const upstream = await fetch(url, { signal: AbortSignal.timeout(8000), redirect: "error", headers: { Accept: "application/atom+xml,application/xml,text/xml" } });
    if (!upstream.ok) return reply(502);
    const body = await upstream.text();
    if (body.length > 2000000 || !/<(?:[\w-]+:)?(?:feed|rss)(?:\s|>)/i.test(body)) return reply(502);
    return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=60, s-maxage=300", "X-Content-Type-Options": "nosniff" } });
  } catch { return reply(502); }
}

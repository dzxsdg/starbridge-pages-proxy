const ORIGIN = "starbridge.starbridge-app.workers.dev";

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const publicHost = url.host;
    url.protocol = "https:";
    url.hostname = ORIGIN;
    url.port = "";
    const proxied = new Request(url, request);
    proxied.headers.set("Host", ORIGIN);
    const response = await fetch(proxied);
    const headers = new Headers(response.headers);
    headers.delete("X-Robots-Tag");
    const location = headers.get("Location");
    if (location) {
      try {
        const target = new URL(location, url);
        if (target.hostname === ORIGIN) {
          target.protocol = "https:";
          target.host = publicHost;
          headers.set("Location", target.toString());
        }
      } catch {}
    }
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
};

export default {
  async fetch(request) {
    return new Response("OK from clean ~/cloudflare/wrangler", {
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  },
};

function directoryIndexUrl(requestUrl) {
  const url = new URL(requestUrl);
  url.pathname = `${url.pathname.replace(/\/+$/, '')}/index.html`;
  return url;
}

export default {
  async fetch(request, env) {
    if (!env?.ASSETS?.fetch) {
      return new Response('Static asset binding unavailable', { status: 503 });
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method Not Allowed', {
        status: 405,
        headers: { Allow: 'GET, HEAD' }
      });
    }

    const directResponse = await env.ASSETS.fetch(request);
    if (directResponse.status !== 404) return directResponse;

    const url = new URL(request.url);
    const lastSegment = url.pathname.split('/').pop() || '';
    if (lastSegment.includes('.')) return directResponse;

    return env.ASSETS.fetch(new Request(directoryIndexUrl(request.url), request));
  }
};

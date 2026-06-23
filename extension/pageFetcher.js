(() => {
  const FETCH_REQUEST = 'fan-afk-bili-fetch';
  const FETCH_RESULT = 'fan-afk-bili-result';
  const BLOB_REQUEST = 'fan-afk-bili-fetch-blob';
  const BLOB_RESULT = 'fan-afk-bili-blob-result';

  window.addEventListener('message', async (event) => {
    if (event.source !== window || event.data?.type !== FETCH_REQUEST) return;

    const { requestId, bvid } = event.data;
    try {
      const view = await fetchJson(`https://api.bilibili.com/x/web-interface/view?bvid=${encodeURIComponent(bvid)}`);
      if (view.code !== 0) {
        throw new Error(view.message || `Bilibili view API returned ${view.code}`);
      }

      const cid = view.data?.cid || view.data?.pages?.[0]?.cid;
      if (!cid) throw new Error('Could not find cid for this video.');

      const playurls = await Promise.all([
        fetchJson(buildPlayurl(bvid, cid, 127, 16)),
        fetchJson(buildPlayurl(bvid, cid, 80, 1))
      ]);

      window.postMessage({
        type: FETCH_RESULT,
        requestId,
        ok: true,
        payload: {
          bvid,
          cid,
          title: view.data?.title || document.title || 'Bilibili Video',
          owner: view.data?.owner?.name || '',
          pageUrl: location.href,
          playurls
        }
      }, '*');
    } catch (error) {
      window.postMessage({
        type: FETCH_RESULT,
        requestId,
        ok: false,
        error: error instanceof Error ? error.message : String(error)
      }, '*');
    }
  });

  window.addEventListener('message', async (event) => {
    if (event.source !== window || event.data?.type !== BLOB_REQUEST) return;

    const { requestId, url } = event.data;
    try {
      const response = await fetch(url, {
        credentials: 'include',
        referrer: location.href,
        headers: {
          accept: '*/*'
        }
      });
      if (!response.ok) throw new Error(`HTTP ${response.status} while downloading media`);
      const blob = await response.blob();
      window.postMessage({
        type: BLOB_RESULT,
        requestId,
        ok: true,
        payload: {
          blob,
          type: blob.type,
          size: blob.size
        }
      }, '*');
    } catch (error) {
      window.postMessage({
        type: BLOB_RESULT,
        requestId,
        ok: false,
        error: error instanceof Error ? error.message : String(error)
      }, '*');
    }
  });

  function buildPlayurl(bvid, cid, qn, fnval) {
    const params = new URLSearchParams({
      bvid,
      cid: String(cid),
      qn: String(qn),
      fnval: String(fnval),
      fourk: '1'
    });
    return `https://api.bilibili.com/x/player/playurl?${params}`;
  }

  async function fetchJson(url) {
    const response = await fetch(url, {
      credentials: 'include',
      headers: {
        accept: 'application/json, text/plain, */*'
      }
    });
    if (!response.ok) throw new Error(`HTTP ${response.status} while requesting Bilibili API`);
    return response.json();
  }
})();

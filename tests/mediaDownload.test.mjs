import test from 'node:test';
import assert from 'node:assert/strict';

import { fetchItemAsDataUrl } from '../extension/src/mediaDownload.js';

test('fetchItemAsDataUrl converts fetched media bytes into a downloadable data URL', async () => {
  const item = {
    url: 'https://example.test/video.mp4',
    filename: 'Video.mp4'
  };
  const fetchImpl = async (url) => {
    assert.equal(url, item.url);
    return new Response(new Uint8Array([1, 2, 3]), {
      status: 200,
      headers: { 'content-type': 'video/mp4' }
    });
  };

  assert.deepEqual(await fetchItemAsDataUrl(fetchImpl, item), {
    url: 'data:video/mp4;base64,AQID',
    filename: 'Video.mp4'
  });
});

test('fetchItemAsDataUrl reports HTTP failures', async () => {
  const fetchImpl = async () => new Response('nope', { status: 403, statusText: 'Forbidden' });

  await assert.rejects(
    () => fetchItemAsDataUrl(fetchImpl, { url: 'https://example.test/video.mp4', filename: 'Video.mp4' }),
    /HTTP 403/
  );
});

test('fetchItemAsDataUrl reports stream progress', async () => {
  const progressEvents = [];
  const body = new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array([1, 2]));
      controller.enqueue(new Uint8Array([3, 4]));
      controller.close();
    }
  });
  const fetchImpl = async () => new Response(body, {
    status: 200,
    headers: {
      'content-type': 'video/mp4',
      'content-length': '4'
    }
  });

  await fetchItemAsDataUrl(
    fetchImpl,
    { url: 'https://example.test/video.mp4', filename: 'Video.mp4' },
    (event) => progressEvents.push(event)
  );

  assert.deepEqual(progressEvents, [
    { filename: 'Video.mp4', loaded: 2, total: 4 },
    { filename: 'Video.mp4', loaded: 4, total: 4 }
  ]);
});

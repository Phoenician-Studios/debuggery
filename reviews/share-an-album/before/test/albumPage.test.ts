import assert from 'node:assert/strict';
import { test } from 'node:test';
import { albumPage } from '../src/albumPage.ts';

const album = { id: 1, memberId: 'ona', title: 'Lake weekend' };

test('shows the caption under each photo', () => {
  const page = albumPage(album, [{ id: 11, caption: 'The jetty at sunrise' }]);
  assert.match(page, /<img src="\/photos\/11" alt=""><figcaption>The jetty at sunrise</);
});

test('shows a tag in a caption as text', () => {
  const page = albumPage(album, [{ id: 11, caption: '<script>alert(1)</script>' }]);
  assert.match(page, /&lt;script&gt;/);
  assert.doesNotMatch(page, /<script>/);
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {navigationQuery, summarize} from './cloudflare-navigation.mjs';

const sites = ['atomic.dev', 'docs.atomic.dev'].map(requestHost => ({dimensions: {requestHost}, count: 100}));
const data = account => ({data: {viewer: {accounts: [account]}}});

test('reports each direction, merging www only into totals and keeping landing paths separate', () => {
  const account = {sites};
  for (const [i, visits] of [20, 8, 3, 0].entries()) {
    account['total' + i] = visits ? [{sum: {visits}}] : [];
    account['paths' + i] = visits ? [{dimensions: {requestPath: '/guide?discard'}, sum: {visits: 2}}] : [];
  }
  const {totals, pages} = summarize(data(account));
  assert.deepEqual(totals, {toDocs: 23, toMain: 8});
  assert.equal(pages.length, 3);
  for (const page of pages) {
    assert.equal(page.path, '/guide');
    assert.ok(navigationQuery().includes(`refererHost: "${page.source}", requestHost: "${page.destination}"`));
  }
});

test('missing traffic, permissions and API errors cannot look like zero crossings', () => {
  assert.throws(() => summarize(data({sites: sites.slice(0, 1)})), /Missing page views/);
  assert.throws(() => summarize({errors: [{message: 'denied'}]}), /denied/);
  assert.throws(() => summarize({}), /account/);
});

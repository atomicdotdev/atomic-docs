// Read existing Cloudflare Web Analytics aggregates. No code from this file
// runs in the browser or ships in the static site.
import {pathToFileURL} from 'node:url';

const docs = 'docs.atomic.dev';
const main = ['atomic.dev', 'www.atomic.dev'];
const routes = main.flatMap(host => [[host, docs], [docs, host]]);

export function navigationQuery() {
  // Separate totals from the top paths so a long tail never lowers the total.
  const fields = routes.map(([source, destination], i) => {
    const filter = `date_geq: $start, date_leq: $end, refererHost: "${source}", requestHost: "${destination}"`;
    return `
      total${i}: rumPageloadEventsAdaptiveGroups(limit: 1, filter: {${filter}}) {
        sum { visits }
      }
      paths${i}: rumPageloadEventsAdaptiveGroups(
        limit: 10, filter: {${filter}}, orderBy: [sum_visits_DESC]
      ) {
        dimensions { requestPath }
        sum { visits }
      }`;
  });
  return `query Navigation($account: String!, $start: Date!, $end: Date!) {
    viewer {
      accounts(filter: {accountTag: $account}) {
        sites: rumPageloadEventsAdaptiveGroups(
          limit: 3, filter: {date_geq: $start, date_leq: $end,
            requestHost_in: ["atomic.dev", "www.atomic.dev", "docs.atomic.dev"]}
        ) { dimensions { requestHost } count }
        ${fields.join('\n')}
      }
    }
  }`;
}

export function summarize(result) {
  if (result.errors?.length) throw new Error(result.errors.map(e => e.message).join('; '));
  const site = result.data?.viewer?.accounts?.[0];
  if (!site) throw new Error('No Cloudflare account returned. Check account access.');
  const active = site.sites.filter(s => s.count > 0).map(s => s.dimensions.requestHost);
  if (!active.includes(docs) || !main.some(host => active.includes(host))) {
    throw new Error('Missing page views on one or both sites. Check the dates, account and Web Analytics coverage.');
  }
  const totals = {toDocs: 0, toMain: 0};
  const pages = [];
  routes.forEach(([source, destination], i) => {
    const total = site['total' + i];
    const visits = total.length === 0 ? 0 : total[0].sum.visits;
    if (!Number.isFinite(visits)) throw new Error('Missing visit count.');
    totals[destination === docs ? 'toDocs' : 'toMain'] += visits;
    for (const row of site['paths' + i]) {
      if (row.sum.visits > 0) pages.push({
        source, destination, path: row.dimensions.requestPath.split(/[?#]/)[0], visits: row.sum.visits,
      });
    }
  });
  return {totals, pages: pages.sort((a, b) => b.visits - a.visits)};
}

async function run() {
  const {CLOUDFLARE_ACCOUNT_ID: account, CLOUDFLARE_API_TOKEN: token} = process.env;
  if (!account || !token) throw new Error('Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN (Account Analytics Read).');
  const today = new Date();
  const day = offset => new Date(today.getTime() - offset * 86400000).toISOString().slice(0, 10);
  const [start = day(7), end = day(1)] = process.argv.slice(2);
  if ([start, end].some(d => !/^\d{4}-\d{2}-\d{2}$/.test(d) ||
      !Number.isFinite(Date.parse(d)) || new Date(d).toISOString().slice(0, 10) !== d) || end < start) {
    throw new Error('Use two ordered UTC dates in YYYY-MM-DD format.');
  }
  const response = await fetch('https://api.cloudflare.com/client/v4/graphql', {
    method: 'POST',
    headers: {Authorization: 'Bearer ' + token, 'Content-Type': 'application/json'},
    body: JSON.stringify({query: navigationQuery(), variables: {account, start, end}}),
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error('Cloudflare returned HTTP ' + response.status);
  const {totals, pages} = summarize(await response.json());
  console.log(`Cloudflare visits · ${start} through ${end} UTC`);
  console.log('Main site → Docs', totals.toDocs);
  console.log('Docs → Main site', totals.toMain);
  console.log('Top landing paths per host pair');
  console.table(pages);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

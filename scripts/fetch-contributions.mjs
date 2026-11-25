// Fetches the last year of GitHub contributions for the portfolio's pixel grid.
// Usage: GITHUB_TOKEN=... node scripts/fetch-contributions.mjs  (or have `gh` signed in)
// Writes src/data/contributions.json. Safe to commit: only daily counts, no private repo names.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const LOGIN = 'JohnLS2';
const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`;

async function viaFetch(token) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { login: LOGIN } }),
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status}`);
  return res.json();
}

function viaGh() {
  const gh = process.env.GH_PATH || 'gh';
  const out = execFileSync(gh, ['api', 'graphql', '-f', `query=${query}`, '-F', `login=${LOGIN}`], { encoding: 'utf8' });
  return JSON.parse(out);
}

const json = process.env.GITHUB_TOKEN ? await viaFetch(process.env.GITHUB_TOKEN) : viaGh();
const cal = json.data.user.contributionsCollection.contributionCalendar;
const data = {
  total: cal.totalContributions,
  fetchedAt: new Date().toISOString().slice(0, 10),
  weeks: cal.weeks.map((w) => w.contributionDays.map((d) => d.contributionCount)),
};
writeFileSync(new URL('../src/data/contributions.json', import.meta.url), JSON.stringify(data));
console.log(`Saved ${data.weeks.length} weeks, ${data.total} contributions`);

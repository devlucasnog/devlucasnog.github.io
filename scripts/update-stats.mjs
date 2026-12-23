// Fetches public Roblox numbers and writes data/stats.json. Run: node scripts/update-stats.mjs
import { writeFile } from 'node:fs/promises';

const GAMES = {
  eleons: 10066492989,
  familyZone: 10036955953,
  kickABall: 9947570890,
  caixa: 6822171021,
  catchAndCraft: 9573039311,
  galoRace: 7242687982,
  mimis: 9336615565,
  mergeASushi: 10541911180,
  erlc: 903807016,
  catalog: 2711375305,
};

const get = async (path) => {
  const res = await fetch(`https://games.roblox.com/v1/games${path}`, { signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  return (await res.json()).data;
};

const ids = Object.values(GAMES).join(',');
const [info, votes] = await Promise.all([get(`?universeIds=${ids}`), get(`/votes?universeIds=${ids}`)]);

const games = {};
for (const [key, id] of Object.entries(GAMES)) {
  const g = info.find((x) => x.id === id);
  const v = votes.find((x) => x.id === id);
  // Stop instead of publishing zeros when a game is hidden or the API answers partially
  if (!g?.visits || !v?.upVotes) throw new Error(`No data for ${key}`);
  games[key] = { visits: g.visits, rating: Math.round((100 * v.upVotes) / (v.upVotes + v.downVotes)) };
}

const updated = new Date().toISOString().slice(0, 10);
await writeFile(new URL('../data/stats.json', import.meta.url), JSON.stringify({ updated, games }, null, 2) + '\n');
console.log(updated, games);

// r900 probe: Flow on the ONE-REWARD rule. Each level-up pays 1 reward; the 2nd, 4th,
// 6th... level of a quarter carries a challenge card that, finished (chance P), pays 1
// more. The review is played to the clock with no quota, so its score says what the bot
// CAN make in the window; every review counts as passed so all four quarters are seen.
//   node probes/flow-cadence.js <runs> <secs a hand> <challenge finish chance> <cap levels | 0>
// cap levels: e.g. "10,17,24,31" sends the run to the review on reaching that level.
const fs = require('fs'); const H = require(__dirname + '/../harness');
const G = H.load(); if (G.errors.length) { console.error(G.errors); process.exit(1); }
G.eval(fs.readFileSync(__dirname + '/../sim-core.js', 'utf8'));
const N = +process.argv[2] || 30, ht = +process.argv[3] || 9, P = process.argv[4] == null ? 0.75 : +process.argv[4];
const caps = (process.argv[5] && process.argv[5] !== '0') ? process.argv[5].split(',').map(Number) : [];
G.eval(`SIM_CFG.handTime=${ht};
function FC_run(){
  ACTIVE_MODE = MODES.flow; if (typeof seedAuto !== 'undefined') seedAuto = false; startGame(); SIM_resetCharges();
  const goalFn = lv => goalForLevel(lv), caps = ${JSON.stringify(caps)};
  roundGoal = goalFn(1); const lv = [], rev = [];
  for (let q = 0; q < 4; q++) {
    roundSeconds = flowQuarterSeconds() - flowBossMark();
    let k = 0, capped = false, rewards = 0;
    for (let guard = 0; guard < 60; guard++) {
      k++; const t0 = roundSeconds, s0 = score; const res = SIM_playRound();
      if (!(res.cleared && roundSeconds > 0)) break;
      lv.push({ q: q + 1, lv: level, goal: roundGoal, secs: t0 - roundSeconds, hands: res.hands });
      let n = 1; if (k % 2 === 0 && Math.random() < ${P}) n = 2;
      for (let i = 0; i < n; i++) { let kind = 'pick3'; try { kind = flowrRollKind(flowrOddsNow()); } catch (e) {} SIM_flowReward(kind); rewards++; }
      SIM_levelUp(goalFn);
      if (caps[q] && level >= caps[q]) { capped = true; break; }
    }
    const atLevel = level, left = roundSeconds;
    score = 0; roundGoal = Infinity;
    const rr = computeRoundResources(); swaps = rr.swaps; discards = rr.discards; roundSeconds = flowBossMark();
    try { resetFocusMeter(); } catch (e) {} try { flushPlayedDeck(); initGridData(); } catch (e) {}
    const boss = SIM_playRound();
    rev.push({ q: q + 1, atLevel, capped, left, rewards, score: boss.score, hands: boss.hands, tricks: trickTray.length, knacks: acquiredKnacks.length });
    survivalBossesBeaten++;
    SIM_grantWeighted({ trick: 60, knack: 20, sleight: 20 }); SIM_grantWeighted({ trick: 50, knack: 20, sleight: 15, limit: 15 });
    score = 0; flowRefillClock = true; SIM_levelUp(goalFn);
  }
  return JSON.stringify({ lv, rev });
}`);
const runs = []; for (let i = 0; i < N; i++) { try { runs.push(JSON.parse(G.eval('FC_run()'))); } catch (e) { console.error('run err', String(e).slice(0, 200)); } }
const srt = a => [...a].sort((x, y) => x - y), pc = (a, p) => { a = srt(a); return a.length ? a[Math.min(a.length - 1, Math.floor(a.length * p))] : 0; };
const rows = G.eval('JSON.stringify(flowGoalTable())'); const T = JSON.parse(rows);
const goalAt = lv => +G.eval(`goalForLevel(${lv})`);
const lvFor = s => { let l = 0; for (let i = 1; i <= 40; i++) { if (goalAt(i) <= s) l = i; else break; } return l; };
console.log(`runs ${runs.length} · ${ht}s a hand · challenge finished ${P} · caps ${caps.join('/') || 'none'}`);
for (let q = 1; q <= 4; q++) {
  const R = runs.map(r => r.rev.find(x => x.q === q)).filter(Boolean); if (!R.length) continue;
  const S = R.map(x => x.score);
  console.log(JSON.stringify({ quarter: q, levelAtReview: { p25: pc(R.map(x => x.atLevel), .25), med: pc(R.map(x => x.atLevel), .5), p75: pc(R.map(x => x.atLevel), .75) },
    capped: Math.round(100 * R.filter(x => x.capped).length / R.length) + '%', rewards: pc(R.map(x => x.rewards), .5), tricks: pc(R.map(x => x.tricks), .5),
    reviewScore: { p15: Math.round(pc(S, .15)), p25: Math.round(pc(S, .25)), med: Math.round(pc(S, .5)), p75: Math.round(pc(S, .75)) },
    quotaLevelCleared: { by85pct: lvFor(pc(S, .15)), by75pct: lvFor(pc(S, .25)), by50pct: lvFor(pc(S, .5)) } }));
}
for (let l = 1; l <= 34; l++) { const L = runs.flatMap(r => r.lv.filter(x => x.lv === l)); if (L.length < 5) continue;
  console.log(JSON.stringify({ lv: l, n: L.length, goal: pc(L.map(x => x.goal), .5), secs: pc(L.map(x => x.secs), .5), hands: pc(L.map(x => x.hands), .5), perSec: Math.round(pc(L.map(x => x.goal / Math.max(1, x.secs)), .5)) })); }

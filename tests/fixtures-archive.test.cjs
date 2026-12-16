"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const DOMParser = require("./xml-dom.cjs");
const context = vm.createContext({Blob,TextEncoder,TextDecoder,DecompressionStream,DOMParser});
for (const [file,name] of [["teams-fixtures.js","TeamFixtures"],["teams-fixtures-archive.js","FixtureArchive"],["teams-excel.js","TeamExcel"]]) {
  vm.runInContext(fs.readFileSync(path.join(__dirname,"..",file),"utf8")+"\nglobalThis."+name+"="+name+";",context);
}
const TF = context.TeamFixtures, archive = context.FixtureArchive, excel = context.TeamExcel;
const plain = object => JSON.parse(JSON.stringify(object));
const ids = n => Array.from({length:n},(_,i) => i);
const header = ["구분","라운드","팀 A","팀 B","승리 팀","세트 결과 (A:B)","점수 (A:B)","비고"];
function state(n = 6,family = "league",mode = "full") {
  return {version:1,individual:false,targetSize:1,teams:ids(n).map(i => [{class:"1",number:i+1,name:"학생"+(i+1),gender:"남"}]),
    schedule:{family,mode,name:mode,drawOrder:ids(n),sets:family === "league" ? [{title:"풀리그",ids:ids(n)}] : [],
      options:{capacity:3,rounds:"2",sameClass:false,splitByClass:false,splitByGender:false,groups:"2",assignment:"random",assignments:[]}},
    picks:[],leaguePicks:[],resultSettings:{mode:"winner",format:"points",setLimit:"3"}};
}
function label(saved,id) {
  if (!saved.individual) return (id+1)+"팀";
  const student = saved.teams[id][0];
  return student.class+"반 "+student.number+"번 "+student.name;
}
function rowsFor(saved,{rest = false} = {}) {
  const rows = [header], idleRounds = new Set();
  saved.schedule.sets.forEach(set => TF.league(set.ids,set.limit).forEach((round,index) => {
    const number = rest ? index*2+1 : index+1;
    for (const [a,b] of round.games) rows.push([set.title,number,label(saved,a),label(saved,b),"","","",""]);
    for (const team of round.idle) rows.push([set.title,number,label(saved,team),"","","","","쉬는 팀"]);
    if (rest && index) idleRounds.add(number-1);
  }));
  for (const number of idleRounds) rows.push(["경기 진행 순서",number,"","","","","","휴식 · 다음 경기 전 쉬는 라운드"]);
  return rows;
}
function fileFor(saved,rows) { return Object.assign(excel.fixtureResults(saved,rows),{name:"이전_대진표.xlsx"}); }

test("old full-league XLSX files recover the original numbered rounds and recorded rest rows",async () => {
  const saved = state(), rows = rowsFor(saved,{rest:true});
  saved.leaguePicks = [["0:0:0",{winner:0,scores:[[21,18],[18,21],[21,16]],setWins:[2,1]}]];
  const loaded = await excel.readFixtureResults(fileFor(saved,rows));
  assert.deepEqual(plain(loaded.leaguePicks),saved.leaguePicks);
  assert.equal(loaded.schedule.order.rounds.length,9);
  assert.deepEqual(plain(loaded.schedule.order.rounds.filter(round => round.games.length).map(round => round.number)),[1,3,5,7,9]);
  assert.deepEqual(plain(loaded.schedule.order.rounds[0].games),["0:0:0","0:0:1","0:0:2"]);
  assert.match(loaded.schedule.order.rounds[1].note,/휴식/);
  archive.validate(loaded,loaded.schedule.order);
});
test("old partial/grouped/individual workbooks retain the file's game ordering, round numbers and byes",async () => {
  for (const mode of ["partial","groups","individual"]) {
    const saved = state(7,"league",mode);
    if (mode === "partial") saved.schedule.sets[0].limit = 2;
    if (mode === "groups") saved.schedule.sets = [{title:"1조",ids:[0,1,2]},{title:"2조",ids:[3,4,5,6]}];
    if (mode === "individual") saved.individual = true;
    const rows = rowsFor(saved);
    // Saved files may contain a different ordering of games in the same round.
    const games = rows.slice(1).filter(row => row[3]), last = games.at(-1), first = games[0];
    const a = rows.indexOf(first), b = rows.indexOf(last);
    if (first[1] === last[1]) [rows[a],rows[b]] = [rows[b],rows[a]];
    const loaded = await excel.readFixtureResults(fileFor(saved,rows));
    const actual = archive.materialize(loaded);
    const expectedGames = rows.slice(1).filter(row => row[3]);
    assert.equal(actual.flat().length,expectedGames.length);
    const roundOf = new Map(actual.flatMap(round => round.map(game => [JSON.stringify([game.group,game.left,game.right]),round.number])));
    for (const row of expectedGames) assert.equal(roundOf.get(JSON.stringify([row[0],row[2],row[3]])),row[1]);
    assert.equal(actual.flatMap(round => round.idle).length,rows.slice(1).filter(row => row[7] === "쉬는 팀").length);
  }
});
test("legacy split-league cards with independent round numbering stay independent",async () => {
  const saved = state(6,"league","split");
  saved.schedule.sets = [{title:"1차 · 전체 풀리그",ids:ids(6),phase:1},
    {title:"2차 · 상위조",ids:[0,1,2],phase:2},{title:"2차 · 하위조",ids:[3,4,5],phase:2}];
  const loaded = await excel.readFixtureResults(fileFor(saved,rowsFor(saved)));
  assert.equal(loaded.schedule.order.perCard,true);
  const rounds = archive.materialize(loaded);
  for (const card of [0,1,2]) assert.equal(rounds.find(round => round.card === card).number,1);
  archive.validate(loaded,loaded.schedule.order);
});
test("old knockout exports preserve match IDs, later rounds, results and byes",async () => {
  for (const placement of [false,true]) {
    const saved = state(5,"knockout",placement ? "placement" : "single");
    const bracket = TF.tournament(ids(5),placement,"legacy"), records = new Map();
    for (const game of bracket.matches) {
      const {teamOf} = TF.resolve(bracket,records), left = teamOf(game.a), right = teamOf(game.b);
      records.set(game.id,{left,right,winner:left,scores:[[21,16]]});
    }
    saved.picks = [...records];
    const {teamOf} = TF.resolve(bracket,new Map(saved.picks)), rows = [header];
    for (const stage of bracket.stages) {
      const group = stage.first+"~"+stage.last+"위";
      for (const match of stage.matches) rows.push([group,stage.depth*2-1,label(saved,teamOf(match.a)),label(saved,teamOf(match.b)),"","","",match.id+"경기"]);
      for (const idle of stage.idle) rows.push([group,stage.depth,label(saved,teamOf(idle)),"","","","","부전승"]);
    }
    const loaded = await excel.readFixtureResults(fileFor(saved,rows));
    assert.deepEqual(plain(loaded.picks),plain(saved.picks));
    for (const round of archive.materialize(loaded)) for (const game of round) {
      assert.equal(round.number,rows.find(row => row[7] === game.id+"경기")[1]);
    }
  }
});
test("new files use their frozen order even if a future scheduler or the visible worksheet changes",async () => {
  const saved = state(6), cards = saved.schedule.sets.map(set => ({...set,rounds:TF.league(set.ids)}));
  const original = TF.leagueOrder(cards,saved.teams.map(() => []),1);
  saved.schedule.order = plain(archive.capture(original));
  const altered = rowsFor(saved).slice(0,2); // Deliberately incomplete visible data.
  const originalScheduler = TF.leagueOrder;
  TF.leagueOrder = () => { throw new Error("A saved order must not invoke the new scheduler"); };
  try {
    const loaded = await excel.readFixtureResults(fileFor(saved,altered));
    assert.deepEqual(plain(loaded.schedule.order),saved.schedule.order);
    assert.deepEqual(plain(archive.materialize(loaded).map(round => round.map(game => game.key))),plain(original.map(round => round.map(game => game.key))));
  } finally { TF.leagueOrder = originalScheduler; }
});
test("unrecoverable legacy rows and invalid frozen orders fail instead of silently drawing a new schedule",async () => {
  const saved = state(6), rows = rowsFor(saved);
  await assert.rejects(excel.readFixtureResults(fileFor(saved,rows.slice(0,-1))),/경기 순서를 복원할 수 없습니다/);
  const repeated = rows.map(row => [...row]); repeated[2] = [...repeated[1]];
  await assert.rejects(excel.readFixtureResults(fileFor(saved,repeated)),/경기 순서를 복원할 수 없습니다/);
  const order = archive.fromWorksheet(saved,rows);
  const duplicate = plain(order); duplicate.rounds[1].games[0] = duplicate.rounds[0].games[0];
  assert.throws(() => archive.validate(saved,duplicate),/경기 순서를 복원할 수 없습니다/);
  const missing = plain(order); missing.rounds.pop();
  assert.throws(() => archive.validate(saved,missing),/경기 순서를 복원할 수 없습니다/);
  const invalidRound = plain(order); invalidRound.rounds[0].number = 0;
  assert.throws(() => archive.validate(saved,invalidRound),/경기 순서를 복원할 수 없습니다/);
});

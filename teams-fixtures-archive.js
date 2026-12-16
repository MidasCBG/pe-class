"use strict";
// Archive identifiers refer to fixed pairings, never to a scheduling algorithm.
const FixtureArchive = (() => {
  const fail = () => { throw new Error("엑셀에 저장된 경기 순서를 복원할 수 없습니다. 내려받았던 원본 파일을 확인해 주세요."); };
  const integer = (n,min,max) => Number.isSafeInteger(n) && n >= min && n <= max;
  function teamLabel(state,id) {
    if (!state.individual) return (id+1)+"팀";
    const student = state.teams[id]?.[0];
    return student ? student.class+"반 "+student.number+"번 "+student.name : (id+1)+"번 참가 자리 · 공석";
  }
  function catalog(state) {
    if (!Array.isArray(state?.teams) || !integer(state.teams.length,2,1000) || !state.schedule) fail();
    const schedule = state.schedule, games = new Map();
    if (schedule.family === "knockout") {
      const ids = schedule.drawOrder ?? state.teams.map((_,i) => i);
      if (!Array.isArray(ids) || ids.length !== state.teams.length || new Set(ids).size !== ids.length ||
        ids.some(id => !integer(id,0,state.teams.length-1))) fail();
      const bracket = TeamFixtures.tournament(ids,schedule.mode === "placement",schedule.bracketFormat ?? "legacy");
      const {teamOf} = TeamFixtures.resolve(bracket,new Map(state.picks));
      const label = ref => {
        const team = teamOf(ref);
        return team === undefined ? ref.match+"경기 "+(ref.outcome === "winner" ? "승자" : "패자") : teamLabel(state,team);
      };
      for (const stage of bracket.stages) for (const {id,a,b} of stage.matches) {
        games.set(id,{id,group:stage.first+"~"+stage.last+"위",left:label(a),right:label(b),
          parents:[a,b].filter(ref => ref.match !== undefined).map(ref => ref.match)});
      }
    } else if (schedule.family === "league") {
      if (!Array.isArray(schedule.sets) || !integer(schedule.sets.length,1,2000)) fail();
      for (const [cardIndex,set] of schedule.sets.entries()) {
        if (!Array.isArray(set?.ids) || !integer(set.ids.length,2,1000) ||
          set.ids.some(id => !integer(id,0,state.teams.length-1)) || new Set(set.ids).size !== set.ids.length ||
          (set.limit !== undefined && !integer(set.limit,1,99))) fail();
        const count = Math.min(set.limit ?? Infinity,set.ids.length-1+set.ids.length%2)*Math.floor(set.ids.length/2);
        if (games.size+count > 50000) fail();
        TeamFixtures.league(set.ids,set.limit).forEach((round,roundIndex) => round.games.forEach(([a,b],gameIndex) => {
          const key = [cardIndex,roundIndex,gameIndex].join(":");
          games.set(key,{a,b,key,cardIndex,roundIndex,group:set.title,left:teamLabel(state,a),right:teamLabel(state,b)});
        }));
      }
    } else fail();
    return games;
  }
  function validate(state,order) {
    if (!order || order.version !== 1 || !Array.isArray(order.rounds) || !integer(order.rounds.length,1,100000) ||
      (order.perCard !== undefined && order.perCard !== true) || (order.perCard && state.schedule.family !== "league")) fail();
    const games = catalog(state), seen = new Set(), positions = new Map();
    let previous = -1;
    for (const round of order.rounds) {
      if (!round || !integer(round.number,1,100000) || !Array.isArray(round.games) || round.games.length > games.size) fail();
      const card = order.perCard ? round.card : 0;
      if (order.perCard && !integer(card,0,state.schedule.sets.length-1)) fail();
      const position = card*100001+round.number;
      if (position <= previous) fail();
      previous = position;
      for (const key of round.games) {
        const game = games.get(key);
        if (!game || seen.has(key) || (order.perCard && game.cardIndex !== card)) fail();
        seen.add(key); positions.set(key,round.number);
      }
      if (round.idle !== undefined) {
        if (state.schedule.family !== "league" || !Array.isArray(round.idle) || round.idle.length > state.teams.length) fail();
        const resting = new Set();
        for (const entry of round.idle) {
          if (!entry || !integer(entry.card,0,state.schedule.sets.length-1) ||
            !state.schedule.sets[entry.card].ids.includes(entry.team) || (order.perCard && entry.card !== card)) fail();
          const id = entry.card+":"+entry.team;
          if (resting.has(id) || round.games.some(key => {
            const game = games.get(key);
            return game.cardIndex === entry.card && [game.a,game.b].includes(entry.team);
          })) fail();
          resting.add(id);
        }
      }
      if (round.note !== undefined && (typeof round.note !== "string" || round.note.length > 200)) fail();
    }
    if (seen.size !== games.size) fail();
    if (state.schedule.family === "knockout") {
      for (const game of games.values()) for (const parent of game.parents) {
        if (positions.get(parent) >= positions.get(game.id)) fail();
      }
    }
    return games;
  }
  function capture(rounds) {
    return {version:1,rounds:rounds.map((round,index) => ({number:round.number ?? index+1,
      games:round.map(game => game.key ?? game.id),
      ...(round.idle?.length ? {idle:round.idle.map(entry => ({...entry}))} : {}),
      ...(round.note ? {note:round.note} : {})}))};
  }
  function materialize(state) {
    const order = state.schedule.order, games = validate(state,order);
    return order.rounds.map(round => Object.assign(round.games.map(key => games.get(key)),{
      number:round.number,idle:round.idle ?? [],note:round.note ?? "",...(order.perCard ? {card:round.card} : {})
    }));
  }
  function fromWorksheet(state,rows) {
    if (!Array.isArray(rows) || rows[0]?.slice(0,4).join("|") !== "구분|라운드|팀 A|팀 B") fail();
    const games = catalog(state), lookup = new Map(), used = new Set(), entries = [];
    const signature = (group,left,right) => JSON.stringify([group,left,right]);
    for (const [key,game] of games) {
      const id = signature(game.group,game.left.trim(),game.right.trim());
      if (!lookup.has(id)) lookup.set(id,[]);
      lookup.get(id).push(key);
    }
    for (const values of rows.slice(1)) {
      const [group,number,left,right,,,,note] = values.map(value => String(value ?? "").trim());
      if (values.every(value => !String(value ?? "").trim())) continue;
      const round = Number(number);
      if (!integer(round,1,100000)) fail();
      if (!left && !right && /휴식|쉬는 라운드|빈 라운드/.test(note)) {
        entries.push({number:round,note}); continue;
      }
      if (!right) {
        if (state.schedule.family === "knockout" && note === "부전승") continue;
        if (state.schedule.family !== "league" || note !== "쉬는 팀") fail();
        const card = state.schedule.sets.findIndex(set => set.title === group);
        if (card < 0) fail();
        const set = state.schedule.sets[card], logical = TeamFixtures.league(set.ids,set.limit)[round-1];
        const candidates = logical?.idle.filter(team => teamLabel(state,team).trim() === left) ?? [];
        if (candidates.length !== 1) fail();
        entries.push({number:round,card,idle:{card,team:candidates[0]}}); continue;
      }
      let key;
      if (state.schedule.family === "knockout") {
        const id = note.match(/^(\d+)경기$/);
        if (!id) fail();
        key = Number(id[1]);
        const game = games.get(key);
        if (!game || game.group !== group || game.left.trim() !== left || game.right.trim() !== right) fail();
      } else {
        key = lookup.get(signature(group,left,right))?.find(candidate => !used.has(candidate));
      }
      if (key === undefined || used.has(key)) fail();
      used.add(key); entries.push({number:round,key,card:games.get(key).cardIndex});
    }
    // Old split leagues sometimes numbered each card independently. Preserve
    // those local round numbers instead of inventing a new global timetable.
    const phase = card => state.schedule.sets[card].phase ?? (state.schedule.sets[card].title.includes("2차 · ") ? 2 : 1);
    const firstPhase = entries.filter(entry => entry.key !== undefined && state.schedule.family === "league" && phase(entry.card) === 1);
    const secondPhase = entries.filter(entry => entry.key !== undefined && state.schedule.family === "league" && phase(entry.card) === 2);
    const perCard = firstPhase.length > 0 && secondPhase.length > 0 &&
      Math.min(...secondPhase.map(entry => entry.number)) <= Math.max(...firstPhase.map(entry => entry.number));
    const grouped = new Map();
    for (const entry of entries) {
      if (perCard && entry.card === undefined) fail();
      const id = (perCard ? entry.card+":" : "")+entry.number;
      if (!grouped.has(id)) grouped.set(id,{number:entry.number,games:[],...(perCard ? {card:entry.card} : {})});
      const round = grouped.get(id);
      if (entry.key !== undefined) round.games.push(entry.key);
      if (entry.idle) (round.idle ??= []).push(entry.idle);
      if (entry.note) round.note = entry.note;
    }
    const order = {version:1,...(perCard ? {perCard:true} : {}),rounds:[...grouped.values()].sort((a,b) =>
      (a.card ?? 0)-(b.card ?? 0) || a.number-b.number)};
    validate(state,order);
    return order;
  }
  return {validate,capture,materialize,fromWorksheet};
})();

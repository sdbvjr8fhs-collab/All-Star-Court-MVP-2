import { getCharacter } from "../players.js";
import { drawCharacterAvatar } from "./characterRenderer.js";

const WIDTH = 800;
const HEIGHT = 420;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function createInitialPrototypeState(profile) {
  return {
    sport: profile.sport,
    scoreBlue: 0, scoreRed: 0, spBlue: 0, spRed: 0,
    setsBlue: 0, setsRed: 0, gamesBlue: 0, gamesRed: 0,
    inning: 1, hole: 1, period: 1, inTiebreak: false, matchEndsAt: 0,
    penaltyPhase: false, penaltyRound: 0, penaltiesBlue: 0, penaltiesRed: 0,
    countdownEndsAt: Date.now() + 3000, activeBlueUid: "", activeRedUid: "", playerStats: {},
    blueY: 210, redY: 210, ballX: 400, ballY: 210, ballVX: 0, ballVY: 0,
    playerPositions: {}, ballLive: false, ballTargetTeam: "", ballTargetUid: "", ballContactedUid: "", ballMissed: false,
    blueBoostUntil: 0, redBoostUntil: 0, blueBoostFactor: 1, redBoostFactor: 1,
    winner: "", prompt: profile.prompts[0].text, promptIndex: 0, roundNumber: 0,
    roundEndsAt: 0, lastResult: "", actionBlue: "", actionRed: "", updatedAt: Date.now()
  };
}

function drawScene(ctx, profile, state) {
  const colors = profile.colors;
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.lineWidth = 4;
  ctx.strokeStyle = "rgba(255,255,255,.82)";
  ctx.fillStyle = colors.surface;

  if (profile.scene === "court" || profile.scene === "pickleball" || profile.scene === "badminton" || profile.scene === "volleyball") {
    ctx.fillRect(38, 38, WIDTH - 76, HEIGHT - 76);
    ctx.strokeRect(38, 38, WIDTH - 76, HEIGHT - 76);
    if (profile.scene === "pickleball") {
      ctx.fillStyle = "rgba(255,255,255,.14)";
      ctx.fillRect(WIDTH / 2 - 46, 38, 92, HEIGHT - 76);
      ctx.beginPath(); ctx.moveTo(38, HEIGHT / 2); ctx.lineTo(WIDTH - 38, HEIGHT / 2); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(WIDTH / 2, 38); ctx.lineTo(WIDTH / 2, HEIGHT - 38); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(38, HEIGHT / 2); ctx.lineTo(WIDTH - 38, HEIGHT / 2); ctx.stroke();
  } else if (profile.scene === "basketball") {
    ctx.fillRect(38, 38, WIDTH - 76, HEIGHT - 76);
    ctx.strokeRect(38, 38, WIDTH - 76, HEIGHT - 76);
    ctx.beginPath(); ctx.moveTo(WIDTH / 2, 38); ctx.lineTo(WIDTH / 2, HEIGHT - 38); ctx.stroke();
    for (const x of [80, WIDTH - 80]) {
      ctx.beginPath(); ctx.arc(x, HEIGHT / 2, 76, -Math.PI / 2, Math.PI / 2); ctx.stroke();
      ctx.strokeRect(x - 10, HEIGHT / 2 - 34, 10, 68);
      ctx.beginPath(); ctx.arc(x + (x < WIDTH / 2 ? 16 : -16), HEIGHT / 2, 13, 0, Math.PI * 2); ctx.stroke();
    }
  } else if (profile.scene === "football") {
    ctx.fillRect(38, 38, WIDTH - 76, HEIGHT - 76);
    ctx.strokeRect(38, 38, WIDTH - 76, HEIGHT - 76);
    ctx.beginPath(); ctx.moveTo(WIDTH / 2, 38); ctx.lineTo(WIDTH / 2, HEIGHT - 38); ctx.stroke();
    ctx.beginPath(); ctx.arc(WIDTH / 2, HEIGHT / 2, 64, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeRect(38, HEIGHT / 2 - 85, 70, 170); ctx.strokeRect(WIDTH - 108, HEIGHT / 2 - 85, 70, 170);
  } else if (profile.scene === "baseball") {
    ctx.fillRect(38, 38, WIDTH - 76, HEIGHT - 76);
    ctx.beginPath(); ctx.moveTo(WIDTH / 2, HEIGHT / 2); ctx.lineTo(140, 300); ctx.lineTo(WIDTH / 2, 78); ctx.lineTo(WIDTH - 140, 300); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.arc(WIDTH / 2, HEIGHT / 2 + 40, 22, 0, Math.PI * 2); ctx.stroke();
    for (const [x, y] of [[140, 300], [WIDTH / 2, 78], [WIDTH - 140, 300]]) { ctx.fillStyle = "#fff"; ctx.fillRect(x - 6, y - 6, 12, 12); }
  } else if (profile.scene === "golf") {
    ctx.fillStyle = "#91c5e8"; ctx.fillRect(0, 0, WIDTH, HEIGHT * .53);
    ctx.fillStyle = colors.surface; ctx.beginPath(); ctx.ellipse(WIDTH / 2, 300, 280, 120, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#62a66b"; ctx.beginPath(); ctx.ellipse(WIDTH / 2, 300, 280, 120, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.fillRect(WIDTH / 2 + 90, 118, 4, 185);
    ctx.fillStyle = colors.accent; ctx.beginPath(); ctx.moveTo(WIDTH / 2 + 94, 120); ctx.lineTo(WIDTH / 2 + 150, 135); ctx.lineTo(WIDTH / 2 + 94, 150); ctx.fill();
    ctx.fillStyle = "#17241c"; ctx.beginPath(); ctx.ellipse(WIDTH / 2 + 90, 304, 17, 8, 0, 0, Math.PI * 2); ctx.fill();
  } else if (profile.scene === "billiards") {
    ctx.fillStyle = "#78492e"; ctx.fillRect(25, 25, WIDTH - 50, HEIGHT - 50);
    ctx.fillStyle = colors.surface; ctx.fillRect(45, 45, WIDTH - 90, HEIGHT - 90);
    for (const [x, y] of [[45,45],[WIDTH/2,45],[WIDTH-45,45],[45,HEIGHT-45],[WIDTH/2,HEIGHT-45],[WIDTH-45,HEIGHT-45]]) {
      ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.fill();
    }
    for (const [x, y, color] of [[270,205,"#fff"],[390,175,"#f43f5e"],[425,218,"#eab308"],[470,165,"#3b82f6"],[465,250,"#a855f7"]]) {
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fill();
    }
  }

  // 每種運動有自己的球具圖形，用幾何圖案維持輕量並避免外部美術素材依賴。
  const cx = WIDTH / 2;
  const cy = HEIGHT / 2 + 2;
  ctx.fillStyle = colors.accent;
  if (profile.scene === "badminton") {
    ctx.beginPath(); ctx.ellipse(cx, cy, 13, 22, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 12, cy); ctx.lineTo(cx, cy + 20); ctx.lineTo(cx + 12, cy); ctx.stroke();
  } else if (profile.scene === "basketball" || profile.scene === "football" || profile.scene === "baseball") {
    ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(20,20,20,.8)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, 10, -.9, 1.1); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(cx, cy, 14, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "rgba(8,13,25,.78)";
  ctx.fillRect(88, 92, WIDTH - 176, 104);
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "bold 23px system-ui";
  ctx.fillText(profile.title, WIDTH / 2, 118);
  ctx.font = "bold 18px system-ui";
  ctx.fillText(state.prompt || profile.prompts[0].text, WIDTH / 2, 158, WIDTH - 210);
  ctx.font = "bold 35px system-ui";
  ctx.fillStyle = "#54a1ff"; ctx.fillText(String(state.scoreBlue ?? 0), WIDTH * .28, 240);
  ctx.fillStyle = "#ff7272"; ctx.fillText(String(state.scoreRed ?? 0), WIDTH * .72, 240);
  if (state.lastResult) {
    ctx.font = "bold 15px system-ui"; ctx.fillStyle = colors.accent;
    ctx.fillText(state.lastResult, WIDTH / 2, 224);
  }
}

export function createPrototypeEngine(profile, { canvas, team, uid, players, choices, onInput, onState, onFinish }) {
  let state = createInitialPrototypeState(profile);
  let inputs = {};
  let authority = false;
  let stopped = false;
  let frame = 0;
  let lastFrame = 0;
  let lastPublish = 0;
  let playersState = players ?? {};
  let choicesState = choices ?? {};
  let seenActionSeq = {};
  let seenSkillAt = {};
  let answered = new Set();
  let skillArmed = new Set();
  let expectedAction = profile.prompts[0].expected;
  let lastAiRound = { blue: -1, red: -1 };
  let finishSent = false;
  const ctx = canvas.getContext("2d");

  function resize() {
    const box = canvas.getBoundingClientRect();
    const dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
    const width = Math.max(1, Math.round(box.width * dpr));
    const height = Math.max(1, Math.round(box.height * dpr));
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    ctx.setTransform(canvas.width / WIDTH, 0, 0, canvas.height / HEIGHT, 0, 0);
  }

  function ensurePlayerPositions() {
    state.playerPositions ??= {};
    for (const teamName of ["blue", "red"]) {
      const roster = teamRoster(teamName);
      roster.forEach((player, index) => {
        if (state.playerPositions[player.uid]) return;
        const gap = 190 / (roster.length + 1);
        state.playerPositions[player.uid] = {
          x: teamName === "blue" ? 150 + index * 35 : WIDTH - 150 - index * 35,
          y: 130 + gap * (index + 1)
        };
      });
    }
  }

  function drawPlayerMarkers() {
    ensurePlayerPositions();
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    for (const player of Object.values(playersState)) {
      const position = state.playerPositions[player.uid];
      const character = getCharacter(choicesState[player.uid]?.characterId);
      if (!position || !character) continue;
      const active = player.uid === state.activeBlueUid || player.uid === state.activeRedUid;
      const charged = state[player.team === "blue" ? "spBlue" : "spRed"] >= 100 && player.uid === (player.team === "blue" ? state.activeBlueUid : state.activeRedUid);
      const size = profile.rules.requiresContact ? .82 : .7;
      drawCharacterAvatar(ctx, {
        player, character, x: position.x, groundY: position.y + 43, scale: size,
        team: player.team, active: charged || player.uid === state.ballContactedUid,
        motionTime: reducedMotion ? 0 : performance.now() + (active ? 0 : 180)
      });
    }
  }

  function drawArcadeBall() {
    if (!profile.rules.requiresContact || (!state.ballLive && !state.ballContactedUid)) return;
    ctx.save();
    if (state.ballLive) {
      ctx.strokeStyle = profile.colors.accent;
      ctx.lineWidth = 4;
      ctx.globalAlpha = .4;
      ctx.beginPath(); ctx.moveTo(state.ballStartX ?? state.ballX, state.ballStartY ?? state.ballY); ctx.lineTo(state.ballX, state.ballY); ctx.stroke();
    }
    const radius = state.ballContactedUid ? 14 : 11;
    ctx.shadowColor = profile.colors.accent; ctx.shadowBlur = state.ballContactedUid ? 20 : 10;
    ctx.fillStyle = profile.sport === "basketball" ? "#f18432" : "#f4f0dc";
    ctx.beginPath(); ctx.arc(state.ballX, state.ballY, radius, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0; ctx.strokeStyle = "rgba(30,35,45,.9)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(state.ballX, state.ballY, radius * .68, -.75, 1.2); ctx.stroke();
    ctx.restore();
  }

  function render() {
    resize(); drawScene(ctx, profile, state);
    drawPlayerMarkers(); drawArcadeBall();
  }

  function teamRoster(teamName) {
    return Object.values(playersState).filter((player) => player.team === teamName);
  }

  function statFor(playerUid) {
    state.playerStats ??= {};
    state.playerStats[playerUid] ??= { points: 0, assists: 0, blocks: 0, steals: 0, skillsUsed: 0, actionsCorrect: 0, actionsWrong: 0, strokes: 0 };
    return state.playerStats[playerUid];
  }

  function beginRound(now) {
    const index = (state.promptIndex ?? 0) % profile.prompts.length;
    state.roundNumber = (state.roundNumber ?? 0) + 1;
    const prompt = profile.rules.kind === "timed" && state.penaltyPhase
      ? { text: "點球大戰：抓時機射門", expected: "shoot" }
      : profile.prompts[index];
    expectedAction = prompt.expected;
    const bluePlayers = teamRoster("blue");
    const redPlayers = teamRoster("red");
    const playerTurn = profile.rules.requiresContact ? state.roundNumber - 1 : index;
    state.activeBlueUid = bluePlayers[playerTurn % Math.max(1, bluePlayers.length)]?.uid ?? "";
    state.activeRedUid = redPlayers[playerTurn % Math.max(1, redPlayers.length)]?.uid ?? "";
    const kind = profile.rules.kind;
    const phase = kind === "innings" ? `第 ${state.inning} 局｜` : kind === "golf" ? `第 ${state.hole} 洞｜` : kind === "timed" ? (state.penaltyPhase ? `點球第 ${state.penaltyRound + 1} 輪｜` : `${state.period === 1 ? "上半場" : "下半場"}｜`) : "";
    state.prompt = `${phase}${prompt.text}`;
    state.promptIndex = index;
    state.roundEndsAt = now + profile.roundMs;
    state.roundStartedAt = now;
    state.lastResult = "";
    state.actionBlue = "";
    state.actionRed = "";
    answered = new Set();
    lastAiRound = { blue: -1, red: -1 };
    state.roundResolved = false;
    state.ballContactedUid = "";
    state.ballMissed = false;
    state.ballLive = Boolean(profile.rules.requiresContact);
    if (profile.rules.requiresContact) {
      ensurePlayerPositions();
      state.ballTargetTeam = (state.roundNumber % 2 === 1) ? "blue" : "red";
      state.ballTargetUid = state.ballTargetTeam === "blue" ? state.activeBlueUid : state.activeRedUid;
      const target = state.playerPositions[state.ballTargetUid] ?? { x: state.ballTargetTeam === "blue" ? 220 : 580, y: 220 };
      const direction = state.ballTargetTeam === "blue" ? 1 : -1;
      const offsetY = index % 3 === 0 ? 78 : index % 3 === 1 ? -70 : 48;
      const endX = clamp(target.x + direction * 72, state.ballTargetTeam === "blue" ? 85 : 420, state.ballTargetTeam === "blue" ? 380 : 715);
      const endY = clamp(target.y + offsetY, 75, 345);
      state.ballStartX = state.ballTargetTeam === "blue" ? 650 : 150;
      state.ballStartY = clamp(210 + (index % 2 ? 52 : -48), 85, 335);
      state.ballX = state.ballStartX;
      state.ballY = state.ballStartY;
      const dx = endX - state.ballStartX;
      const dy = endY - state.ballStartY;
      const length = Math.max(1, Math.hypot(dx, dy));
      const skillAffinity = getCharacter(choicesState[state.ballTargetUid]?.characterId)?.skill?.affinity;
      const speed = skillArmed.has(state.ballTargetTeam) && skillAffinity === "speed" ? 300 : 410;
      state.ballVX = dx / length * speed;
      state.ballVY = dy / length * speed;
      state.ballEndX = endX;
      state.ballEndY = endY;
    }
  }

  function updatePlayerPositions(dt) {
    if (!profile.rules.requiresContact || dt <= 0) return;
    ensurePlayerPositions();
    for (const player of Object.values(playersState)) {
      const position = state.playerPositions[player.uid];
      const input = inputs[player.uid] ?? {};
      let moveX = Number(input.moveX) || 0;
      let moveY = Number(input.moveY) || 0;
      let speed = (getCharacter(choicesState[player.uid]?.characterId)?.stats?.speed ?? 75) * 2.15;
      const character = getCharacter(choicesState[player.uid]?.characterId);
      if (skillArmed.has(player.team) && character?.skill?.affinity === "speed") speed *= 1.35;
      if (player.type === "ai" && player.team === state.ballTargetTeam && state.ballLive) {
        const dx = state.ballEndX - position.x;
        const dy = state.ballEndY - position.y;
        const distance = Math.hypot(dx, dy) || 1;
        moveX = dx / distance;
        moveY = dy / distance;
        speed = player.difficulty === "hard" ? 245 : player.difficulty === "easy" ? 155 : 205;
      }
      const magnitude = Math.hypot(moveX, moveY);
      if (magnitude > 1) { moveX /= magnitude; moveY /= magnitude; }
      const minX = player.team === "blue" ? 58 : WIDTH / 2 + 12;
      const maxX = player.team === "blue" ? WIDTH / 2 - 12 : WIDTH - 58;
      position.x = clamp(position.x + moveX * speed * dt, minX, maxX);
      position.y = clamp(position.y + moveY * speed * dt, 75, HEIGHT - 65);
    }
  }

  function updateArcadeBall(dt) {
    if (!profile.rules.requiresContact || !state.ballLive || dt <= 0) return;
    state.ballX += state.ballVX * dt;
    state.ballY += state.ballVY * dt;
    const eligible = teamRoster(state.ballTargetTeam);
    for (const player of eligible) {
      const position = state.playerPositions[player.uid];
      if (!position) continue;
      const distance = Math.hypot(state.ballX - position.x, state.ballY - position.y);
      const character = getCharacter(choicesState[player.uid]?.characterId);
      const controlBonus = skillArmed.has(player.team) && character?.skill?.affinity === "control" ? 24 : 0;
      const radius = 31 + ((character?.stats?.control ?? 70) - 70) * .1 + controlBonus;
      if (distance <= radius) {
        state.ballLive = false;
        state.ballContactedUid = player.uid;
        if (player.team === "blue") state.activeBlueUid = player.uid;
        else state.activeRedUid = player.uid;
        state.ballX = position.x + (player.team === "blue" ? 23 : -23);
        state.ballY = position.y - 16;
        state.lastResult = `${player.name} 接球成功！快出手`;
        return;
      }
    }
    if (Math.hypot(state.ballEndX - state.ballX, state.ballEndY - state.ballY) < 12) {
      state.ballLive = false;
      state.ballMissed = true;
      state.lastResult = "球已飛過接球點";
    }
  }

  function awardTurnover(teamName, playerUid, resultText) {
    const player = Object.values(playersState).find((candidate) => candidate.uid === playerUid);
    const character = getCharacter(choicesState[playerUid]?.characterId);
    if (player && skillArmed.has(teamName) && character?.skill?.affinity === "defense") {
      skillArmed.delete(teamName);
      state.roundResolved = true;
      state.lastResult = `${character.skill.name} 發動，救回這球！`;
      return;
    }
    const scoringTeam = teamName === "blue" ? "red" : "blue";
    const scoreKey = scoringTeam === "blue" ? "scoreBlue" : "scoreRed";
    const otherKey = scoringTeam === "blue" ? "scoreRed" : "scoreBlue";
    state[scoreKey] += 1;
    const opponentUid = scoringTeam === "blue" ? state.activeBlueUid : state.activeRedUid;
    if (opponentUid) statFor(opponentUid).points += 1;
    if (state[scoreKey] >= profile.rules.target && state[scoreKey] - state[otherKey] >= (profile.rules.winBy ?? 0)) state.winner = scoringTeam;
    state.roundResolved = true;
    state.lastResult = `${scoringTeam === "blue" ? "藍隊" : "紅隊"} ${resultText}`;
  }

  function scoreSetPoint(teamName) {
    const rules = profile.rules;
    const ownKey = teamName === "blue" ? "scoreBlue" : "scoreRed";
    const otherKey = teamName === "blue" ? "scoreRed" : "scoreBlue";
    const ownSetsKey = teamName === "blue" ? "setsBlue" : "setsRed";
    const setTarget = profile.sport === "volleyball" && state.setsBlue + state.setsRed === 4 ? rules.finalTarget : rules.target;
    state[ownKey] += 1;
    const reachedCap = rules.cap && state[ownKey] >= rules.cap;
    if (reachedCap || (state[ownKey] >= setTarget && state[ownKey] - state[otherKey] >= rules.winBy)) {
      state[ownSetsKey] += 1;
      state.scoreBlue = 0;
      state.scoreRed = 0;
      if (state[ownSetsKey] >= rules.setsToWin) state.winner = teamName;
      state.lastResult = `${teamName === "blue" ? "藍隊" : "紅隊"} 拿下一局`;
    }
  }

  function finishTennisSet(teamName) {
    const ownKey = teamName === "blue" ? "setsBlue" : "setsRed";
    state[ownKey] += 1;
    state.scoreBlue = 0;
    state.scoreRed = 0;
    state.gamesBlue = 0;
    state.gamesRed = 0;
    state.inTiebreak = false;
    if (state[ownKey] >= profile.rules.setsToWin) state.winner = teamName;
    state.lastResult = `${teamName === "blue" ? "藍隊" : "紅隊"} 贏下一盤`;
  }

  function finishTennisGame(teamName, tiebreak = false) {
    const ownKey = teamName === "blue" ? "gamesBlue" : "gamesRed";
    const otherKey = teamName === "blue" ? "gamesRed" : "gamesBlue";
    state[ownKey] += 1;
    state.scoreBlue = 0;
    state.scoreRed = 0;
    if (tiebreak || (state[ownKey] >= profile.rules.gamesToWin && state[ownKey] - state[otherKey] >= 2)) {
      finishTennisSet(teamName);
    } else if (state.gamesBlue === 6 && state.gamesRed === 6) {
      state.inTiebreak = true;
    }
  }

  function scoreTennisPoint(teamName) {
    const ownKey = teamName === "blue" ? "scoreBlue" : "scoreRed";
    const otherKey = teamName === "blue" ? "scoreRed" : "scoreBlue";
    if (state.inTiebreak) {
      state[ownKey] += 1;
      if (state[ownKey] >= profile.rules.tiebreakTo && state[ownKey] - state[otherKey] >= 2) finishTennisGame(teamName, true);
      return;
    }
    const own = state[ownKey];
    const other = state[otherKey];
    if (own === 4) {
      finishTennisGame(teamName);
    } else if (own === 3 && other === 3) {
      state[ownKey] = 4;
    } else if (other === 4) {
      state[otherKey] = 3;
      state[ownKey] = 3;
    } else if (own >= 3 && other < 3) {
      finishTennisGame(teamName);
    } else {
      state[ownKey] += 1;
    }
  }

  function award(player, bonus = false, action = "") {
    const teamName = player.team;
    const scoreKey = teamName === "blue" ? "scoreBlue" : "scoreRed";
    const spKey = teamName === "blue" ? "spBlue" : "spRed";
    const playerStats = statFor(player.uid);
    const character = getCharacter(choicesState[player.uid]?.characterId);
    state[spKey] = Math.min(100, state[spKey] + 20 * (character?.spRate ?? 1));
    if (bonus && character?.skill?.affinity === "team") state[spKey] = Math.min(100, state[spKey] + 25 * (character?.spRate ?? 1));
    if (bonus && character?.skill?.affinity === "spin") state[spKey] = Math.min(100, state[spKey] + 20 * (character?.spRate ?? 1));
    const rules = profile.rules;
    const multipliers = bonus ? 2 : 1;
    if (action === "pass" || action === "screen") playerStats.assists += 1;
    if (action === "block") playerStats.blocks += 1;
    if (action === "steal") playerStats.steals += 1;
    if (rules.kind === "tennis") {
      for (let point = 0; point < multipliers && !state.winner; point += 1) scoreTennisPoint(teamName);
      playerStats.points += multipliers;
    } else if (rules.kind === "sets") {
      if (rules.scoreActions && !rules.scoreActions.includes(action)) {
        state.lastResult = `${teamName === "blue" ? "藍隊" : "紅隊"} 完成安全球，未取得進球分`;
        return;
      }
      for (let point = 0; point < multipliers && !state.winner; point += 1) scoreSetPoint(teamName);
      playerStats.points += multipliers;
    } else if (rules.kind === "golf") {
      const strokes = Math.max(1, rules.correctStrokes - (bonus ? 1 : 0));
      state[scoreKey] += strokes;
      playerStats.strokes += strokes;
    } else if (rules.kind === "basketball") {
      const powerPassive = character?.passive?.focus === "power" && action === "drive" ? 1 : 0;
      const points = ((rules.actionPoints[action] ?? 1) + powerPassive) * multipliers;
      state[scoreKey] += points;
      playerStats.points += points;
      const otherScore = state[teamName === "blue" ? "scoreRed" : "scoreBlue"];
      if (state[scoreKey] >= rules.target && state[scoreKey] - otherScore >= rules.winBy) state.winner = teamName;
    } else if (rules.kind === "race") {
      const scores = !rules.scoreActions || rules.scoreActions.includes(action);
      if (scores) {
        state[scoreKey] += multipliers;
        playerStats.points += multipliers;
        const otherScore = state[teamName === "blue" ? "scoreRed" : "scoreBlue"];
        if (state[scoreKey] >= rules.target && state[scoreKey] - otherScore >= (rules.winBy ?? 0)) state.winner = teamName;
      } else {
        const label = profile.actions.find((item) => item.id === action)?.label ?? "操作";
        state.lastResult = action === "safety"
          ? `${teamName === "blue" ? "藍隊" : "紅隊"} 做出安全球，取得防守位置`
          : `${teamName === "blue" ? "藍隊" : "紅隊"} 完成${label}，等待得分機會`;
        return;
      }
    } else if (rules.kind === "timed") {
      if (rules.scoreActions && !rules.scoreActions.includes(action)) {
        state.lastResult = action === "pass"
          ? `${teamName === "blue" ? "藍隊" : "紅隊"} 完成傳球` 
          : `${teamName === "blue" ? "藍隊" : "紅隊"} 完成盤帶`;
        return;
      }
      if (state.penaltyPhase) {
        const penaltyKey = teamName === "blue" ? "penaltiesBlue" : "penaltiesRed";
        state[penaltyKey] += multipliers;
        playerStats.points += multipliers;
      } else {
        state[scoreKey] += multipliers;
        playerStats.points += multipliers;
      }
    } else {
      state[scoreKey] += multipliers;
      playerStats.points += multipliers;
    }
    if (!state.winner && !state.lastResult.includes("拿下一局") && !state.lastResult.includes("贏下一盤")) {
      const result = bonus ? `發動「${character?.skill?.name ?? "必殺技"}」成功！` : "成功！";
      state.lastResult = `${teamName === "blue" ? "藍隊" : "紅隊"} ${result}`;
    }
  }

  function resolveAction(player, action, now) {
    const activeUid = player?.team === "blue" ? state.activeBlueUid : state.activeRedUid;
    const control = getCharacter(choicesState[player?.uid]?.characterId)?.stats?.control ?? 70;
    const reactionGrace = Math.max(0, control - 60) * 8;
    if (!player || player.uid !== activeUid || answered.has(player.team) || now > state.roundEndsAt + reactionGrace) return;
    if (profile.rules.requiresContact && (state.ballTargetTeam !== player.team || state.ballContactedUid !== player.uid)) return;
    answered.add(player.team);
    const actionKey = player.team === "blue" ? "actionBlue" : "actionRed";
    state[actionKey] = action;
    const skillReady = skillArmed.has(player.team);
    const skillAffinity = getCharacter(choicesState[player.uid]?.characterId)?.skill?.affinity;
    const skillSavesAction = skillReady && skillAffinity === "control";
    if (action === expectedAction || skillSavesAction) {
      skillArmed.delete(player.team);
      statFor(player.uid).actionsCorrect += 1;
      award(player, skillReady, skillSavesAction && action !== expectedAction ? expectedAction : action);
      if (skillSavesAction && action !== expectedAction) state.lastResult = `${getCharacter(choicesState[player.uid]?.characterId)?.skill?.name} 精準修正了失誤`;
      if (profile.rules.requiresContact) state.roundResolved = true;
    } else {
      statFor(player.uid).actionsWrong += 1;
      if (profile.rules.kind === "golf") {
        const scoreKey = player.team === "blue" ? "scoreBlue" : "scoreRed";
        const defense = getCharacter(choicesState[player.uid]?.characterId)?.stats?.defense ?? 70;
        const penalty = Math.max(2, profile.rules.missStrokes - Math.floor(defense / 35));
        state[scoreKey] += penalty;
        statFor(player.uid).strokes += penalty;
      }
      if (profile.rules.requiresContact) awardTurnover(player.team, player.uid, "接球後處理失誤，送對方一分");
      else state.lastResult = `${player.team === "blue" ? "藍隊" : "紅隊"} 判斷失誤`;
    }
  }

  function applyInputs(now) {
    for (const teamName of ["blue", "red"]) {
      const activeUid = teamName === "blue" ? state.activeBlueUid : state.activeRedUid;
      const player = Object.values(playersState).find((candidate) => candidate.uid === activeUid);
      if (!player) continue;
      const input = inputs[player.uid] ?? {};
      if (player.type === "human") {
        const sequence = input.actionSeq ?? 0;
        if (sequence > (seenActionSeq[player.uid] ?? 0)) {
          seenActionSeq[player.uid] = sequence;
          resolveAction(player, input.action, now);
        }
        if (input.skillAt > (seenSkillAt[player.uid] ?? 0)) {
          seenSkillAt[player.uid] = input.skillAt;
          const spKey = player.team === "blue" ? "spBlue" : "spRed";
          // 技能文字保留角色原文；原型中統一為下一次成功操作的賽制加成。
          if (state[spKey] >= 100) {
            state[spKey] = 0;
            skillArmed.add(player.team);
            statFor(player.uid).skillsUsed += 1;
            state.lastResult = `${getCharacter(choicesState[player.uid]?.characterId)?.skill?.name ?? "必殺技"} 已蓄力`;
          }
        }
      } else if (player.type === "ai" && lastAiRound[teamName] !== state.promptIndex && now >= state.roundEndsAt - profile.roundMs + profile.aiDelayMs) {
        if (profile.rules.requiresContact && (teamName !== state.ballTargetTeam || state.ballContactedUid !== player.uid)) continue;
        lastAiRound[teamName] = state.promptIndex;
        const skillBonus = (getCharacter(choicesState[player.uid]?.characterId)?.stats?.control ?? 70) / 1000;
        const hitChance = Math.min(.98, (player.difficulty === "hard" ? .86 : player.difficulty === "easy" ? .42 : .66) + skillBonus);
        const spKey = teamName === "blue" ? "spBlue" : "spRed";
        const skillChance = player.difficulty === "hard" ? .85 : player.difficulty === "normal" ? .55 : .25;
        if (state[spKey] >= 100 && Math.random() < skillChance) {
          state[spKey] = 0;
          skillArmed.add(teamName);
          statFor(player.uid).skillsUsed += 1;
        }
        const aiAction = Math.random() < hitChance ? expectedAction : profile.actions.find((item) => item.id !== expectedAction)?.id;
        resolveAction(player, aiAction, now);
        const opponentSpKey = teamName === "blue" ? "spRed" : "spBlue";
        if (player.difficulty === "hard" && aiAction === expectedAction && state[opponentSpKey] >= 100 && Math.random() < .35) {
          state[opponentSpKey] = 75;
          statFor(player.uid).blocks += 1;
          state.lastResult = "傳奇 AI 預判反制了對手必殺技";
        }
      }
    }
  }

  function step(now, dt) {
    if (state.winner) return;
    if (state.countdownEndsAt && now < state.countdownEndsAt) return;
    updatePlayerPositions(dt);
    updateArcadeBall(dt);
    const rules = profile.rules;
    if (rules.kind === "timed") {
      if (!state.matchEndsAt) state.matchEndsAt = Math.max(now, state.countdownEndsAt || now) + rules.matchMs;
      const elapsed = rules.matchMs - Math.max(0, state.matchEndsAt - now);
      state.period = elapsed >= rules.matchMs / 2 ? 2 : 1;
      if (now >= state.matchEndsAt && !state.penaltyPhase) {
        if (state.scoreBlue !== state.scoreRed) {
          state.winner = state.scoreBlue > state.scoreRed ? "blue" : "red";
          state.lastResult = "終場哨響";
          return;
        }
        state.penaltyPhase = true;
        state.penaltyRound = 0;
        state.lastResult = "進入點球大戰";
        beginRound(now);
      }
    }
    applyInputs(now);
    if (now >= state.roundEndsAt + 550) {
      if (rules.requiresContact && !state.roundResolved) {
        const playerUid = state.ballContactedUid || state.ballTargetUid;
        if (playerUid) statFor(playerUid).actionsWrong += 1;
        awardTurnover(state.ballTargetTeam, playerUid, state.ballContactedUid ? "持球超時，失去球權" : "漏接，對方得分");
      }
      if (rules.kind === "golf") {
        for (const teamName of ["blue", "red"]) {
          if (!answered.has(teamName)) state[teamName === "blue" ? "scoreBlue" : "scoreRed"] += rules.missStrokes;
        }
        state.hole += 1;
        if (state.hole > rules.holes && state.scoreBlue !== state.scoreRed) state.winner = state.scoreBlue < state.scoreRed ? "blue" : "red";
      } else if (rules.kind === "innings") {
        state.inning += 1;
        if (state.inning > rules.innings && state.scoreBlue !== state.scoreRed) state.winner = state.scoreBlue > state.scoreRed ? "blue" : "red";
      } else if (rules.kind === "timed" && state.penaltyPhase) {
        state.penaltyRound += 1;
        if (state.penaltyRound >= 5 && state.penaltiesBlue !== state.penaltiesRed) state.winner = state.penaltiesBlue > state.penaltiesRed ? "blue" : "red";
      }
      if (state.winner) return;
      if (!rules.requiresContact || state.roundNumber % 2 === 0) {
        state.promptIndex = ((state.promptIndex ?? 0) + 1) % profile.prompts.length;
      }
      beginRound(now);
    }
  }

  function tick(timestamp) {
    if (stopped) return;
    if (authority) {
      const now = Date.now();
      const dt = lastFrame ? Math.min((timestamp - lastFrame) / 1000, .05) : 0;
      lastFrame = timestamp;
      if (state.countdownEndsAt && now < state.countdownEndsAt) {
        state.prompt = `比賽倒數 ${Math.ceil((state.countdownEndsAt - now) / 1000)}`;
      } else {
        if (!state.roundEndsAt) beginRound(now);
        step(now, dt);
      }
      if (timestamp - lastPublish >= 100) {
        lastPublish = timestamp;
        state.updatedAt = Date.now();
        onState({ ...state });
      }
      if (state.winner && !finishSent) { finishSent = true; onFinish(state.winner); }
    }
    render();
    frame = requestAnimationFrame(tick);
  }

  function setSnapshot(next) { if (!authority && next) state = { ...next }; render(); }
  function setAuthority(nextValue) {
    const next = Boolean(nextValue);
    if (next === authority) return;
    authority = next;
    lastFrame = 0;
    if (authority && !state.winner && (!state.roundEndsAt || state.roundEndsAt < Date.now())) beginRound(Date.now());
    if (authority && state.roundEndsAt > Date.now()) expectedAction = profile.prompts[state.promptIndex % profile.prompts.length].expected;
  }
  function start(initial) {
    stopped = false;
    if (initial) state = { ...initial };
    if (!frame) frame = requestAnimationFrame(tick);
  }
  function stop() { stopped = true; if (frame) cancelAnimationFrame(frame); frame = 0; }

  return {
    start, stop, setSnapshot,
    setInputs(next) { inputs = next ?? {}; },
    setPlayers(next) { playersState = next ?? {}; },
    setChoices(next) { choicesState = next ?? {}; },
    setAuthority,
    sendInput(direction, skill = false) { onInput(direction, skill); },
    sendMove(moveX, moveY) { onInput(null, false, "", moveX, moveY); },
    sendAction(action) { onInput(null, false, action); },
    getState() { return { ...state }; },
    getTeam() { return team; },
    getUid() { return uid; }
  };
}

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function drawEquipment(ctx, sport, accent, time, facing) {
  const sway = Math.sin(time / 310) * 2;
  const handX = 20 * facing;
  const handY = -29 + sway;
  ctx.save();
  ctx.translate(handX, handY);
  ctx.strokeStyle = "#f4d2b2";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  if (["tableTennis", "tennis", "pickleball", "badminton"].includes(sport)) {
    ctx.strokeStyle = accent; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(12 * facing, -12); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(20 * facing, -22, sport === "badminton" ? 10 : 9, sport === "badminton" ? 14 : 11, facing * -.35, 0, Math.PI * 2);
    ctx.fillStyle = sport === "tableTennis" ? "#f55362" : sport === "badminton" ? "#f2f1d2" : "#cbeaff";
    ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = "#fff"; ctx.stroke();
    if (sport !== "badminton") {
      ctx.strokeStyle = "rgba(255,255,255,.82)"; ctx.lineWidth = 1;
      for (let line = -5; line <= 5; line += 5) {
        ctx.beginPath(); ctx.moveTo(15 * facing + line, -29); ctx.lineTo(25 * facing + line, -15); ctx.stroke();
      }
    }
  } else if (["basketball", "football", "volleyball"].includes(sport)) {
    ctx.fillStyle = sport === "basketball" ? "#ee8235" : sport === "volleyball" ? "#f4f2df" : "#fff";
    ctx.beginPath(); ctx.arc(17 * facing, -16, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = sport === "football" ? "#17252d" : "#78451f"; ctx.lineWidth = 1.5; ctx.stroke();
    if (sport !== "volleyball") {
      ctx.beginPath(); ctx.arc(17 * facing, -16, 5.5, -.9, 1.1); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(10 * facing, -21); ctx.quadraticCurveTo(20 * facing, -13, 25 * facing, -20); ctx.stroke();
    }
  } else if (sport === "baseball") {
    ctx.strokeStyle = "#f3d19a"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(18 * facing, -26); ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(22 * facing, -12, 4, 0, Math.PI * 2); ctx.fill();
  } else if (sport === "golf") {
    ctx.strokeStyle = "#e6e8ed"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(20 * facing, -39); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(17 * facing, -40); ctx.lineTo(26 * facing, -39); ctx.stroke();
  } else if (sport === "billiards") {
    ctx.strokeStyle = "#e6c78f"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-2 * facing, 2); ctx.lineTo(29 * facing, -38); ctx.stroke();
    ctx.strokeStyle = "#f5f1e8"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(23 * facing, -31); ctx.lineTo(29 * facing, -38); ctx.stroke();
  }
  ctx.restore();
}

export function drawCharacterAvatar(ctx, { player, character, x, groundY, scale = 1, team = "blue", active = false, motionTime = 0 } = {}) {
  if (!ctx || !player || !character) return;
  const model = character.model ?? {};
  const height = clamp(model.height ?? 1, .82, 1.2);
  const build = clamp(model.build ?? 1, .8, 1.2);
  const skin = model.skin ?? "#e7b995";
  const hair = model.hairColor ?? "#22232b";
  const accent = character.avatar?.accent ?? "#ffe36e";
  const jersey = character.avatar?.color ?? (team === "blue" ? "#3479c5" : "#be4c4e");
  const facing = team === "blue" ? 1 : -1;
  const idle = Math.sin(motionTime / 250 + (model.index ?? 0) * .7);
  const bob = motionTime ? idle * 2.4 : 0;
  const swing = motionTime ? Math.sin(motionTime / 210 + (model.index ?? 0)) * .12 : 0;

  ctx.save();
  ctx.translate(x, groundY + bob);
  ctx.scale(scale, scale);
  ctx.fillStyle = "rgba(2,8,19,.38)";
  ctx.beginPath(); ctx.ellipse(0, 3, 23 * build, 5, 0, 0, Math.PI * 2); ctx.fill();

  if (active) {
    ctx.save();
    ctx.shadowColor = "#ffd166"; ctx.shadowBlur = 20;
    ctx.strokeStyle = "rgba(255,209,102,.8)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, -34 * height, 30 * build, 49 * height, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  drawEquipment(ctx, player.sport, accent, motionTime, facing);

  const shoulderY = -47 * height;
  const hipY = -14 * height;
  ctx.lineCap = "round";
  ctx.strokeStyle = "#142136"; ctx.lineWidth = 8 * build;
  ctx.beginPath(); ctx.moveTo(-8 * build, hipY); ctx.lineTo(-11 * build, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8 * build, hipY); ctx.lineTo(11 * build, 0); ctx.stroke();
  ctx.strokeStyle = accent; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-11 * build, 0); ctx.lineTo(-17 * build, 1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(11 * build, 0); ctx.lineTo(17 * build, 1); ctx.stroke();

  const armSpan = clamp(model.armSpan ?? 1, .82, 1.18);
  ctx.strokeStyle = skin; ctx.lineWidth = 8 * build;
  ctx.beginPath(); ctx.moveTo(-12 * build, shoulderY + 4); ctx.quadraticCurveTo(-25 * build * armSpan, -36 + swing * 18, -21 * build * facing * armSpan, -27 + swing * 25); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12 * build, shoulderY + 4); ctx.quadraticCurveTo(24 * build * armSpan, -38 - swing * 18, 20 * build * facing * armSpan, -28 - swing * 23); ctx.stroke();
  ctx.fillStyle = skin;
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.arc(side * 21 * build * (side === facing ? 1 : .86), side === facing ? -27 + swing * 25 : -28 - swing * 23, 4.5 * build, 0, Math.PI * 2); ctx.fill();
  }

  const torsoW = 21 * build;
  roundedRect(ctx, -torsoW, shoulderY, torsoW * 2, 37 * height, 9);
  ctx.fillStyle = jersey; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = accent; ctx.stroke();
  ctx.fillStyle = accent;
  const jerseyStyle = model.jerseyStyle ?? 0;
  if (jerseyStyle % 4 === 0) {
    roundedRect(ctx, -torsoW + 4, shoulderY + 5, 4, 27 * height, 2); ctx.fill();
    roundedRect(ctx, torsoW - 8, shoulderY + 5, 4, 27 * height, 2); ctx.fill();
  } else if (jerseyStyle % 4 === 1) {
    roundedRect(ctx, -torsoW + 3, shoulderY + 12, torsoW * 2 - 6, 5, 2); ctx.fill();
  } else if (jerseyStyle % 4 === 2) {
    ctx.beginPath(); ctx.moveTo(-torsoW + 4, shoulderY + 6); ctx.lineTo(-2, shoulderY + 6); ctx.lineTo(torsoW - 4, shoulderY + 29); ctx.lineTo(2, shoulderY + 29); ctx.closePath(); ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(0, shoulderY + 11, 3 + jerseyStyle % 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "#fff"; ctx.font = "bold 12px system-ui"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(String(character.avatar?.number ?? ""), 0, shoulderY + 23 * height, torsoW * 1.65);

  const headY = shoulderY - 14 * height;
  const headR = 15 * build;
  const faceShape = model.faceShape ?? 0;
  const faceWidth = headR * (.9 + (faceShape % 5) * .045);
  const faceHeight = 17 * height * (faceShape % 2 ? .94 : 1.04);
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.ellipse(0, headY, faceWidth, faceHeight, 0, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 1.5; ctx.strokeStyle = "rgba(25,29,40,.7)"; ctx.stroke();
  ctx.fillStyle = "#fff";
  const eyeGap = 4.3 * (model.eyeSpacing ?? 1);
  ctx.beginPath(); ctx.ellipse(-eyeGap, headY - 1, 2.3, 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(eyeGap, headY - 1, 2.3, 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#253044";
  ctx.beginPath(); ctx.arc(-eyeGap, headY - 1, 1.1, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(eyeGap, headY - 1, 1.1, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8e4d4b"; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(0, headY + 5, 3.8, .2, Math.PI - .2); ctx.stroke();

  const hairStyle = model.hairStyle ?? 0;
  ctx.fillStyle = hair;
  ctx.beginPath(); ctx.ellipse(0, headY - 10, headR + 1, 9, 0, Math.PI, Math.PI * 2); ctx.fill();
  if (hairStyle % 5 === 1) {
    for (const spike of [-10, -5, 0, 5, 10]) {
      ctx.beginPath(); ctx.moveTo(spike - 3, headY - 14); ctx.lineTo(spike, headY - 23 - Math.abs(spike) % 3); ctx.lineTo(spike + 3, headY - 13); ctx.fill();
    }
  } else if (hairStyle % 5 === 2 || hairStyle % 5 === 4) {
    for (const curl of [-12, -7, -2, 3, 8, 13]) {
      ctx.beginPath(); ctx.arc(curl, headY - 14, 5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (hairStyle % 5 === 3) {
    ctx.beginPath(); ctx.ellipse(-headR + 1, headY - 2, 5, 13, -.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(headR - 1, headY + 3, 5, 14, .25, 0, Math.PI * 2); ctx.fill();
  }

  const accessory = model.accessory ?? 0;
  if (accessory === 1 || accessory === 5) {
    ctx.strokeStyle = accessory === 1 ? accent : "#f4f4f4"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-headR + 1, headY - 5); ctx.quadraticCurveTo(0, headY - 1, headR - 1, headY - 5); ctx.stroke();
  } else if (accessory === 2 || accessory === 6) {
    ctx.strokeStyle = accessory === 2 ? "#172438" : accent; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-eyeGap, headY - 1, 4.2, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(eyeGap, headY - 1, 4.2, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-1, headY - 1); ctx.lineTo(1, headY - 1); ctx.stroke();
  } else if (accessory === 3) {
    ctx.fillStyle = accent; ctx.beginPath(); ctx.ellipse(0, headY - 17, 13, 5, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillRect(-13, headY - 17, 27, 3);
  } else if (accessory === 4) {
    ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(headR - 1, headY + 1, 3.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-headR + 1, headY + 1, 3.3, 0, Math.PI * 2); ctx.fill();
  }

  ctx.fillStyle = "rgba(10,17,31,.82)";
  roundedRect(ctx, -38, 9, 76, 17, 8); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "bold 9px system-ui"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(player.name ?? "球員", 0, 17, 70);
  ctx.restore();
}

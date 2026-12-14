let combatState = {
    active: false, turn: 'player', activeMemberIdx: 0, enemies: [],
    additionTimer: null, additionStep: 0, additionMax: 3, additionCurrentRadius: 150, additionHits: 0,
    awakenedTurns: 0,
    attackerDash: 0, attackerPose: 'idle',
    enemyDash: 0, enemyPose: 'idle',
    vfxList: [], floatingTexts: [], shakeTimer: 0
};

function startCombat(enemies) {
    combatState.active = true;
    combatState.turn = 'player';
    combatState.activeMemberIdx = 0;
    combatState.enemies = enemies;
    combatState.awakenedTurns = 0;
    combatState.attackerDash = 0;
    combatState.attackerPose = 'idle';
    combatState.enemyDash = 0;
    combatState.enemyPose = 'idle';
    combatState.vfxList = [];
    combatState.floatingTexts = [];
    combatState.shakeTimer = 0;

    showScreen('combat-screen');
    document.getElementById('combat-actions').style.display = 'flex';

    if (player.ship.upgrades.cannons > 1) {
        const cannonDmg = (player.ship.upgrades.cannons - 1) * 15;
        combatState.enemies.forEach(e => e.hp = Math.max(1, e.hp - cannonDmg));
        spawnAttackVFX('cannon', 450, 220, '#ff9f1c');
        spawnFloatingText(`-${cannonDmg}`, 450, 170, '#ffd166');
        combatState.shakeTimer = 14;
        logCombat(`FUOCO DI SUPPORTO DALLA NAVE! I cannoni infliggono ${cannonDmg} danni ai nemici!`);
    } else {
        logCombat("Scontro iniziato! Premi ATTACCO per avviare la combo ritmica!");
    }
    renderCombatHUD();
    requestAnimationFrame(combatRenderLoop);
}

function spawnAttackVFX(kind, x, y, color) {
    combatState.vfxList.push({ kind, x, y, color: color || '#ffd166', life: 24, maxLife: 24 });
}

function spawnFloatingText(text, x, y, color) {
    combatState.floatingTexts.push({ text, x, y, color: color || '#ffffff', life: 42 });
}

function combatRenderLoop(timestamp) {
    if (!combatState.active || !document.getElementById('combat-screen').classList.contains('active')) return;
    drawCombatScene(timestamp || performance.now());
    requestAnimationFrame(combatRenderLoop);
}

function drawCombatScene(animTime) {
    const canvas = document.getElementById('combat-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (canvas.width !== canvas.parentElement.clientWidth || canvas.height !== canvas.parentElement.clientHeight) {
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight;
    }

    ctx.save();
    if (combatState.shakeTimer > 0) {
        combatState.shakeTimer--;
        const sx = (Math.random() - 0.5) * 10;
        const sy = (Math.random() - 0.5) * 10;
        ctx.translate(sx, sy);
    }

    // 2.5D Arena Sky & Perspective Floor
    const skyGrad = ctx.createLinearGradient(0, 0, 0, canvas.height * 0.55);
    if (combatState.awakenedTurns > 0) {
        skyGrad.addColorStop(0, '#3b0707');
        skyGrad.addColorStop(1, '#7f1d1d');
    } else {
        skyGrad.addColorStop(0, '#1d3557');
        skyGrad.addColorStop(1, '#457b9d');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height * 0.55);

    // Sea horizon & wooden/stone arena deck
    ctx.fillStyle = '#2a6f97';
    ctx.fillRect(0, canvas.height * 0.45, canvas.width, canvas.height * 0.12);

    const floorGrad = ctx.createLinearGradient(0, canvas.height * 0.55, 0, canvas.height);
    floorGrad.addColorStop(0, '#d4a373');
    floorGrad.addColorStop(1, '#8d5524');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, canvas.height * 0.55, canvas.width, canvas.height * 0.45);

    // Perspective deck planks
    ctx.strokeStyle = 'rgba(58, 38, 24, 0.35)';
    ctx.lineWidth = 2;
    for (let y = canvas.height * 0.58; y < canvas.height; y += 26) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
    }

    const baseAllyX = Math.min(140, canvas.width * 0.22);
    const baseEnemyX = Math.max(canvas.width - 140, canvas.width * 0.76);
    const arenaMidY = canvas.height * 0.64;

    // Smooth dash decay
    combatState.attackerDash *= 0.85;
    if (combatState.attackerDash < 1) {
        combatState.attackerDash = 0;
        if (combatState.attackerPose === 'attack') combatState.attackerPose = 'idle';
    }
    combatState.enemyDash *= 0.85;
    if (combatState.enemyDash < 1) {
        combatState.enemyDash = 0;
        if (combatState.enemyPose === 'attack') combatState.enemyPose = 'idle';
    }

    // Draw Ally Crew 2.5D Characters
    player.crew.forEach((m, i) => {
        const isCurrent = i === combatState.activeMemberIdx;
        const dashOffset = isCurrent ? combatState.attackerDash : 0;
        const x = baseAllyX + (i % 2) * 28 + dashOffset;
        const y = arenaMidY - 25 + i * 48;
        const app = getCharacterAppearance(m);

        if (isCurrent && m.hp > 0) {
            ctx.strokeStyle = '#ffd166';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.ellipse(x, y + 4, 24, 10, 0, 0, Math.PI * 2);
            ctx.stroke();
        }

        drawCharacter25D(ctx, x, y, {
            appearance: app,
            scale: 1.15,
            facing: 1,
            animTime,
            isMoving: dashOffset > 5,
            pose: isCurrent ? combatState.attackerPose : 'idle',
            auraActive: combatState.awakenedTurns > 0 && i === 0,
            label: m.name,
            hpRatio: m.hp / m.maxHp
        });
    });

    // Draw Enemy 2.5D Characters
    combatState.enemies.forEach((e, i) => {
        const isFront = i === 0;
        const dashOffset = isFront ? combatState.enemyDash : 0;
        const x = baseEnemyX - (i % 2) * 30 - dashOffset;
        const y = arenaMidY - 15 + i * 54;
        const eApp = getEnemyAppearance(e);

        drawCharacter25D(ctx, x, y, {
            appearance: eApp,
            scale: e.isBoss ? 1.42 : 1.18,
            facing: -1,
            animTime,
            isMoving: dashOffset > 5,
            pose: isFront ? combatState.enemyPose : 'idle',
            auraActive: e.isBoss,
            label: `${e.name} Lv.${e.level}`,
            hpRatio: e.hp / e.maxHp
        });
    });

    // Draw Attack VFX (Slashes, Gomu Punches, Flames, Lightning, Shockwaves)
    for (let i = combatState.vfxList.length - 1; i >= 0; i--) {
        const v = combatState.vfxList[i];
        const progress = 1 - (v.life / v.maxLife);
        ctx.save();
        ctx.globalAlpha = v.life / v.maxLife;

        if (v.kind === 'slash') {
            ctx.strokeStyle = v.color;
            ctx.lineWidth = 6 * (1 - progress * 0.5);
            ctx.beginPath();
            ctx.arc(v.x - 10, v.y - 25, 38 + progress * 25, -0.9, 0.9);
            ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(v.x - 35, v.y - 50);
            ctx.lineTo(v.x + 35, v.y + 10);
            ctx.stroke();
        } else if (v.kind === 'fire') {
            for (let k = 0; k < 6; k++) {
                const ang = (k / 6) * Math.PI * 2 + progress * 3;
                const rad = 14 + progress * 38;
                ctx.fillStyle = k % 2 === 0 ? '#ff5400' : '#ffbd00';
                ctx.beginPath();
                ctx.arc(v.x + Math.cos(ang) * rad, v.y - 25 + Math.sin(ang) * rad, 12 * (1 - progress), 0, Math.PI * 2);
                ctx.fill();
            }
        } else if (v.kind === 'lightning') {
            ctx.strokeStyle = '#00f5d4';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(v.x, v.y - 140);
            ctx.lineTo(v.x - 14, v.y - 80);
            ctx.lineTo(v.x + 16, v.y - 45);
            ctx.lineTo(v.x - 6, v.y);
            ctx.stroke();
        } else {
            // Impact Shockwave & Punch Fist
            ctx.strokeStyle = v.color;
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.arc(v.x, v.y - 25, 16 + progress * 48, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(v.x, v.y - 25, 18 * (1 - progress), 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();

        v.life--;
        if (v.life <= 0) combatState.vfxList.splice(i, 1);
    }

    // Draw Floating Damage Numbers
    for (let i = combatState.floatingTexts.length - 1; i >= 0; i--) {
        const ft = combatState.floatingTexts[i];
        ctx.save();
        ctx.globalAlpha = Math.min(1, ft.life / 18);
        ctx.font = '900 20px monospace';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 4;
        ctx.strokeText(ft.text, ft.x, ft.y);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
        ft.y -= 1.1;
        ft.life--;
        if (ft.life <= 0) combatState.floatingTexts.splice(i, 1);
    }

    ctx.restore();
}

function triggerVisualStrike(attacker, isSpecial) {
    const canvas = document.getElementById('combat-canvas');
    const targetX = canvas ? Math.max(canvas.width - 140, canvas.width * 0.76) : 320;
    const targetY = canvas ? canvas.height * 0.64 - 15 : 220;

    combatState.attackerDash = Math.max(120, targetX - 210);
    combatState.attackerPose = 'attack';
    combatState.shakeTimer = isSpecial ? 16 : 8;

    const app = getCharacterAppearance(attacker);
    const fruit = (attacker.fruit || '').toLowerCase();
    let vfxKind = 'impact';
    if (fruit.includes('foco')) vfxKind = 'fire';
    else if (fruit.includes('rombo')) vfxKind = 'lightning';
    else if (app.weapon.includes('sword') || app.weapon === 'katana' || app.weapon === 'cutlass') vfxKind = 'slash';

    spawnAttackVFX(vfxKind, targetX, targetY, app.aura);
    return { targetX, targetY };
}

function renderCombatHUD() {
    const partyDiv = document.getElementById('player-party-status');
    partyDiv.innerHTML = player.crew.map((m, i) => {
        const activeBorder = i === combatState.activeMemberIdx ? 'border: 2px solid #fff; background: rgba(241,162,8,0.28);' : '';
        return `<div class="party-member-card" style="${activeBorder}"><b>${m.name}</b> ${combatState.awakenedTurns > 0 && i === 0 ? '[RISVEGLIO]' : ''}<br>HP: ${m.hp}/${m.maxHp}<br>SP: ${m.sp}/100</div>`;
    }).join('');

    document.getElementById('enemy-party').innerHTML = combatState.enemies.map(e => `
        <div style="background: rgba(180,20,20,0.88); padding: 6px 10px; border: 2px solid #f1a208; color: #fff; font-size:0.8rem;">
            <b>${e.name}</b> (Lv.${e.level}) &bull; HP: ${e.hp}/${e.maxHp}
        </div>
    `).join('');
}

function logCombat(text) { document.getElementById('combat-dialogue').innerText = text; }

function combatAttack() {
    if (combatState.turn !== 'player') return;
    document.getElementById('combat-actions').style.display = 'none';
    const attacker = player.crew[combatState.activeMemberIdx];
    combatState.additionMax = 3 + Math.floor(attacker.level / 3);
    combatState.additionStep = 0;
    combatState.additionHits = 0;
    nextAdditionRing();
}

function nextAdditionRing() {
    if (combatState.additionStep >= combatState.additionMax) { finishAddition(); return; }
    combatState.additionCurrentRadius = 170;
    document.getElementById('addition-ring-container').innerHTML = `
        <div style="width: 200px; height: 200px; position: relative; display:flex; justify-content:center; align-items:center;">
            <div style="width: 76px; height: 76px; border: 4px dashed #ff3b30; border-radius: 50%; position: absolute;"></div>
            <div id="shrinking-ring" style="width: 170px; height: 170px; border: 5px solid #00f5d4; border-radius: 50%; position: absolute;"></div>
            <div style="position:absolute; bottom:-28px; color:#ffd166; font-weight:bold; background:rgba(0,0,0,0.85); padding:2px 8px;">
                COLPO ${combatState.additionStep + 1}/${combatState.additionMax} - PREMI ORA!
            </div>
        </div>
    `;

    const triggerHit = (e) => {
        if (e.type === 'keydown' && e.code !== 'Space') return;
        e.preventDefault();
        checkAdditionTiming();
    };
    document.onkeydown = triggerHit;
    document.getElementById('combat-screen').onpointerdown = triggerHit;

    if (combatState.additionTimer) clearInterval(combatState.additionTimer);
    combatState.additionTimer = setInterval(() => {
        combatState.additionCurrentRadius -= 4.2;
        const shrink = document.getElementById('shrinking-ring');
        if (shrink) {
            shrink.style.width = combatState.additionCurrentRadius + 'px';
            shrink.style.height = combatState.additionCurrentRadius + 'px';
        }
        if (combatState.additionCurrentRadius <= 48) {
            clearInterval(combatState.additionTimer);
            logCombat("Tempismo mancato! Combo interrotta!");
            finishAddition();
        }
    }, 20);
}

function checkAdditionTiming() {
    clearInterval(combatState.additionTimer);
    document.onkeydown = null;
    document.getElementById('combat-screen').onpointerdown = null;

    if (Math.abs(combatState.additionCurrentRadius - 76) <= 19) {
        combatState.additionHits++;
        const attacker = player.crew[combatState.activeMemberIdx];
        const { targetX, targetY } = triggerVisualStrike(attacker, false);
        spawnFloatingText(`HIT ${combatState.additionHits}!`, targetX, targetY - 65, '#00f5d4');
        logCombat(`DON!! Colpo concatenato (${combatState.additionHits}/${combatState.additionMax})!`);
        combatState.additionStep++;
        setTimeout(nextAdditionRing, 280);
    } else {
        logCombat("Troppo presto o troppo tardi! Combo spezzata!");
        finishAddition();
    }
}

function finishAddition() {
    clearInterval(combatState.additionTimer);
    document.onkeydown = null;
    document.getElementById('combat-screen').onpointerdown = null;
    document.getElementById('addition-ring-container').innerHTML = '';

    const attacker = player.crew[combatState.activeMemberIdx];
    const totals = getTotalStats(attacker);
    const mult = 1 + (combatState.additionHits * 0.45) + (combatState.awakenedTurns > 0 ? 0.5 : 0);
    const damage = Math.max(5, Math.floor(totals.atk * mult));

    const { targetX, targetY } = triggerVisualStrike(attacker, combatState.additionHits >= 2);
    spawnFloatingText(`-${damage} HP`, targetX, targetY - 45, '#ffd166');

    attacker.sp = Math.min(100, attacker.sp + 15 + combatState.additionHits * 10);
    const target = combatState.enemies[0];
    target.hp = Math.max(0, target.hp - damage);

    logCombat(`${attacker.name} completa ${combatState.additionHits} colpi: ${damage} danni a ${target.name}!`);
    renderCombatHUD();

    setTimeout(() => {
        if (target.hp <= 0) combatState.enemies.shift();
        if (combatState.enemies.length === 0) endCombat(true);
        else advancePartyOrEnemyTurn();
    }, 1150);
}

function showSkillsMenu() {
    const attacker = player.crew[combatState.activeMemberIdx];
    if (attacker.sp < 35) { alert("Servono almeno 35 SP per una Tecnica Speciale! Carica SP con le combo."); return; }
    const panel = document.getElementById('skill-selector');
    panel.style.display = 'block';
    panel.innerHTML = `<h4>Tecnica Speciale di ${attacker.name} (Costo: 35 SP)</h4><button onclick="executeSpecialSkill()">Colpo Devastante (Danno x2.4)</button><button onclick="document.getElementById('skill-selector').style.display='none'">Annulla</button>`;
}

function executeSpecialSkill() {
    document.getElementById('skill-selector').style.display = 'none';
    document.getElementById('combat-actions').style.display = 'none';
    const attacker = player.crew[combatState.activeMemberIdx];
    attacker.sp -= 35;
    const totals = getTotalStats(attacker);
    const dmg = Math.floor(totals.atk * 2.4);
    const target = combatState.enemies[0];
    target.hp = Math.max(0, target.hp - dmg);

    const { targetX, targetY } = triggerVisualStrike(attacker, true);
    spawnAttackVFX('fire', targetX, targetY, '#ff9f1c');
    spawnFloatingText(`-${dmg} CRIT!`, targetX, targetY - 55, '#ff4d6d');

    logCombat(`TECNICA SPECIALE! ${attacker.name} infligge ${dmg} danni a ${target.name}!`);
    renderCombatHUD();

    setTimeout(() => {
        if (target.hp <= 0) combatState.enemies.shift();
        if (combatState.enemies.length === 0) endCombat(true);
        else advancePartyOrEnemyTurn();
    }, 1150);
}

function showItemsMenu() {
    if (player.inventory.length === 0) { alert("Zaino vuoto!"); return; }
    const panel = document.getElementById('item-selector');
    panel.style.display = 'block';
    panel.innerHTML = '<h4>Usa Oggetto</h4>' + player.inventory.map((it, i) => `<button onclick="useCombatItem(${i})">${it.name} (x${it.qty}) - ${it.desc}</button>`).join('') + `<button onclick="document.getElementById('item-selector').style.display='none'">Chiudi</button>`;
}

function useCombatItem(idx) {
    document.getElementById('item-selector').style.display = 'none';
    const item = player.inventory[idx];
    const target = player.crew[combatState.activeMemberIdx];
    if (item.type === 'sp') target.sp = Math.min(100, target.sp + item.value);
    else target.hp = Math.min(target.maxHp, target.hp + item.value);
    item.qty--;
    if (item.qty <= 0) player.inventory.splice(idx, 1);
    spawnFloatingText(`+${item.value}`, 140, 210, '#2ec4b6');
    logCombat(`${target.name} usa ${item.name}!`);
    renderCombatHUD();
    advancePartyOrEnemyTurn();
}

function combatAwaken() {
    const cap = player.crew[0];
    if (cap.sp < 100) { alert("Raggiungi 100 SP per attivare il Risveglio / Gear!"); return; }
    cap.sp = 0;
    combatState.awakenedTurns = 3;
    combatState.shakeTimer = 15;
    spawnAttackVFX('lightning', 140, 240, '#ffd166');
    spawnFloatingText('RISVEGLIO!', 140, 180, '#ffd166');
    logCombat(`RISVEGLIO ATTIVATO! ${cap.name} sprigiona la sua aura suprema per 3 turni!`);
    renderCombatHUD();
}

function combatFlee() { combatState.active = false; showScreen('world-screen'); }

function advancePartyOrEnemyTurn() {
    let nextIdx = combatState.activeMemberIdx + 1;
    while (nextIdx < player.crew.length && player.crew[nextIdx].hp <= 0) nextIdx++;
    if (nextIdx < player.crew.length) {
        combatState.activeMemberIdx = nextIdx;
        document.getElementById('combat-actions').style.display = 'flex';
        renderCombatHUD();
        logCombat(`Turno di ${player.crew[nextIdx].name}!`);
    } else {
        combatState.activeMemberIdx = 0;
        enemyTurn();
    }
}

function enemyTurn() {
    combatState.turn = 'enemy';
    const enemy = combatState.enemies[0];
    const aliveAllies = player.crew.filter(m => m.hp > 0);
    const target = aliveAllies[Math.floor(Math.random() * aliveAllies.length)];

    logCombat(`${enemy.name} scatta all'attacco contro ${target.name}!`);
    setTimeout(() => {
        combatState.enemyDash = 130;
        combatState.enemyPose = 'attack';
        combatState.shakeTimer = 10;

        const totals = getTotalStats(target);
        const damage = Math.max(2, enemy.atk - Math.floor(totals.def * 0.6));
        target.hp = Math.max(0, target.hp - damage);

        spawnAttackVFX('slash', 140, 230, '#e63946');
        spawnFloatingText(`-${damage}`, 140, 190, '#ff4d6d');
        logCombat(`${enemy.name} colpisce ${target.name} per ${damage} danni!`);
        if (combatState.awakenedTurns > 0) combatState.awakenedTurns--;

        setTimeout(() => {
            if (player.crew.every(m => m.hp <= 0)) endCombat(false);
            else {
                while (player.crew[combatState.activeMemberIdx].hp <= 0) combatState.activeMemberIdx++;
                combatState.turn = 'player';
                document.getElementById('combat-actions').style.display = 'flex';
                renderCombatHUD();
            }
        }, 1050);
    }, 850);
}

function endCombat(won) {
    combatState.active = false;
    if (won) {
        const rewardBerry = 250 + Math.floor(Math.random() * 200);
        const rewardExp = 60;
        player.berry += rewardBerry;
        player.bounty += rewardBerry * 2;
        player.crew.forEach(m => {
            if (m.hp > 0) {
                m.exp += rewardExp;
                if (m.exp >= m.level * 100) {
                    m.level++; m.exp = 0; m.maxHp += 18; m.hp = m.maxHp; m.stats.atk += 4; m.stats.def += 2;
                }
            }
        });
        alert(`VITTORIA! Ottenuti ${rewardBerry} Berry, +${rewardExp} EXP e aumento della Taglia!`);
    } else {
        alert("La ciurma è stata sconfitta! Rientro a bordo per le cure.");
        player.crew.forEach(m => m.hp = Math.max(1, Math.floor(m.maxHp / 2)));
    }
    updateUI();
    showScreen('world-screen');
}

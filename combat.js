let combatState = {
    active: false, turn: 'player', activeMemberIdx: 0, enemies: [],
    additionTimer: null, additionStep: 0, additionMax: 3, additionCurrentRadius: 150, additionHits: 0, awakenedTurns: 0
};

function startCombat(enemies) {
    combatState.active = true;
    combatState.turn = 'player';
    combatState.activeMemberIdx = 0;
    combatState.enemies = enemies;
    combatState.awakenedTurns = 0;
    showScreen('combat-screen');

    if (player.ship.upgrades.cannons > 1) {
        const cannonDmg = (player.ship.upgrades.cannons - 1) * 15;
        combatState.enemies.forEach(e => e.hp = Math.max(1, e.hp - cannonDmg));
        logCombat(`FUOCO DI SUPPORTO DALLA NAVE! I cannoni infliggono ${cannonDmg} danni ai nemici!`);
    } else {
        logCombat("Scontro iniziato! Premi ATTACCO per avviare la combo ritmica!");
    }
    renderCombatHUD();
    drawCombatScene();
}

function drawCombatScene() {
    const canvas = document.getElementById('combat-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = canvas.parentElement.clientHeight;

    ctx.fillStyle = combatState.awakenedTurns > 0 ? '#2b0909' : '#1f160d';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 2;
    for (let i = 0; i < canvas.width; i += 45) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i - 40, canvas.height); ctx.stroke();
    }

    player.crew.forEach((m, i) => {
        const x = 90 + (i % 2) * 35;
        const y = 145 + i * 58;
        ctx.fillStyle = m.hp <= 0 ? '#555' : (i === combatState.activeMemberIdx ? '#f1a208' : '#2a9d8f');
        ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
        ctx.fillText(m.name, x, y + 36);
    });

    combatState.enemies.forEach((e, i) => {
        const x = canvas.width - 100 - (i % 2) * 35;
        const y = 145 + i * 65;
        ctx.fillStyle = '#d62828';
        ctx.beginPath(); ctx.arc(x, y, e.isBoss ? 30 : 22, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
        ctx.fillText(e.name, x, y + 40);
    });
}

function renderCombatHUD() {
    const partyDiv = document.getElementById('player-party-status');
    partyDiv.innerHTML = player.crew.map((m, i) => {
        const activeBorder = i === combatState.activeMemberIdx ? 'border: 2px solid #fff; background: rgba(241,162,8,0.25);' : '';
        return `<div class="party-member-card" style="${activeBorder}"><b>${m.name}</b> ${combatState.awakenedTurns > 0 && i === 0 ? '[RISVEGLIO]' : ''}<br>HP: ${m.hp}/${m.maxHp}<br>SP: ${m.sp}/100</div>`;
    }).join('');

    document.getElementById('enemy-party').innerHTML = combatState.enemies.map(e => `
        <div style="background: rgba(180,20,20,0.85); padding: 6px 10px; border: 2px solid #f1a208; color: #fff; font-size:0.8rem;">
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
            <div style="position:absolute; bottom:-28px; color:#ffd166; font-weight:bold; background:rgba(0,0,0,0.8); padding:2px 8px;">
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

    if (Math.abs(combatState.additionCurrentRadius - 76) <= 18) {
        combatState.additionHits++;
        logCombat(`DON!! Colpo concatenato (${combatState.additionHits}/${combatState.additionMax})!`);
        combatState.additionStep++;
        setTimeout(nextAdditionRing, 260);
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

    attacker.sp = Math.min(100, attacker.sp + 15 + combatState.additionHits * 10);
    const target = combatState.enemies[0];
    target.hp = Math.max(0, target.hp - damage);

    logCombat(`${attacker.name} completa ${combatState.additionHits} colpi: ${damage} danni a ${target.name}!`);
    renderCombatHUD();
    drawCombatScene();

    setTimeout(() => {
        if (target.hp <= 0) combatState.enemies.shift();
        if (combatState.enemies.length === 0) endCombat(true);
        else advancePartyOrEnemyTurn();
    }, 1200);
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
    logCombat(`TECNICA SPECIALE! ${attacker.name} infligge ${dmg} danni a ${target.name}!`);
    renderCombatHUD();

    setTimeout(() => {
        if (target.hp <= 0) combatState.enemies.shift();
        if (combatState.enemies.length === 0) endCombat(true);
        else advancePartyOrEnemyTurn();
    }, 1200);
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
    logCombat(`${target.name} usa ${item.name}!`);
    renderCombatHUD();
    advancePartyOrEnemyTurn();
}

function combatAwaken() {
    const cap = player.crew[0];
    if (cap.sp < 100) { alert("Raggiungi 100 SP per attivare il Risveglio / Gear!"); return; }
    cap.sp = 0;
    combatState.awakenedTurns = 3;
    logCombat(`RISVEGLIO ATTIVATO! ${cap.name} sprigiona la sua aura suprema per 3 turni!`);
    renderCombatHUD();
    drawCombatScene();
}

function combatFlee() { combatState.active = false; showScreen('world-screen'); }

function advancePartyOrEnemyTurn() {
    let nextIdx = combatState.activeMemberIdx + 1;
    while (nextIdx < player.crew.length && player.crew[nextIdx].hp <= 0) nextIdx++;
    if (nextIdx < player.crew.length) {
        combatState.activeMemberIdx = nextIdx;
        document.getElementById('combat-actions').style.display = 'flex';
        renderCombatHUD(); drawCombatScene();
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

    logCombat(`${enemy.name} attacca ${target.name}!`);
    setTimeout(() => {
        const totals = getTotalStats(target);
        const damage = Math.max(2, enemy.atk - Math.floor(totals.def * 0.6));
        target.hp = Math.max(0, target.hp - damage);
        logCombat(`${enemy.name} colpisce ${target.name} per ${damage} danni!`);
        if (combatState.awakenedTurns > 0) combatState.awakenedTurns--;

        setTimeout(() => {
            if (player.crew.every(m => m.hp <= 0)) endCombat(false);
            else {
                while (player.crew[combatState.activeMemberIdx].hp <= 0) combatState.activeMemberIdx++;
                combatState.turn = 'player';
                document.getElementById('combat-actions').style.display = 'flex';
                renderCombatHUD(); drawCombatScene();
            }
        }, 1100);
    }, 1000);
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
        alert("La ciurma è stata sconfitta! Rientro al porto per le cure.");
        player.crew.forEach(m => m.hp = Math.max(1, Math.floor(m.maxHp / 2)));
    }
    updateUI();
    showScreen('world-screen');
}

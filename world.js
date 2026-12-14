let worldCanvas, ctx;
let worldMode = 'sea'; // 'sea' | 'island' | 'ship'
let playerShip = { x: 130, y: 360, targetX: 130, targetY: 360, angle: 0 };
let selectedIsland = null;

let footPlayer = { x: 260, y: 340, targetX: 260, targetY: 340, facing: 1, isMoving: false };
let moveInput = { dx: 0, dy: 0 };
let keysPressed = {};
let activeInteractable = null;
let lootedChests = {};

function initWorld() {
    worldCanvas = document.getElementById('world-canvas');
    ctx = worldCanvas.getContext('2d');
    resizeCanvas();
    window.onresize = resizeCanvas;
    worldCanvas.onpointerdown = handleWorldPointer;
    window.onkeydown = (e) => { keysPressed[e.key.toLowerCase()] = true; };
    window.onkeyup = (e) => { keysPressed[e.key.toLowerCase()] = false; };
    setWorldMode('sea');
    requestAnimationFrame(updateWorld);
}

function resizeCanvas() {
    if (!worldCanvas) return;
    worldCanvas.width = worldCanvas.parentElement.clientWidth;
    worldCanvas.height = worldCanvas.parentElement.clientHeight;
}

function setWorldMode(mode) {
    worldMode = mode;
    const onFootUI = document.getElementById('onfoot-controls');
    const islandHud = document.getElementById('island-hud');
    const banner = document.getElementById('zone-banner');
    const hint = document.getElementById('map-hint');
    const btnDeck = document.getElementById('btn-toggle-deck');

    if (mode === 'sea') {
        onFootUI.style.display = 'none';
        banner.innerText = 'MARE ORIENTALE • ROTTA NAUTICA';
        hint.innerText = 'Tocca sul mare o su un\'isola per navigare';
        btnDeck.innerText = 'PONTE NAVE';
        if (selectedIsland) showIslandHUD(selectedIsland);
    } else if (mode === 'island') {
        islandHud.style.display = 'none';
        onFootUI.style.display = 'flex';
        footPlayer.x = 130; footPlayer.y = 330;
        footPlayer.targetX = 130; footPlayer.targetY = 330;
        banner.innerText = `${selectedIsland.name.toUpperCase()} • ESPLORAZIONE A PIEDI`;
        hint.innerText = 'Tocca il terreno o usa Frecce/WASD per camminare ed esplorare';
        btnDeck.innerText = 'PONTE NAVE';
    } else if (mode === 'ship') {
        islandHud.style.display = 'none';
        onFootUI.style.display = 'flex';
        footPlayer.x = 240; footPlayer.y = 260;
        footPlayer.targetX = 240; footPlayer.targetY = 260;
        banner.innerText = `${player.ship.name.toUpperCase()} • PONTE PRINCIPALE`;
        hint.innerText = 'Cammina sul ponte della nave, parla con la ciurma o usa il timone/cambusa';
        btnDeck.innerText = 'TORNA ALLA MAPPA';
    }
}

function toggleShipDeck() {
    if (worldMode === 'ship') setWorldMode('sea');
    else setWorldMode('ship');
}

function exitCurrentArea() {
    setWorldMode('sea');
}

function landOnIsland() {
    if (!selectedIsland) return;
    setWorldMode('island');
}

function setMoveDir(dx, dy) {
    moveInput.dx = dx;
    moveInput.dy = dy;
    if (dx !== 0 || dy !== 0) {
        footPlayer.targetX = footPlayer.x;
        footPlayer.targetY = footPlayer.y;
    }
}

function handleWorldPointer(e) {
    const rect = worldCanvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    if (worldMode === 'sea') {
        let clickedIsland = null;
        GAME_DATA.islands.forEach(isl => {
            if (Math.hypot(isl.x - clickX, isl.y - clickY) < 34) clickedIsland = isl;
        });

        if (clickedIsland) {
            selectedIsland = clickedIsland;
            playerShip.targetX = clickedIsland.x;
            playerShip.targetY = clickedIsland.y;
        } else {
            selectedIsland = null;
            playerShip.targetX = clickX;
            playerShip.targetY = clickY;
            document.getElementById('island-hud').style.display = 'none';
        }
    } else {
        footPlayer.targetX = Math.max(45, Math.min(worldCanvas.width - 45, clickX));
        footPlayer.targetY = Math.max(95, Math.min(worldCanvas.height - 95, clickY));
        if (activeInteractable && Math.hypot(activeInteractable.x - clickX, activeInteractable.y - clickY) < 42) {
            triggerNearbyInteraction();
        }
    }
}

function getIslandObjects() {
    if (!selectedIsland) return [];
    const w = worldCanvas.width;
    const h = worldCanvas.height;
    const chestKey = `${selectedIsland.id}_chest`;
    const objs = [
        { id: 'tavern', label: 'Taverna & Reclute', x: w * 0.32, y: h * 0.34, color: '#d49a15', type: 'building' },
        { id: 'shop', label: 'Emporio & Armeria', x: w * 0.64, y: h * 0.34, color: '#2a9d8f', type: 'building' },
        { id: 'enemy', label: selectedIsland.type === 'boss' ? 'BOSS: Arlong Park' : 'Pattuglia Pirata', x: w * 0.78, y: h * 0.65, color: '#d62828', type: 'enemy' },
        { id: 'dock', label: 'Molo (Torna alla Nave)', x: 85, y: h * 0.55, color: '#8d5524', type: 'dock' }
    ];
    if (!lootedChests[chestKey]) {
        objs.push({ id: 'chest', chestKey, label: 'Forziere Tesoro', x: w * 0.5, y: h * 0.72, color: '#ffd166', type: 'chest' });
    }
    return objs;
}

function getShipDeckObjects() {
    const w = worldCanvas.width;
    const h = worldCanvas.height;
    const cx = w / 2;
    const cy = h / 2 + 10;
    const objs = [
        { id: 'helm', label: 'Timone (Salpa al Mare)', x: cx + 170, y: cy, color: '#d49a15', type: 'station' },
        { id: 'galley', label: 'Cambusa (Banchetto Ciurma)', x: cx - 150, y: cy - 45, color: '#2a9d8f', type: 'station' },
        { id: 'cannons', label: 'Arsenale & Potenziamenti', x: cx - 40, y: cy + 68, color: '#e63946', type: 'station' },
        { id: 'flag', label: 'Albero Maestro & Jolly Roger', x: cx, y: cy - 10, color: '#ffd166', type: 'station' }
    ];
    // Add recruited crewmates walking/standing on deck
    player.crew.slice(1).forEach((m, idx) => {
        objs.push({
            id: 'crew_' + idx,
            member: m,
            label: `${m.name} (${m.role})`,
            x: cx - 80 + idx * 75,
            y: cy + (idx % 2 === 0 ? -35 : 35),
            type: 'crewmate'
        });
    });
    return objs;
}

function triggerNearbyInteraction() {
    if (!activeInteractable) return;
    const obj = activeInteractable;
    if (obj.id === 'tavern') visitTavern();
    else if (obj.id === 'shop') visitShop();
    else if (obj.id === 'enemy') exploreIsland();
    else if (obj.id === 'dock' || obj.id === 'helm') setWorldMode('sea');
    else if (obj.id === 'galley') cookBanquet();
    else if (obj.id === 'cannons') { toggleMenu(); switchTab('tab-ship'); }
    else if (obj.id === 'flag') { toggleMenu(); switchTab('tab-jolly'); }
    else if (obj.id === 'chest') {
        lootedChests[obj.chestKey] = true;
        const found = 150 + selectedIsland.level * 40;
        player.berry += found;
        updateUI();
        alert(`Hai aperto un forziere nascosto! Trovati ${found} Berry!`);
    } else if (obj.type === 'crewmate') {
        alert(`${obj.member.name}: "${obj.member.bio || 'Pronto a salpare ai tuoi ordini, Capitano!'}"`);
    }
}

function updateWorld(animTime) {
    if (document.getElementById('world-screen').classList.contains('active')) {
        if (worldMode === 'sea') {
            const speed = 2.4 + (player.ship.upgrades.sails * 0.55);
            const dx = playerShip.targetX - playerShip.x;
            const dy = playerShip.targetY - playerShip.y;
            const dist = Math.hypot(dx, dy);

            if (dist > 4) {
                playerShip.x += (dx / dist) * speed;
                playerShip.y += (dy / dist) * speed;
                playerShip.angle = Math.atan2(dy, dx);
            } else if (selectedIsland) {
                showIslandHUD(selectedIsland);
            }
            drawSeaWorld(animTime || performance.now());
        } else {
            updateOnFootMovement();
            if (worldMode === 'island') drawIslandScene(animTime || performance.now());
            else drawShipDeckScene(animTime || performance.now());
        }
    }
    requestAnimationFrame(updateWorld);
}

function updateOnFootMovement() {
    let vx = moveInput.dx;
    let vy = moveInput.dy;
    if (keysPressed['arrowup'] || keysPressed['w']) vy = -1;
    if (keysPressed['arrowdown'] || keysPressed['s']) vy = 1;
    if (keysPressed['arrowleft'] || keysPressed['a']) vx = -1;
    if (keysPressed['arrowright'] || keysPressed['d']) vx = 1;

    const speed = 3.4;
    if (vx !== 0 || vy !== 0) {
        const len = Math.hypot(vx, vy);
        footPlayer.x += (vx / len) * speed;
        footPlayer.y += (vy / len) * speed;
        footPlayer.targetX = footPlayer.x;
        footPlayer.targetY = footPlayer.y;
        if (vx !== 0) footPlayer.facing = vx > 0 ? 1 : -1;
        footPlayer.isMoving = true;
    } else {
        const dx = footPlayer.targetX - footPlayer.x;
        const dy = footPlayer.targetY - footPlayer.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 4) {
            footPlayer.x += (dx / dist) * speed;
            footPlayer.y += (dy / dist) * speed;
            if (Math.abs(dx) > 1) footPlayer.facing = dx > 0 ? 1 : -1;
            footPlayer.isMoving = true;
        } else {
            footPlayer.isMoving = false;
        }
    }

    footPlayer.x = Math.max(40, Math.min(worldCanvas.width - 40, footPlayer.x));
    footPlayer.y = Math.max(95, Math.min(worldCanvas.height - 95, footPlayer.y));

    const objs = worldMode === 'island' ? getIslandObjects() : getShipDeckObjects();
    activeInteractable = null;
    let bestDist = 64;
    objs.forEach(o => {
        const d = Math.hypot(o.x - footPlayer.x, o.y - footPlayer.y);
        if (d < bestDist) {
            bestDist = d;
            activeInteractable = o;
        }
    });

    const btnInt = document.getElementById('btn-interact');
    if (activeInteractable) {
        btnInt.style.opacity = '1';
        btnInt.innerText = activeInteractable.label.toUpperCase();
    } else {
        btnInt.style.opacity = '0.5';
        btnInt.innerText = 'INTERAGISCI';
    }
}

function drawSeaWorld(animTime) {
    // Stylized nautical ocean & parchment grid
    const seaGrad = ctx.createLinearGradient(0, 0, 0, worldCanvas.height);
    seaGrad.addColorStop(0, '#3a86ff');
    seaGrad.addColorStop(1, '#1d4ed8');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, 0, worldCanvas.width, worldCanvas.height);

    // Animated sea waves
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 2;
    const waveShift = (animTime * 0.03) % 64;
    for (let y = 40; y < worldCanvas.height; y += 54) {
        for (let x = -64 + waveShift; x < worldCanvas.width; x += 64) {
            ctx.beginPath();
            ctx.arc(x, y, 16, 0.15 * Math.PI, 0.85 * Math.PI);
            ctx.stroke();
        }
    }

    // Dotted route line
    ctx.strokeStyle = '#ffd166';
    ctx.setLineDash([7, 7]);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    GAME_DATA.islands.forEach((isl, i) => { if (i === 0) ctx.moveTo(isl.x, isl.y); else ctx.lineTo(isl.x, isl.y); });
    ctx.stroke();
    ctx.setLineDash([]);

    // 2.5D Islands with beaches, palm/roof silhouettes
    GAME_DATA.islands.forEach(isl => {
        // Shallow reef
        ctx.fillStyle = 'rgba(144, 224, 239, 0.45)';
        ctx.beginPath(); ctx.ellipse(isl.x, isl.y + 4, 34, 22, 0, 0, Math.PI * 2); ctx.fill();
        // Sand beach
        ctx.fillStyle = '#f4d35e';
        ctx.beginPath(); ctx.ellipse(isl.x, isl.y + 2, 26, 16, 0, 0, Math.PI * 2); ctx.fill();
        // Green hill / Boss fortress
        ctx.fillStyle = isl.type === 'boss' ? '#9b2226' : '#2b9348';
        ctx.beginPath(); ctx.arc(isl.x, isl.y - 4, 17, Math.PI, 0); ctx.fill();
        ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 2; ctx.stroke();

        // Label badge
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        const tw = ctx.measureText(isl.name).width + 10;
        ctx.fillStyle = 'rgba(20, 12, 6, 0.8)';
        ctx.fillRect(isl.x - tw / 2, isl.y - 38, tw, 16);
        ctx.fillStyle = '#ffd166';
        ctx.fillText(isl.name, isl.x, isl.y - 26);
    });

    // 2.5D Player Ship with custom Jolly Roger
    drawShip25D(ctx, playerShip.x, playerShip.y, playerShip.angle, player.jollyRoger, animTime);
}

function drawIslandScene(animTime) {
    const w = worldCanvas.width;
    const h = worldCanvas.height;

    // Ocean border on left + sandy beach + lush grass plaza
    ctx.fillStyle = '#2a6f97';
    ctx.fillRect(0, 0, 110, h);
    ctx.fillStyle = '#f4d35e';
    ctx.fillRect(90, 0, 65, h);
    ctx.fillStyle = '#55a630';
    ctx.fillRect(145, 0, w - 145, h);

    // Cobblestone paths
    ctx.fillStyle = '#d4a373';
    ctx.fillRect(110, h * 0.52, w * 0.72, 34);
    ctx.fillRect(w * 0.30, h * 0.34, 28, h * 0.22);
    ctx.fillRect(w * 0.62, h * 0.34, 28, h * 0.22);

    // Wooden pier on left
    ctx.fillStyle = '#6f4518';
    ctx.fillRect(20, h * 0.50, 95, 38);

    const objs = getIslandObjects();
    objs.forEach(o => {
        if (o.type === 'building') {
            // 2.5D House / Tavern / Shop
            ctx.fillStyle = 'rgba(0,0,0,0.28)';
            ctx.fillRect(o.x - 42, o.y + 12, 88, 16);
            ctx.fillStyle = '#fff3b0';
            ctx.strokeStyle = '#3a2618'; ctx.lineWidth = 2.5;
            ctx.fillRect(o.x - 40, o.y - 26, 80, 44);
            ctx.strokeRect(o.x - 40, o.y - 26, 80, 44);
            // Roof
            ctx.fillStyle = o.color;
            ctx.beginPath();
            ctx.moveTo(o.x - 48, o.y - 26);
            ctx.lineTo(o.x, o.y - 54);
            ctx.lineTo(o.x + 48, o.y - 26);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            // Door
            ctx.fillStyle = '#5c4033';
            ctx.fillRect(o.x - 10, o.y - 4, 20, 22);
        } else if (o.type === 'chest') {
            ctx.fillStyle = '#b07d4f';
            ctx.strokeStyle = '#111'; ctx.lineWidth = 2;
            ctx.fillRect(o.x - 16, o.y - 12, 32, 22);
            ctx.strokeRect(o.x - 16, o.y - 12, 32, 22);
            ctx.fillStyle = '#ffd166';
            ctx.fillRect(o.x - 16, o.y - 4, 32, 4);
        } else if (o.type === 'enemy') {
            const bossObj = { name: selectedIsland.type === 'boss' ? 'Arlong' : 'Pirata', isBoss: selectedIsland.type === 'boss' };
            drawCharacter25D(ctx, o.x, o.y, {
                appearance: getEnemyAppearance(bossObj),
                scale: bossObj.isBoss ? 1.25 : 1.05,
                facing: -1,
                animTime,
                isMoving: false,
                auraActive: bossObj.isBoss,
                label: o.label
            });
        }

        if (o.type !== 'enemy') {
            ctx.font = 'bold 11px monospace';
            ctx.textAlign = 'center';
            const tw = ctx.measureText(o.label).width + 10;
            ctx.fillStyle = activeInteractable && activeInteractable.id === o.id ? '#d62828' : 'rgba(0,0,0,0.72)';
            ctx.fillRect(o.x - tw / 2, o.y - 72, tw, 16);
            ctx.fillStyle = '#fff';
            ctx.fillText(o.label, o.x, o.y - 60);
        }
    });

    drawPartyOnFoot(animTime);
}

function drawShipDeckScene(animTime) {
    const w = worldCanvas.width;
    const h = worldCanvas.height;
    const cx = w / 2;
    const cy = h / 2 + 10;

    // Deep animated ocean background
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(0, 0, w, h);

    // Large 2.5D Ship Hull Deck
    const deckW = Math.min(540, w - 40);
    const deckH = Math.min(250, h - 190);
    ctx.fillStyle = '#8d5524';
    ctx.strokeStyle = '#2b1708';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx - deckW / 2, cy - deckH / 2);
    ctx.lineTo(cx + deckW / 2 - 50, cy - deckH / 2);
    ctx.quadraticCurveTo(cx + deckW / 2 + 40, cy, cx + deckW / 2 - 50, cy + deckH / 2);
    ctx.lineTo(cx - deckW / 2, cy + deckH / 2);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Wooden planks
    ctx.strokeStyle = 'rgba(43, 23, 8, 0.35)';
    ctx.lineWidth = 2;
    for (let y = cy - deckH / 2 + 24; y < cy + deckH / 2 - 10; y += 24) {
        ctx.beginPath(); ctx.moveTo(cx - deckW / 2 + 8, y); ctx.lineTo(cx + deckW / 2 - 20, y); ctx.stroke();
    }

    // Central Mast & Jolly Roger Banner
    ctx.fillStyle = '#3d2516';
    ctx.beginPath(); ctx.arc(cx, cy - 10, 14, 0, Math.PI * 2); ctx.fill();

    // Draw Stations & Crewmates on Deck
    const objs = getShipDeckObjects();
    objs.forEach(o => {
        if (o.type === 'crewmate') {
            drawCharacter25D(ctx, o.x, o.y, {
                appearance: getCharacterAppearance(o.member),
                scale: 1.0,
                facing: o.x > footPlayer.x ? -1 : 1,
                animTime,
                isMoving: false,
                label: o.label
            });
        } else {
            ctx.fillStyle = o.color;
            ctx.strokeStyle = '#111'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(o.x, o.y, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

            ctx.font = 'bold 11px monospace';
            ctx.textAlign = 'center';
            const tw = ctx.measureText(o.label).width + 10;
            ctx.fillStyle = activeInteractable && activeInteractable.id === o.id ? '#d62828' : 'rgba(0,0,0,0.75)';
            ctx.fillRect(o.x - tw / 2, o.y - 34, tw, 16);
            ctx.fillStyle = '#fff';
            ctx.fillText(o.label, o.x, o.y - 22);
        }
    });

    // Draw Captain on Deck
    const cap = player.crew[0];
    drawCharacter25D(ctx, footPlayer.x, footPlayer.y, {
        appearance: getCharacterAppearance(cap),
        scale: 1.08,
        facing: footPlayer.facing,
        animTime,
        isMoving: footPlayer.isMoving,
        label: cap.name
    });
}

function drawPartyOnFoot(animTime) {
    // Follower crewmates trailing behind Captain on islands
    player.crew.slice(1).forEach((m, i) => {
        const offsetX = -footPlayer.facing * (34 + i * 28);
        const offsetY = (i % 2 === 0 ? -14 : 14);
        drawCharacter25D(ctx, footPlayer.x + offsetX, footPlayer.y + offsetY, {
            appearance: getCharacterAppearance(m),
            scale: 0.96,
            facing: footPlayer.facing,
            animTime: animTime + i * 200,
            isMoving: footPlayer.isMoving,
            label: m.name
        });
    });

    const cap = player.crew[0];
    drawCharacter25D(ctx, footPlayer.x, footPlayer.y, {
        appearance: getCharacterAppearance(cap),
        scale: 1.08,
        facing: footPlayer.facing,
        animTime,
        isMoving: footPlayer.isMoving,
        label: cap.name
    });
}

function showIslandHUD(isl) {
    if (worldMode !== 'sea') return;
    document.getElementById('island-hud').style.display = 'block';
    document.getElementById('island-name').innerText = `${isl.name} (Lv.${isl.level})`;
    document.getElementById('island-desc').innerText = isl.desc;
}

function leaveIsland() { document.getElementById('island-hud').style.display = 'none'; selectedIsland = null; }

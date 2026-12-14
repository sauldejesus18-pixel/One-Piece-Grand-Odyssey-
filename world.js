let worldCanvas, ctx;
let playerShip = { x: 130, y: 360, targetX: 130, targetY: 360 };
let selectedIsland = null;

function initWorld() {
    worldCanvas = document.getElementById('world-canvas');
    ctx = worldCanvas.getContext('2d');
    resizeCanvas();
    window.onresize = resizeCanvas;
    worldCanvas.onclick = handleWorldClick;
    requestAnimationFrame(updateWorld);
}

function resizeCanvas() {
    if (!worldCanvas) return;
    worldCanvas.width = worldCanvas.parentElement.clientWidth;
    worldCanvas.height = worldCanvas.parentElement.clientHeight;
}

function handleWorldClick(e) {
    const rect = worldCanvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    let clickedIsland = null;
    GAME_DATA.islands.forEach(isl => {
        if (Math.hypot(isl.x - clickX, isl.y - clickY) < 28) clickedIsland = isl;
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
}

function updateWorld() {
    if (document.getElementById('world-screen').classList.contains('active')) {
        const speed = 2.2 + (player.ship.upgrades.sails * 0.5);
        const dx = playerShip.targetX - playerShip.x;
        const dy = playerShip.targetY - playerShip.y;
        const dist = Math.hypot(dx, dy);

        if (dist > 3) {
            playerShip.x += (dx / dist) * speed;
            playerShip.y += (dy / dist) * speed;
        } else if (selectedIsland) {
            showIslandHUD(selectedIsland);
        }
        drawWorld();
    }
    requestAnimationFrame(updateWorld);
}

function drawWorld() {
    ctx.fillStyle = '#efe3c2';
    ctx.fillRect(0, 0, worldCanvas.width, worldCanvas.height);

    ctx.strokeStyle = 'rgba(138, 90, 54, 0.2)';
    ctx.lineWidth = 1;
    for (let x = 0; x < worldCanvas.width; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, worldCanvas.height); ctx.stroke(); }
    for (let y = 0; y < worldCanvas.height; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(worldCanvas.width, y); ctx.stroke(); }

    ctx.strokeStyle = '#8a5a36';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    GAME_DATA.islands.forEach((isl, i) => { if (i === 0) ctx.moveTo(isl.x, isl.y); else ctx.lineTo(isl.x, isl.y); });
    ctx.stroke();
    ctx.setLineDash([]);

    GAME_DATA.islands.forEach(isl => {
        ctx.beginPath();
        ctx.arc(isl.x, isl.y, 20, 0, Math.PI * 2);
        ctx.fillStyle = isl.type === 'boss' ? '#b22222' : '#d49a15';
        ctx.fill();
        ctx.strokeStyle = '#3a2618'; ctx.lineWidth = 3; ctx.stroke();

        ctx.fillStyle = '#22140a'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
        ctx.fillText(isl.name, isl.x, isl.y - 26);
    });

    ctx.fillStyle = '#4a2c11';
    ctx.beginPath(); ctx.ellipse(playerShip.x, playerShip.y + 4, 15, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();

    ctx.fillStyle = player.jollyRoger ? player.jollyRoger.bg : '#111';
    ctx.fillRect(playerShip.x - 6, playerShip.y - 14, 12, 12);
    ctx.strokeStyle = player.jollyRoger ? player.jollyRoger.accent : '#f1a208';
    ctx.strokeRect(playerShip.x - 6, playerShip.y - 14, 12, 12);
}

function showIslandHUD(isl) {
    document.getElementById('island-hud').style.display = 'block';
    document.getElementById('island-name').innerText = `${isl.name} (Livello consigliato: ${isl.level})`;
    document.getElementById('island-desc').innerText = isl.desc;
}

function leaveIsland() { document.getElementById('island-hud').style.display = 'none'; selectedIsland = null; }

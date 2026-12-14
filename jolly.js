function drawJollyRoger(canvas, config) {
    if (!canvas || !config) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const s = w / 160;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = config.bg || '#111111';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = config.accent || '#f1a208';
    ctx.lineWidth = 4 * s;
    ctx.strokeRect(3 * s, 3 * s, w - 6 * s, h - 6 * s);

    ctx.save();
    ctx.translate(cx, cy + 5 * s);
    if (config.back === 'bones') {
        ctx.strokeStyle = '#f5f5f5';
        ctx.lineWidth = 9 * s;
        ctx.lineCap = 'round';
        [-0.7, 0.7].forEach(ang => {
            ctx.save();
            ctx.rotate(ang);
            ctx.beginPath(); ctx.moveTo(-55 * s, 0); ctx.lineTo(55 * s, 0); ctx.stroke();
            [-55 * s, 55 * s].forEach(x => {
                ctx.fillStyle = '#f5f5f5';
                ctx.beginPath(); ctx.arc(x, -4 * s, 5 * s, 0, Math.PI * 2); ctx.fill();
                ctx.beginPath(); ctx.arc(x, 4 * s, 5 * s, 0, Math.PI * 2); ctx.fill();
            });
            ctx.restore();
        });
    } else if (config.back === 'swords') {
        [-0.75, 0.75].forEach(ang => {
            ctx.save();
            ctx.rotate(ang);
            ctx.fillStyle = '#d9e2ec';
            ctx.fillRect(-62 * s, -3 * s, 124 * s, 6 * s);
            ctx.fillStyle = config.accent || '#f1a208';
            ctx.fillRect(-35 * s, -10 * s, 5 * s, 20 * s);
            ctx.restore();
        });
    } else if (config.back === 'anchor') {
        ctx.strokeStyle = config.accent || '#f1a208';
        ctx.lineWidth = 7 * s;
        ctx.beginPath();
        ctx.moveTo(0, -55 * s); ctx.lineTo(0, 52 * s);
        ctx.moveTo(-25 * s, -35 * s); ctx.lineTo(25 * s, -35 * s);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 20 * s, 38 * s, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
    } else if (config.back === 'flames') {
        ctx.fillStyle = config.accent || '#f1a208';
        for (let i = 0; i < 12; i++) {
            ctx.save();
            ctx.rotate((i * Math.PI) / 6);
            ctx.beginPath();
            ctx.moveTo(-8 * s, -35 * s); ctx.lineTo(0, -64 * s); ctx.lineTo(8 * s, -35 * s);
            ctx.closePath(); ctx.fill();
            ctx.restore();
        }
    }
    ctx.restore();

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2.5 * s;
    ctx.beginPath(); ctx.arc(cx, cy - 2 * s, 28 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillRect(cx - 16 * s, cy + 16 * s, 32 * s, 18 * s);
    ctx.strokeRect(cx - 16 * s, cy + 16 * s, 32 * s, 18 * s);

    ctx.beginPath();
    ctx.moveTo(cx - 16 * s, cy + 25 * s); ctx.lineTo(cx + 16 * s, cy + 25 * s);
    ctx.moveTo(cx - 6 * s, cy + 16 * s); ctx.lineTo(cx - 6 * s, cy + 34 * s);
    ctx.moveTo(cx + 6 * s, cy + 16 * s); ctx.lineTo(cx + 6 * s, cy + 34 * s);
    ctx.stroke();

    ctx.fillStyle = '#111111';
    ctx.beginPath(); ctx.arc(cx - 10 * s, cy - 2 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 10 * s, cy - 2 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx, cy + 6 * s); ctx.lineTo(cx - 4 * s, cy + 13 * s); ctx.lineTo(cx + 4 * s, cy + 13 * s); ctx.closePath(); ctx.fill();

    if (config.scar === 'eye_scar') {
        ctx.strokeStyle = '#c1121f'; ctx.lineWidth = 2.5 * s;
        ctx.beginPath(); ctx.moveTo(cx - 17 * s, cy - 12 * s); ctx.lineTo(cx - 4 * s, cy + 9 * s); ctx.stroke();
    } else if (config.scar === 'eyepatch') {
        ctx.fillStyle = '#000';
        ctx.beginPath(); ctx.arc(cx + 10 * s, cy - 2 * s, 8.5 * s, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#000'; ctx.lineWidth = 2 * s;
        ctx.beginPath(); ctx.moveTo(cx - 24 * s, cy - 14 * s); ctx.lineTo(cx + 26 * s, cy + 4 * s); ctx.stroke();
    } else if (config.scar === 'moustache') {
        ctx.strokeStyle = '#111'; ctx.lineWidth = 4 * s;
        ctx.beginPath(); ctx.moveTo(cx - 26 * s, cy + 14 * s); ctx.quadraticCurveTo(cx, cy + 19 * s, cx + 26 * s, cy + 14 * s); ctx.stroke();
    }

    if (config.hat === 'captain') {
        ctx.fillStyle = '#1d2d44';
        ctx.beginPath(); ctx.moveTo(cx - 42 * s, cy - 20 * s); ctx.quadraticCurveTo(cx, cy - 52 * s, cx + 42 * s, cy - 20 * s); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = config.accent || '#f1a208'; ctx.lineWidth = 3 * s; ctx.stroke();
    } else if (config.hat === 'bandana') {
        ctx.fillStyle = config.accent || '#b22222';
        ctx.beginPath(); ctx.arc(cx, cy - 6 * s, 28 * s, Math.PI, 0); ctx.fill();
    } else if (config.hat === 'crown') {
        ctx.fillStyle = config.accent || '#f1a208';
        ctx.beginPath();
        ctx.moveTo(cx - 22 * s, cy - 24 * s); ctx.lineTo(cx - 22 * s, cy - 42 * s); ctx.lineTo(cx - 10 * s, cy - 32 * s);
        ctx.lineTo(cx, cy - 46 * s); ctx.lineTo(cx + 10 * s, cy - 32 * s); ctx.lineTo(cx + 22 * s, cy - 42 * s); ctx.lineTo(cx + 22 * s, cy - 24 * s);
        ctx.closePath(); ctx.fill();
    } else if (config.hat === 'horns') {
        ctx.fillStyle = '#e5e5e5';
        [-1, 1].forEach(dir => {
            ctx.beginPath();
            ctx.moveTo(cx + dir * 22 * s, cy - 16 * s);
            ctx.quadraticCurveTo(cx + dir * 45 * s, cy - 25 * s, cx + dir * 35 * s, cy - 46 * s);
            ctx.quadraticCurveTo(cx + dir * 28 * s, cy - 30 * s, cx + dir * 16 * s, cy - 22 * s);
            ctx.fill();
        });
    } else if (config.hat === 'strawhat') {
        ctx.fillStyle = '#f4d35e';
        ctx.beginPath(); ctx.arc(cx, cy - 16 * s, 26 * s, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#d62828';
        ctx.fillRect(cx - 26 * s, cy - 21 * s, 52 * s, 5 * s);
        ctx.fillStyle = '#f4d35e';
        ctx.fillRect(cx - 42 * s, cy - 16 * s, 84 * s, 5 * s);
    }
}

function updateJollyPreview() {
    const config = {
        bg: document.getElementById('jr-bg').value,
        back: document.getElementById('jr-back').value,
        hat: document.getElementById('jr-hat').value,
        scar: document.getElementById('jr-scar').value,
        accent: document.getElementById('jr-accent').value
    };
    drawJollyRoger(document.getElementById('jolly-preview-canvas'), config);
}

function applyIngameJolly() {
    player.jollyRoger = {
        bg: document.getElementById('ig-jr-bg').value,
        back: document.getElementById('ig-jr-back').value,
        hat: document.getElementById('ig-jr-hat').value,
        scar: document.getElementById('ig-jr-scar').value,
        accent: document.getElementById('ig-jr-accent').value
    };
    drawJollyRoger(document.getElementById('ingame-jolly-canvas'), player.jollyRoger);
    drawJollyRoger(document.getElementById('hud-jolly-canvas'), player.jollyRoger);
}

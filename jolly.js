const JOLLY_OPTIONS = {
    shape: [
        { val: 'rect', label: 'Bandiera Classica' },
        { val: 'swallowtail', label: 'Coda di Rondine' },
        { val: 'pennant', label: 'Gagliardetto Triangolare' },
        { val: 'shield', label: 'Stemma / Scudo' },
        { val: 'tattered', label: 'Bandiera Strappata' }
    ],
    pattern: [
        { val: 'solid', label: 'Tinta Unita' },
        { val: 'halves_v', label: 'Bicolore Verticale' },
        { val: 'diagonal', label: 'Banda Diagonale' },
        { val: 'sunburst', label: 'Raggi Pirata' },
        { val: 'stripes', label: 'Strisce Orizzontali' }
    ],
    back: [
        { val: 'bones', label: 'Ossa Incrociate' },
        { val: 'swords', label: 'Sciabole Incrociate' },
        { val: 'anchor', label: 'Ancora Dorata' },
        { val: 'flames', label: 'Fiamme / Sole' },
        { val: 'trident', label: 'Tridente degli Abissi' },
        { val: 'wings', label: 'Ali del Cielo' },
        { val: 'cannon', label: 'Cannoni Incrociati' },
        { val: 'lightning', label: 'Fulmini Gemelli' }
    ],
    skullStyle: [
        { val: 'classic', label: 'Teschio Classico' },
        { val: 'demon', label: 'Teschio Demoniaco (Zanne)' },
        { val: 'cyborg', label: 'Teschio Meccanico' },
        { val: 'ghost', label: 'Spettro Fiammante' },
        { val: 'beast', label: 'Bestia Feroce' }
    ],
    eyes: [
        { val: 'normal', label: 'Orbita Vuota' },
        { val: 'glow', label: 'Occhi Infuocati' },
        { val: 'cross', label: 'Occhi a X' },
        { val: 'angry', label: 'Sguardo Feroce' }
    ],
    hat: [
        { val: 'captain', label: 'Cappello da Capitano' },
        { val: 'bandana', label: 'Bandana Pirata' },
        { val: 'crown', label: 'Corona Reale' },
        { val: 'horns', label: 'Elmo Cornuto' },
        { val: 'strawhat', label: 'Cappello di Paglia' },
        { val: 'afro', label: 'Chioma Afro / Fiamme' },
        { val: 'marine', label: 'Berretto Marina' },
        { val: 'none', label: 'Nessun Copricapo' }
    ],
    scar: [
        { val: 'none', label: 'Nessun Segno' },
        { val: 'eye_scar', label: 'Cicatrice sull\'Occhio' },
        { val: 'eyepatch', label: 'Benda sull\'Occhio' },
        { val: 'moustache', label: 'Baffi da Corsaro' },
        { val: 'beard', label: 'Barba Intrecciata' },
        { val: 'stitches', label: 'Cicatrice a Punti' },
        { val: 'smoke', label: 'Sigaro / Fumo' }
    ]
};

function defaultJollyConfig() {
    return {
        shape: 'rect',
        pattern: 'solid',
        bg: '#111111',
        bg2: '#5c1414',
        back: 'bones',
        skullStyle: 'classic',
        eyes: 'normal',
        hat: 'captain',
        scar: 'none',
        accent: '#f1a208',
        skullColor: '#ffffff'
    };
}

function buildJollyEditorUI(containerId, prefix, onChangeFnName) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const selects = [
        { key: 'shape', title: 'Forma Vessillo' },
        { key: 'pattern', title: 'Motivo Sfondo' },
        { key: 'back', title: 'Simbolo Dietro' },
        { key: 'skullStyle', title: 'Stile Teschio' },
        { key: 'eyes', title: 'Espressione Occhi' },
        { key: 'hat', title: 'Copricapo' },
        { key: 'scar', title: 'Segno Distintivo' }
    ];
    let html = selects.map(s => `
        <label>${s.title}:
            <select id="${prefix}-${s.key}" onchange="${onChangeFnName}()">
                ${JOLLY_OPTIONS[s.key].map(o => `<option value="${o.val}">${o.label}</option>`).join('')}
            </select>
        </label>
    `).join('');

    html += `
        <div class="jolly-colors-row">
            <label>Sfondo 1:<input type="color" id="${prefix}-bg" value="#111111" onchange="${onChangeFnName}()"></label>
            <label>Sfondo 2:<input type="color" id="${prefix}-bg2" value="#5c1414" onchange="${onChangeFnName}()"></label>
            <label>Dettagli:<input type="color" id="${prefix}-accent" value="#f1a208" onchange="${onChangeFnName}()"></label>
            <label>Teschio:<input type="color" id="${prefix}-skullColor" value="#ffffff" onchange="${onChangeFnName}()"></label>
        </div>
    `;
    container.innerHTML = html;
}

function readJollyFromUI(prefix) {
    const cfg = defaultJollyConfig();
    Object.keys(cfg).forEach(k => {
        const el = document.getElementById(`${prefix}-${k}`);
        if (el) cfg[k] = el.value;
    });
    return cfg;
}

function writeJollyToUI(prefix, cfg) {
    const full = { ...defaultJollyConfig(), ...cfg };
    Object.keys(full).forEach(k => {
        const el = document.getElementById(`${prefix}-${k}`);
        if (el) el.value = full[k];
    });
}

function randomizeJolly(prefix) {
    const pick = arr => arr[Math.floor(Math.random() * arr.length)].val;
    const randColors = ['#111111', '#7a1616', '#132c4a', '#2c1d11', '#1b4332', '#3c096c', '#590d22'];
    const randAccents = ['#f1a208', '#00f5d4', '#ff4d6d', '#ffd166', '#e0aaff', '#ff9f1c'];
    const cfg = {
        shape: pick(JOLLY_OPTIONS.shape),
        pattern: pick(JOLLY_OPTIONS.pattern),
        bg: randColors[Math.floor(Math.random() * randColors.length)],
        bg2: randColors[Math.floor(Math.random() * randColors.length)],
        back: pick(JOLLY_OPTIONS.back),
        skullStyle: pick(JOLLY_OPTIONS.skullStyle),
        eyes: pick(JOLLY_OPTIONS.eyes),
        hat: pick(JOLLY_OPTIONS.hat),
        scar: pick(JOLLY_OPTIONS.scar),
        accent: randAccents[Math.floor(Math.random() * randAccents.length)],
        skullColor: Math.random() > 0.2 ? '#ffffff' : '#f4e4c1'
    };
    writeJollyToUI(prefix, cfg);
    if (prefix === 'jr') updateJollyPreview();
    else applyIngameJolly();
}

function drawJollyRoger(canvas, rawConfig) {
    if (!canvas) return;
    const config = { ...defaultJollyConfig(), ...(rawConfig || {}) };
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const s = w / 160;

    ctx.clearRect(0, 0, w, h);
    ctx.save();

    // 1. Flag Shape Clip
    ctx.beginPath();
    if (config.shape === 'swallowtail') {
        ctx.moveTo(4 * s, 6 * s);
        ctx.lineTo(w - 4 * s, 6 * s);
        ctx.lineTo(w - 28 * s, cy);
        ctx.lineTo(w - 4 * s, h - 6 * s);
        ctx.lineTo(4 * s, h - 6 * s);
        ctx.closePath();
    } else if (config.shape === 'pennant') {
        ctx.moveTo(6 * s, 6 * s);
        ctx.lineTo(w - 4 * s, cy);
        ctx.lineTo(6 * s, h - 6 * s);
        ctx.closePath();
    } else if (config.shape === 'shield') {
        ctx.moveTo(10 * s, 6 * s);
        ctx.lineTo(w - 10 * s, 6 * s);
        ctx.lineTo(w - 10 * s, cy + 12 * s);
        ctx.quadraticCurveTo(cx, h - 2 * s, 10 * s, cy + 12 * s);
        ctx.closePath();
    } else if (config.shape === 'tattered') {
        ctx.moveTo(4 * s, 6 * s);
        ctx.lineTo(w - 4 * s, 8 * s);
        ctx.lineTo(w - 14 * s, cy - 22 * s);
        ctx.lineTo(w - 4 * s, cy);
        ctx.lineTo(w - 16 * s, cy + 24 * s);
        ctx.lineTo(w - 6 * s, h - 6 * s);
        ctx.lineTo(4 * s, h - 8 * s);
        ctx.closePath();
    } else {
        ctx.rect(3 * s, 3 * s, w - 6 * s, h - 6 * s);
    }
    ctx.clip();

    // 2. Background & Pattern
    ctx.fillStyle = config.bg;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = config.bg2;
    if (config.pattern === 'halves_v') {
        ctx.fillRect(cx, 0, cx, h);
    } else if (config.pattern === 'diagonal') {
        ctx.beginPath();
        ctx.moveTo(0, h); ctx.lineTo(w, 0); ctx.lineTo(w, 40 * s); ctx.lineTo(40 * s, h);
        ctx.closePath(); ctx.fill();
    } else if (config.pattern === 'sunburst') {
        for (let i = 0; i < 8; i++) {
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            const a1 = (i * Math.PI) / 4;
            const a2 = a1 + Math.PI / 8;
            ctx.lineTo(cx + Math.cos(a1) * w, cy + Math.sin(a1) * h);
            ctx.lineTo(cx + Math.cos(a2) * w, cy + Math.sin(a2) * h);
            ctx.closePath(); ctx.fill();
        }
    } else if (config.pattern === 'stripes') {
        for (let y = 0; y < h; y += 28 * s) {
            ctx.fillRect(0, y, w, 14 * s);
        }
    }

    // 3. Back Symbol
    ctx.save();
    ctx.translate(cx, cy + 4 * s);
    const acc = config.accent || '#f1a208';
    if (config.back === 'bones') {
        ctx.strokeStyle = '#f5f5f5'; ctx.lineWidth = 8.5 * s; ctx.lineCap = 'round';
        [-0.7, 0.7].forEach(ang => {
            ctx.save(); ctx.rotate(ang);
            ctx.beginPath(); ctx.moveTo(-54 * s, 0); ctx.lineTo(54 * s, 0); ctx.stroke();
            [-54 * s, 54 * s].forEach(x => {
                ctx.fillStyle = '#f5f5f5';
                ctx.beginPath(); ctx.arc(x, -4 * s, 4.5 * s, 0, Math.PI * 2); ctx.fill();
                ctx.beginPath(); ctx.arc(x, 4 * s, 4.5 * s, 0, Math.PI * 2); ctx.fill();
            });
            ctx.restore();
        });
    } else if (config.back === 'swords') {
        [-0.75, 0.75].forEach(ang => {
            ctx.save(); ctx.rotate(ang);
            ctx.fillStyle = '#dce6f2'; ctx.fillRect(-60 * s, -3 * s, 120 * s, 6 * s);
            ctx.fillStyle = acc; ctx.fillRect(-34 * s, -10 * s, 5 * s, 20 * s);
            ctx.restore();
        });
    } else if (config.back === 'anchor') {
        ctx.strokeStyle = acc; ctx.lineWidth = 7 * s;
        ctx.beginPath(); ctx.moveTo(0, -54 * s); ctx.lineTo(0, 50 * s);
        ctx.moveTo(-24 * s, -34 * s); ctx.lineTo(24 * s, -34 * s); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 18 * s, 36 * s, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    } else if (config.back === 'flames') {
        ctx.fillStyle = acc;
        for (let i = 0; i < 12; i++) {
            ctx.save(); ctx.rotate((i * Math.PI) / 6);
            ctx.beginPath(); ctx.moveTo(-8 * s, -34 * s); ctx.lineTo(0, -62 * s); ctx.lineTo(8 * s, -34 * s);
            ctx.closePath(); ctx.fill(); ctx.restore();
        }
    } else if (config.back === 'trident') {
        ctx.strokeStyle = acc; ctx.lineWidth = 6 * s;
        ctx.beginPath(); ctx.moveTo(0, -60 * s); ctx.lineTo(0, 56 * s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-20 * s, -34 * s); ctx.lineTo(-20 * s, -54 * s);
        ctx.moveTo(20 * s, -34 * s); ctx.lineTo(20 * s, -54 * s);
        ctx.moveTo(-20 * s, -34 * s); ctx.lineTo(20 * s, -34 * s); ctx.stroke();
    } else if (config.back === 'wings') {
        ctx.fillStyle = '#f8f9fa';
        [-1, 1].forEach(dir => {
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(dir * 55 * s, -45 * s, dir * 68 * s, -10 * s);
            ctx.quadraticCurveTo(dir * 45 * s, 15 * s, 0, 14 * s);
            ctx.fill();
        });
    } else if (config.back === 'cannon') {
        [-0.65, 0.65].forEach(ang => {
            ctx.save(); ctx.rotate(ang);
            ctx.fillStyle = '#495057'; ctx.fillRect(-52 * s, -7 * s, 104 * s, 14 * s);
            ctx.fillStyle = acc; ctx.fillRect(-46 * s, -9 * s, 8 * s, 18 * s);
            ctx.restore();
        });
    } else if (config.back === 'lightning') {
        ctx.fillStyle = acc;
        [-1, 1].forEach(dir => {
            ctx.beginPath();
            ctx.moveTo(dir * 16 * s, -56 * s); ctx.lineTo(dir * 46 * s, -8 * s);
            ctx.lineTo(dir * 26 * s, -4 * s); ctx.lineTo(dir * 48 * s, 54 * s);
            ctx.lineTo(dir * 12 * s, 8 * s); ctx.lineTo(dir * 28 * s, 4 * s);
            ctx.closePath(); ctx.fill();
        });
    }
    ctx.restore();

    // 4. Skull Base
    const skCol = config.skullColor || '#ffffff';
    ctx.fillStyle = skCol;
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2.5 * s;

    if (config.skullStyle === 'ghost') {
        ctx.beginPath();
        ctx.arc(cx, cy - 4 * s, 27 * s, Math.PI, 0);
        ctx.lineTo(cx + 27 * s, cy + 28 * s);
        ctx.lineTo(cx + 14 * s, cy + 20 * s);
        ctx.lineTo(cx, cy + 30 * s);
        ctx.lineTo(cx - 14 * s, cy + 20 * s);
        ctx.lineTo(cx - 27 * s, cy + 28 * s);
        ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
        ctx.beginPath(); ctx.arc(cx, cy - 2 * s, 27 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillRect(cx - 15 * s, cy + 15 * s, 30 * s, 17 * s);
        ctx.strokeRect(cx - 15 * s, cy + 15 * s, 30 * s, 17 * s);
        // Teeth
        ctx.beginPath();
        ctx.moveTo(cx - 15 * s, cy + 23 * s); ctx.lineTo(cx + 15 * s, cy + 23 * s);
        ctx.moveTo(cx - 5 * s, cy + 15 * s); ctx.lineTo(cx - 5 * s, cy + 32 * s);
        ctx.moveTo(cx + 5 * s, cy + 15 * s); ctx.lineTo(cx + 5 * s, cy + 32 * s);
        ctx.stroke();

        if (config.skullStyle === 'demon' || config.skullStyle === 'beast') {
            ctx.fillStyle = '#fff';
            [-13 * s, 13 * s].forEach(fx => {
                ctx.beginPath();
                ctx.moveTo(cx + fx - 3 * s, cy + 15 * s);
                ctx.lineTo(cx + fx, cy + 28 * s);
                ctx.lineTo(cx + fx + 3 * s, cy + 15 * s);
                ctx.closePath(); ctx.fill(); ctx.stroke();
            });
        }
        if (config.skullStyle === 'cyborg') {
            ctx.fillStyle = '#6c757d';
            ctx.fillRect(cx + 2 * s, cy - 22 * s, 22 * s, 34 * s);
            ctx.strokeRect(cx + 2 * s, cy - 22 * s, 22 * s, 34 * s);
        }
    }

    // 5. Eyes & Nose
    const eyeFill = config.eyes === 'glow' ? '#ff2a2a' : '#111111';
    ctx.fillStyle = eyeFill;
    if (config.eyes === 'cross') {
        ctx.strokeStyle = '#111111'; ctx.lineWidth = 3 * s;
        [-10 * s, 10 * s].forEach(ex => {
            ctx.beginPath();
            ctx.moveTo(cx + ex - 5 * s, cy - 7 * s); ctx.lineTo(cx + ex + 5 * s, cy + 3 * s);
            ctx.moveTo(cx + ex + 5 * s, cy - 7 * s); ctx.lineTo(cx + ex - 5 * s, cy + 3 * s);
            ctx.stroke();
        });
    } else if (config.eyes === 'angry') {
        [-1, 1].forEach(dir => {
            ctx.beginPath();
            ctx.moveTo(cx + dir * 4 * s, cy - 5 * s);
            ctx.lineTo(cx + dir * 17 * s, cy - 9 * s);
            ctx.lineTo(cx + dir * 15 * s, cy + 3 * s);
            ctx.closePath(); ctx.fill();
        });
    } else {
        ctx.beginPath(); ctx.arc(cx - 10 * s, cy - 2 * s, 6.5 * s, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + 10 * s, cy - 2 * s, 6.5 * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.moveTo(cx, cy + 6 * s); ctx.lineTo(cx - 4 * s, cy + 12 * s); ctx.lineTo(cx + 4 * s, cy + 12 * s); ctx.closePath(); ctx.fill();

    // 6. Scars / Distinguishing Marks
    if (config.scar === 'eye_scar') {
        ctx.strokeStyle = '#c1121f'; ctx.lineWidth = 2.5 * s;
        ctx.beginPath(); ctx.moveTo(cx - 17 * s, cy - 12 * s); ctx.lineTo(cx - 4 * s, cy + 9 * s); ctx.stroke();
    } else if (config.scar === 'eyepatch') {
        ctx.fillStyle = '#000';
        ctx.beginPath(); ctx.arc(cx + 10 * s, cy - 2 * s, 8 * s, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#000'; ctx.lineWidth = 2 * s;
        ctx.beginPath(); ctx.moveTo(cx - 24 * s, cy - 14 * s); ctx.lineTo(cx + 26 * s, cy + 4 * s); ctx.stroke();
    } else if (config.scar === 'moustache') {
        ctx.strokeStyle = '#111'; ctx.lineWidth = 4 * s;
        ctx.beginPath(); ctx.moveTo(cx - 26 * s, cy + 13 * s); ctx.quadraticCurveTo(cx, cy + 18 * s, cx + 26 * s, cy + 13 * s); ctx.stroke();
    } else if (config.scar === 'beard') {
        ctx.fillStyle = '#1b1b1b';
        ctx.beginPath();
        ctx.moveTo(cx - 16 * s, cy + 28 * s); ctx.lineTo(cx, cy + 52 * s); ctx.lineTo(cx + 16 * s, cy + 28 * s);
        ctx.closePath(); ctx.fill();
    } else if (config.scar === 'stitches') {
        ctx.strokeStyle = '#222'; ctx.lineWidth = 2 * s;
        ctx.beginPath(); ctx.moveTo(cx - 18 * s, cy - 15 * s); ctx.lineTo(cx + 18 * s, cy - 15 * s);
        for (let sx = -12; sx <= 12; sx += 8) {
            ctx.moveTo(cx + sx * s, cy - 19 * s); ctx.lineTo(cx + sx * s, cy - 11 * s);
        }
        ctx.stroke();
    } else if (config.scar === 'smoke') {
        ctx.fillStyle = '#8d5524';
        ctx.fillRect(cx + 10 * s, cy + 21 * s, 22 * s, 4 * s);
        ctx.fillStyle = 'rgba(220,220,220,0.75)';
        ctx.beginPath(); ctx.arc(cx + 36 * s, cy + 15 * s, 5 * s, 0, Math.PI * 2); ctx.fill();
    }

    // 7. Headwear
    if (config.hat === 'captain') {
        ctx.fillStyle = '#1d2d44';
        ctx.beginPath(); ctx.moveTo(cx - 42 * s, cy - 19 * s); ctx.quadraticCurveTo(cx, cy - 52 * s, cx + 42 * s, cy - 19 * s); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = acc; ctx.lineWidth = 3 * s; ctx.stroke();
    } else if (config.hat === 'bandana') {
        ctx.fillStyle = acc;
        ctx.beginPath(); ctx.arc(cx, cy - 6 * s, 27 * s, Math.PI, 0); ctx.fill();
    } else if (config.hat === 'crown') {
        ctx.fillStyle = acc;
        ctx.beginPath();
        ctx.moveTo(cx - 22 * s, cy - 23 * s); ctx.lineTo(cx - 22 * s, cy - 42 * s); ctx.lineTo(cx - 10 * s, cy - 31 * s);
        ctx.lineTo(cx, cy - 46 * s); ctx.lineTo(cx + 10 * s, cy - 31 * s); ctx.lineTo(cx + 22 * s, cy - 42 * s); ctx.lineTo(cx + 22 * s, cy - 23 * s);
        ctx.closePath(); ctx.fill();
    } else if (config.hat === 'horns') {
        ctx.fillStyle = '#e5e5e5';
        [-1, 1].forEach(dir => {
            ctx.beginPath();
            ctx.moveTo(cx + dir * 21 * s, cy - 16 * s);
            ctx.quadraticCurveTo(cx + dir * 45 * s, cy - 25 * s, cx + dir * 35 * s, cy - 46 * s);
            ctx.quadraticCurveTo(cx + dir * 28 * s, cy - 30 * s, cx + dir * 16 * s, cy - 22 * s);
            ctx.fill();
        });
    } else if (config.hat === 'strawhat') {
        ctx.fillStyle = '#f4d35e';
        ctx.beginPath(); ctx.arc(cx, cy - 16 * s, 26 * s, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#d62828'; ctx.fillRect(cx - 26 * s, cy - 21 * s, 52 * s, 5 * s);
        ctx.fillStyle = '#f4d35e'; ctx.fillRect(cx - 42 * s, cy - 16 * s, 84 * s, 5 * s);
    } else if (config.hat === 'afro') {
        ctx.fillStyle = '#1a1a1a';
        ctx.beginPath(); ctx.arc(cx, cy - 22 * s, 34 * s, 0, Math.PI * 2); ctx.fill();
    } else if (config.hat === 'marine') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(cx, cy - 16 * s, 27 * s, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#1d3557'; ctx.fillRect(cx - 32 * s, cy - 18 * s, 64 * s, 5 * s);
    }

    ctx.restore();

    // Border Frame
    ctx.strokeStyle = acc;
    ctx.lineWidth = 3.5 * s;
    ctx.strokeRect(2 * s, 2 * s, w - 4 * s, h - 4 * s);
}

function updateJollyPreview() {
    const config = readJollyFromUI('jr');
    drawJollyRoger(document.getElementById('jolly-preview-canvas'), config);
}

function applyIngameJolly() {
    player.jollyRoger = readJollyFromUI('ig');
    drawJollyRoger(document.getElementById('ingame-jolly-canvas'), player.jollyRoger);
    drawJollyRoger(document.getElementById('hud-jolly-canvas'), player.jollyRoger);
}

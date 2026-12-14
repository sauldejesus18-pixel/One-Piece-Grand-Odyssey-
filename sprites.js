function getCharacterAppearance(member) {
    const id = member.id || '';
    const name = (member.name || '').toLowerCase();
    const style = member.style || '';

    if (id === 'luffy' || name.includes('luffy')) {
        return {
            hair: '#141414', skin: '#f1c27d', shirt: '#d62828', pants: '#1d4ed8',
            hat: 'strawhat', weapon: 'fist', cape: null, accent: '#f4d35e',
            eyeScar: true, aura: '#ff9f1c'
        };
    }
    if (id === 'zoro' || name.includes('zoro')) {
        return {
            hair: '#2d6a4f', skin: '#e8b974', shirt: '#1b4332', pants: '#111827',
            hat: 'bandana_green', weapon: 'three_swords', cape: null, accent: '#40916c',
            eyeScar: true, aura: '#52b788'
        };
    }
    if (id === 'nami' || name.includes('nami')) {
        return {
            hair: '#f77f00', skin: '#f8d3a8', shirt: '#48cae4', pants: '#1d3557',
            hat: null, weapon: 'staff', cape: null, accent: '#00b4d8',
            eyeScar: false, aura: '#90e0ef'
        };
    }
    if (id === 'usopp' || name.includes('usopp')) {
        return {
            hair: '#1f1f1f', skin: '#dca56a', shirt: '#6b4423', pants: '#8d6e63',
            hat: 'goggles', weapon: 'slingshot', cape: null, accent: '#f4a261',
            eyeScar: false, aura: '#e9c46a'
        };
    }
    if (id === 'sanji' || name.includes('sanji')) {
        return {
            hair: '#ffd166', skin: '#f6cfa0', shirt: '#111827', pants: '#111827',
            hat: null, weapon: 'kick_fire', cape: null, accent: '#ef476f',
            eyeScar: false, aura: '#ff5400'
        };
    }
    if (id === 'kaelen') {
        return {
            hair: '#3a86ff', skin: '#f1c27d', shirt: '#1d3557', pants: '#2b2d42',
            hat: 'hood', weapon: 'dagger', cape: '#457b9d', accent: '#a8dadc',
            eyeScar: false, aura: '#3a86ff'
        };
    }
    if (id === 'vespera') {
        return {
            hair: '#9b5de5', skin: '#e0ac69', shirt: '#590d22', pants: '#22223b',
            hat: null, weapon: 'hammer', cape: '#800f2f', accent: '#ff758f',
            eyeScar: false, aura: '#c77dff'
        };
    }
    if (id === 'dorian') {
        return {
            hair: '#e5e5e5', skin: '#f3c697', shirt: '#2a9d8f', pants: '#264653',
            hat: 'marine', weapon: 'staff', cape: '#e9ecef', accent: '#8ecae6',
            eyeScar: false, aura: '#2ec4b6'
        };
    }

    // Custom Captain based on style & Jolly Roger accent
    const jrAcc = (typeof player !== 'undefined' && player.jollyRoger) ? player.jollyRoger.accent : '#f1a208';
    const jrBg = (typeof player !== 'undefined' && player.jollyRoger) ? player.jollyRoger.bg : '#7a1616';
    if (style === 'Spadaccino') {
        return {
            hair: '#22223b', skin: '#f1c27d', shirt: '#f8f9fa', pants: '#1a1a2e',
            hat: 'captain', weapon: 'katana', cape: jrBg, accent: jrAcc,
            eyeScar: false, aura: jrAcc
        };
    }
    if (style === 'Tiratore') {
        return {
            hair: '#4a2c11', skin: '#e8b974', shirt: '#1d3557', pants: '#111827',
            hat: 'goggles', weapon: 'rifle', cape: jrBg, accent: jrAcc,
            eyeScar: false, aura: '#00f5d4'
        };
    }
    return {
        hair: '#3d2516', skin: '#e0ac69', shirt: '#7f1d1d', pants: '#1f2937',
        hat: 'bandana', weapon: 'gauntlets', cape: jrBg, accent: jrAcc,
        eyeScar: false, aura: jrAcc
    };
}

function getEnemyAppearance(enemy) {
    const n = (enemy.name || '').toLowerCase();
    if (n.includes('arlong') || enemy.isBoss) {
        return {
            hair: '#111111', skin: '#4ea8de', shirt: '#7209b7', pants: '#3a0ca3',
            hat: 'saw_fin', weapon: 'kiribachi', cape: null, accent: '#f72585',
            isFishman: true, aura: '#b5179e'
        };
    }
    if (n.includes('marina') || n.includes('morgan')) {
        return {
            hair: '#adb5bd', skin: '#f1c27d', shirt: '#ffffff', pants: '#1d3557',
            hat: 'marine', weapon: 'axe_hand', cape: '#ffffff', accent: '#ffd166',
            isFishman: false, aura: '#4cc9f0'
        };
    }
    return {
        hair: '#5c2c16', skin: '#dca56a', shirt: '#6c757d', pants: '#212529',
        hat: 'bandana', weapon: 'cutlass', cape: null, accent: '#e63946',
        isFishman: false, aura: '#e63946'
    };
}

function drawCharacter25D(ctx, x, y, opts) {
    const {
        appearance, scale = 1, facing = 1, animTime = 0, isMoving = false,
        pose = 'idle', auraActive = false, label = '', hpRatio = null
    } = opts;

    const bob = isMoving ? Math.abs(Math.sin(animTime * 0.014)) * 5 : Math.sin(animTime * 0.005) * 2;
    const legSwing = isMoving ? Math.sin(animTime * 0.014) * 7 : 0;
    const armSwing = pose === 'attack' ? -18 : (isMoving ? -Math.sin(animTime * 0.014) * 6 : 0);

    ctx.save();
    ctx.translate(x, y);

    // 2.5D Ground Drop Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.beginPath();
    ctx.ellipse(0, 4 * scale, 18 * scale, 7 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Awakening / Haki Aura
    if (auraActive) {
        const pulse = 1 + Math.sin(animTime * 0.015) * 0.12;
        const grad = ctx.createRadialGradient(0, -24 * scale, 4 * scale, 0, -24 * scale, 36 * scale * pulse);
        grad.addColorStop(0, 'rgba(255, 215, 0, 0.55)');
        grad.addColorStop(0.6, 'rgba(255, 69, 0, 0.3)');
        grad.addColorStop(1, 'rgba(255, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, -24 * scale, 36 * scale * pulse, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.scale(facing * scale, scale);
    ctx.translate(0, -bob);

    // Cape (behind body)
    if (appearance.cape) {
        ctx.fillStyle = appearance.cape;
        ctx.strokeStyle = '#111';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-8, -36);
        ctx.lineTo(-18 - Math.sin(animTime * 0.008) * 3, -4);
        ctx.lineTo(6, -6);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
    }

    // Legs (with 2.5D shading)
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#111';
    [-1, 1].forEach((side, idx) => {
        const swing = idx === 0 ? legSwing : -legSwing;
        ctx.fillStyle = appearance.pants;
        ctx.beginPath();
        ctx.roundRect(-7 + side * 4 + swing * 0.4, -16, 7, 17, 3);
        ctx.fill(); ctx.stroke();
        // Boot/Sandal
        ctx.fillStyle = '#3d2516';
        ctx.fillRect(-8 + side * 4 + swing * 0.4, -3, 9, 4);
    });

    // Torso (3D shaded vest/coat)
    const torsoGrad = ctx.createLinearGradient(-11, -38, 11, -15);
    torsoGrad.addColorStop(0, appearance.shirt);
    torsoGrad.addColorStop(1, '#111111');
    ctx.fillStyle = torsoGrad;
    ctx.beginPath();
    ctx.roundRect(-11, -38, 22, 23, 5);
    ctx.fill(); ctx.stroke();

    // Belt / Sash
    ctx.fillStyle = appearance.accent || '#f1a208';
    ctx.fillRect(-11, -19, 22, 4);

    // Head (with 2.5D sphere shading)
    const headGrad = ctx.createRadialGradient(-3, -51, 2, 0, -49, 13);
    headGrad.addColorStop(0, appearance.skin);
    headGrad.addColorStop(1, '#b07d4f');
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.arc(0, -49, 12, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Hair
    ctx.fillStyle = appearance.hair;
    ctx.beginPath();
    ctx.arc(-1, -51, 12.5, Math.PI * 0.85, Math.PI * 2.05);
    ctx.fill();

    // Eyes & Expression
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.arc(4, -49, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(9, -49, 1.6, 0, Math.PI * 2); ctx.fill();
    if (appearance.eyeScar) {
        ctx.strokeStyle = '#9b2226'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(2, -46); ctx.lineTo(6, -44); ctx.stroke();
    }

    // Headgear
    if (appearance.hat === 'strawhat') {
        ctx.fillStyle = '#f4d35e'; ctx.strokeStyle = '#3a2618'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(0, -55, 11, Math.PI, 0); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#d62828'; ctx.fillRect(-11, -57, 22, 3);
        ctx.fillStyle = '#f4d35e';
        ctx.beginPath(); ctx.ellipse(0, -54, 18, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (appearance.hat === 'captain') {
        ctx.fillStyle = '#1d2d44'; ctx.strokeStyle = appearance.accent; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-17, -55); ctx.quadraticCurveTo(0, -70, 17, -55); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (appearance.hat === 'bandana' || appearance.hat === 'bandana_green') {
        ctx.fillStyle = appearance.hat === 'bandana_green' ? '#1b4332' : appearance.accent;
        ctx.beginPath(); ctx.arc(0, -52, 12, Math.PI, 0); ctx.fill();
    } else if (appearance.hat === 'goggles') {
        ctx.fillStyle = '#adb5bd'; ctx.fillRect(-8, -57, 18, 5);
        ctx.fillStyle = '#48cae4'; ctx.beginPath(); ctx.arc(3, -55, 3, 0, Math.PI * 2); ctx.fill();
    } else if (appearance.hat === 'marine') {
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, -54, 12, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#1d3557'; ctx.fillRect(-4, -55, 18, 3);
    } else if (appearance.hat === 'saw_fin') {
        ctx.fillStyle = '#4ea8de';
        ctx.beginPath(); ctx.moveTo(-4, -60); ctx.lineTo(-10, -74); ctx.lineTo(6, -60); ctx.closePath(); ctx.fill();
    }

    // Front Arm + Weapon
    ctx.save();
    ctx.translate(2, -33);
    ctx.rotate((armSwing * Math.PI) / 180);
    ctx.fillStyle = appearance.skin;
    ctx.strokeStyle = '#111'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.roundRect(-3, 0, 6, 15, 3); ctx.fill(); ctx.stroke();

    // Weapons
    if (appearance.weapon === 'katana' || appearance.weapon === 'three_swords' || appearance.weapon === 'cutlass') {
        ctx.fillStyle = '#e5e5e5';
        ctx.beginPath();
        ctx.moveTo(2, 12); ctx.lineTo(34, pose === 'attack' ? 4 : -8); ctx.lineTo(32, pose === 'attack' ? 8 : -4); ctx.lineTo(2, 15);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = appearance.accent;
        ctx.fillRect(0, 10, 6, 6);
    } else if (appearance.weapon === 'kiribachi') {
        ctx.fillStyle = '#ced4da';
        ctx.beginPath();
        ctx.moveTo(2, 10); ctx.lineTo(42, 0); ctx.lineTo(38, 12); ctx.lineTo(2, 16);
        ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (appearance.weapon === 'staff') {
        ctx.strokeStyle = '#00b4d8'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(-12, 18); ctx.lineTo(28, -6); ctx.stroke();
    } else if (appearance.weapon === 'rifle') {
        ctx.fillStyle = '#5c4033'; ctx.fillRect(-4, 10, 28, 4);
        ctx.fillStyle = '#adb5bd'; ctx.fillRect(14, 9, 16, 2.5);
    } else if (appearance.weapon === 'slingshot') {
        ctx.strokeStyle = '#8d5524'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(2, 12); ctx.lineTo(16, 4); ctx.lineTo(22, -4); ctx.moveTo(16, 4); ctx.lineTo(24, 6); ctx.stroke();
    } else if (appearance.weapon === 'gauntlets') {
        ctx.fillStyle = '#adb5bd';
        ctx.beginPath(); ctx.arc(1, 15, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (appearance.weapon === 'hammer') {
        ctx.fillStyle = '#6c757d'; ctx.fillRect(16, 2, 10, 16);
        ctx.strokeStyle = '#5c4033'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(0, 13); ctx.lineTo(20, 10); ctx.stroke();
    }
    ctx.restore();

    ctx.restore(); // undo facing/scale/bob

    // Nameplate & Mini HP Bar in 2.5D Space
    if (label) {
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(0,0,0,0.65)';
        const tw = ctx.measureText(label).width + 10;
        ctx.fillRect(x - tw / 2, y - 74 * scale, tw, 15);
        ctx.fillStyle = '#fff';
        ctx.fillText(label, x, y - 63 * scale);
    }
    if (hpRatio !== null) {
        const bw = 44 * scale;
        ctx.fillStyle = '#222';
        ctx.fillRect(x - bw / 2, y + 10 * scale, bw, 5);
        ctx.fillStyle = hpRatio > 0.35 ? '#2ec4b6' : '#e63946';
        ctx.fillRect(x - bw / 2, y + 10 * scale, bw * Math.max(0, Math.min(1, hpRatio)), 5);
    }
}

function drawShip25D(ctx, x, y, angle, jrConfig, animTime) {
    ctx.save();
    ctx.translate(x, y);

    // Water wake ripples
    const wave = Math.sin(animTime * 0.01) * 3;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 8, 26 + wave, 11, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 2.5D Hull
    const hullGrad = ctx.createLinearGradient(-24, 0, 24, 14);
    hullGrad.addColorStop(0, '#8d5524');
    hullGrad.addColorStop(1, '#3d2516');
    ctx.fillStyle = hullGrad;
    ctx.strokeStyle = '#1a0f08';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-24, 0);
    ctx.lineTo(24, 0);
    ctx.lineTo(17, 13);
    ctx.lineTo(-17, 13);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Figurehead (Merry sheep/lion prow)
    ctx.fillStyle = '#f8f9fa';
    ctx.beginPath(); ctx.arc(24, -2, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Mast & Billowing Sail
    ctx.fillStyle = '#3d2516';
    ctx.fillRect(-2, -32, 4, 32);

    ctx.fillStyle = '#fffdf7';
    ctx.beginPath();
    ctx.moveTo(-1, -28);
    ctx.quadraticCurveTo(18 + wave, -18, -1, -7);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Mini Jolly Roger Flag on Mast Top
    ctx.fillStyle = jrConfig ? jrConfig.bg : '#111';
    ctx.fillRect(-16, -38, 15, 11);
    ctx.strokeStyle = jrConfig ? jrConfig.accent : '#f1a208';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-16, -38, 15, 11);
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-8.5, -32.5, 2.5, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
}

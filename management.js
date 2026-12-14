function getTotalStats(member) {
    let atk = member.stats.atk;
    let def = member.stats.def;
    ['weapon', 'armor', 'accessory'].forEach(slot => {
        if (member.equip[slot]) {
            atk += member.equip[slot].atk || 0;
            def += member.equip[slot].def || 0;
        }
    });
    return { atk, def };
}

function updateUI() {
    document.getElementById('ui-berry').innerText = player.berry.toLocaleString();
    document.getElementById('ui-bounty').innerText = player.bounty.toLocaleString();
    document.getElementById('ui-ship-hp').innerText = `${player.ship.hp}/${player.ship.maxHp}`;
    const cap = player.crew[0];
    document.getElementById('player-tagline').innerText = `${player.crewName} • Cap. ${cap.name} (Lv.${cap.level})`;
    drawJollyRoger(document.getElementById('hud-jolly-canvas'), player.jollyRoger);
}

function toggleMenu() {
    const overlay = document.getElementById('menu-overlay');
    overlay.style.display = overlay.style.display === 'none' ? 'flex' : 'none';
    if (overlay.style.display === 'flex') switchTab('tab-crew');
}

function switchTab(tabId) {
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');
    const btn = document.getElementById('btn-' + tabId);
    if (btn) btn.classList.add('active');

    if (tabId === 'tab-crew') renderCrewTab();
    if (tabId === 'tab-ship') renderShipTab();
    if (tabId === 'tab-inventory') renderInventoryTab();
    if (tabId === 'tab-jolly') {
        document.getElementById('ig-jr-bg').value = player.jollyRoger.bg;
        document.getElementById('ig-jr-back').value = player.jollyRoger.back;
        document.getElementById('ig-jr-hat').value = player.jollyRoger.hat;
        document.getElementById('ig-jr-scar').value = player.jollyRoger.scar;
        document.getElementById('ig-jr-accent').value = player.jollyRoger.accent;
        drawJollyRoger(document.getElementById('ingame-jolly-canvas'), player.jollyRoger);
    }
    if (tabId === 'tab-log') renderLogTab();
}

function renderCrewTab() {
    const list = document.getElementById('crew-member-list');
    list.innerHTML = '';
    player.crew.forEach((m, idx) => {
        const div = document.createElement('div');
        div.className = `member-item ${idx === selectedCrewIdx ? 'selected' : ''}`;
        div.innerHTML = `<strong>${m.name}</strong><br><small>Lv.${m.level} &bull; ${m.role}</small>`;
        div.onclick = () => { selectedCrewIdx = idx; renderCrewTab(); };
        list.appendChild(div);
    });

    const m = player.crew[selectedCrewIdx];
    const totals = getTotalStats(m);
    const details = document.getElementById('crew-details-panel');
    
    let fruitInfo = m.fruit ? `<p><strong>Frutto del Diavolo:</strong> ${m.fruit}</p>` : '';
    if (m.fruit && m.fruit.includes('Misterioso')) {
        const stage = m.level >= 8 ? 'Stadio 3 (Risveglio Parziale: Vettori Gravitazionali)' :
                      m.level >= 4 ? 'Stadio 2 (Manipolazione Cinetica)' : 'Stadio 1 (Potere Latente)';
        fruitInfo += `<p style="color:#b22222;"><small>Evoluzione Frutto: ${stage}</small></p>`;
    }

    details.innerHTML = `
        <h3>${m.name} (${m.role})</h3>
        <p><small><i>${m.bio || ''}</i></small></p>
        <p style="margin-top:6px;"><strong>Livello:</strong> ${m.level} (EXP: ${m.exp}/${m.level * 100})</p>
        <p><strong>HP:</strong> ${m.hp}/${m.maxHp} | <strong>SP Risveglio:</strong> ${m.sp}/100</p>
        <p><strong>Attacco Totale:</strong> ${totals.atk} | <strong>Difesa Totale:</strong> ${totals.def}</p>
        ${fruitInfo}
        <h4 style="margin-top:10px;">Equipaggiamento Attuale:</h4>
        <div class="equip-slot-row">
            <span><b>Arma:</b> ${m.equip.weapon ? m.equip.weapon.name + ' (' + m.equip.weapon.desc + ')' : 'Nessuna'}</span>
            ${m.equip.weapon ? `<button onclick="unequipSlot('weapon')">Rimuovi</button>` : ''}
        </div>
        <div class="equip-slot-row">
            <span><b>Vestiario:</b> ${m.equip.armor ? m.equip.armor.name + ' (' + m.equip.armor.desc + ')' : 'Nessuno'}</span>
            ${m.equip.armor ? `<button onclick="unequipSlot('armor')">Rimuovi</button>` : ''}
        </div>
        <div class="equip-slot-row">
            <span><b>Accessorio:</b> ${m.equip.accessory ? m.equip.accessory.name + ' (' + m.equip.accessory.desc + ')' : 'Nessuno'}</span>
            ${m.equip.accessory ? `<button onclick="unequipSlot('accessory')">Rimuovi</button>` : ''}
        </div>
    `;
}

function unequipSlot(slot) {
    const m = player.crew[selectedCrewIdx];
    if (m.equip[slot]) {
        player.equipmentBag.push(m.equip[slot]);
        m.equip[slot] = null;
        renderCrewTab();
    }
}

function equipFromBag(bagIdx) {
    const item = player.equipmentBag[bagIdx];
    const m = player.crew[selectedCrewIdx];
    if (m.equip[item.slot]) player.equipmentBag.push(m.equip[item.slot]);
    m.equip[item.slot] = item;
    player.equipmentBag.splice(bagIdx, 1);
    alert(`${m.name} ha equipaggiato ${item.name}!`);
    switchTab('tab-crew');
}

function renderShipTab() {
    document.getElementById('ship-name').innerText = player.ship.name;
    document.getElementById('ship-crew-caption').innerText = `Bandiera: ${player.crewName}`;
    document.getElementById('ship-status').innerText = `Integrità Scafo: ${player.ship.hp}/${player.ship.maxHp}`;
    ['hull', 'sails', 'cannons', 'galley'].forEach(k => document.getElementById('lvl-' + k).innerText = player.ship.upgrades[k]);
    document.getElementById('cost-hull').innerText = player.ship.upgrades.hull * 300;
    document.getElementById('cost-sails').innerText = player.ship.upgrades.sails * 300;
    document.getElementById('cost-cannons').innerText = player.ship.upgrades.cannons * 350;
    document.getElementById('cost-galley').innerText = player.ship.upgrades.galley * 250;
    document.getElementById('ship-roles-list').innerHTML = player.crew.map(m => `<p>&bull; <b>${m.role}:</b> ${m.name} (Bonus attivo a bordo)</p>`).join('');
}

function upgradeShip(type) {
    const costs = { hull: player.ship.upgrades.hull * 300, sails: player.ship.upgrades.sails * 300, cannons: player.ship.upgrades.cannons * 350, galley: player.ship.upgrades.galley * 250 };
    const cost = costs[type];
    if (player.berry >= cost) {
        player.berry -= cost;
        player.ship.upgrades[type]++;
        if (type === 'hull') { player.ship.maxHp += 35; player.ship.hp = player.ship.maxHp; }
        updateUI(); renderShipTab();
        alert('Potenziamento navale completato!');
    } else alert('Berry insufficienti!');
}

function repairShip() {
    if (player.ship.hp >= player.ship.maxHp) { alert('Lo scafo è già al massimo!'); return; }
    if (player.berry >= 100) {
        player.berry -= 100; player.ship.hp = player.ship.maxHp;
        updateUI(); renderShipTab();
        alert('Scafo riparato al 100%!');
    } else alert('Servono 100 Berry per le riparazioni.');
}

function cookBanquet() {
    if (player.berry >= 80) {
        player.berry -= 80;
        const bonus = 30 + (player.ship.upgrades.galley * 15);
        player.crew.forEach(m => { m.hp = Math.min(m.maxHp, m.hp + bonus); m.sp = Math.min(100, m.sp + 25); });
        updateUI();
        alert(`Banchetto servito! Tutta la ciurma recupera ${bonus} HP e +25 SP!`);
    } else alert('Servono 80 Berry per le provviste.');
}

function renderInventoryTab() {
    const gridItems = document.getElementById('inv-items-grid');
    gridItems.innerHTML = '';
    if (player.inventory.length === 0) gridItems.innerHTML = '<p>Nessun consumabile nello zaino.</p>';
    player.inventory.forEach((item, idx) => {
        const d = document.createElement('div');
        d.className = 'item-card';
        d.innerHTML = `<b>${item.name}</b> (x${item.qty})<br><small>${item.desc}</small><button onclick="useInventoryItem(${idx})">Usa su ${player.crew[selectedCrewIdx].name}</button>`;
        gridItems.appendChild(d);
    });

    const gridEquip = document.getElementById('inv-equip-grid');
    gridEquip.innerHTML = '';
    if (player.equipmentBag.length === 0) gridEquip.innerHTML = '<p>Nessun equipaggiamento libero.</p>';
    player.equipmentBag.forEach((eq, idx) => {
        const d = document.createElement('div');
        d.className = 'item-card';
        d.innerHTML = `<b>${eq.name}</b> [${eq.slot.toUpperCase()}]<br><small>${eq.desc}</small><button onclick="equipFromBag(${idx})">Equipaggia su ${player.crew[selectedCrewIdx].name}</button>`;
        gridEquip.appendChild(d);
    });
}

function useInventoryItem(idx) {
    const item = player.inventory[idx];
    const target = player.crew[selectedCrewIdx];
    if (item.type === 'sp') target.sp = Math.min(100, target.sp + item.value);
    else target.hp = Math.min(target.maxHp, target.hp + item.value);
    item.qty--;
    if (item.qty <= 0) player.inventory.splice(idx, 1);
    alert(`Usato ${item.name} su ${target.name}!`);
    renderInventoryTab();
}

function renderLogTab() {
    document.getElementById('quest-log-list').innerHTML = player.quests.map(q => `
        <div style="margin-bottom: 10px; border-bottom: 1px dashed #333; padding-bottom: 6px;">
            <strong>${q.title}</strong> - [${q.status === 'completed' ? 'COMPLETATA' : 'IN CORSO'}]<br><small>${q.desc}</small>
        </div>
    `).join('');
}

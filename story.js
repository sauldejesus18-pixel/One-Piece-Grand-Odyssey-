function initiateStory() {
    if (player.mode === 'canon') {
        player.crewName = "Ciurma di Cappello di Paglia";
        player.jollyRoger = { bg: '#111111', back: 'bones', hat: 'strawhat', scar: 'none', accent: '#f1a208' };
        player.crew = [{
            name: 'Monkey D. Luffy', role: 'Capitano',
            bio: 'Ragazzo dal cappello di paglia che ha mangiato il frutto Gom Gom e punta a diventare il Re dei Pirati.',
            level: 1, exp: 0, hp: 110, maxHp: 110, sp: 0,
            stats: { atk: 19, def: 9, spd: 12 },
            fruit: GAME_DATA.fruits.gomgom.name,
            equip: { weapon: null, armor: null, accessory: null }
        }];
        player.quests = [{ id: 'c1', title: 'Verso la Rotta Maggiore', desc: 'Esplora le isole del Mare Orientale, raduna i tuoi compagni e sconfiggi Arlong.', status: 'active' }];
    } else {
        const capName = document.getElementById('char-name').value.trim() || 'Capitano';
        player.crewName = document.getElementById('crew-name').value.trim() || "Pirati della Nuova Era";
        player.jollyRoger = {
            bg: document.getElementById('jr-bg').value,
            back: document.getElementById('jr-back').value,
            hat: document.getElementById('jr-hat').value,
            scar: document.getElementById('jr-scar').value,
            accent: document.getElementById('jr-accent').value
        };
        const style = document.getElementById('char-style').value;
        const fruitChoice = document.getElementById('char-fruit').value;
        let fruitName = 'Nessuno (Haki Puro)';
        if (fruitChoice === 'random') {
            const pool = [GAME_DATA.fruits.focofoco, GAME_DATA.fruits.tagliataglia, GAME_DATA.fruits.fulmine];
            fruitName = pool[Math.floor(Math.random() * pool.length)].name;
        } else if (fruitChoice === 'mysterious') {
            fruitName = GAME_DATA.fruits.mysterious.name;
        }
        player.crew = [{
            name: capName, role: 'Capitano',
            bio: `Fondatore dei ${player.crewName}, partito per scrivere la propria leggenda nei mari.`,
            level: 1, exp: 0,
            hp: style === 'Lottatore' ? 125 : 105, maxHp: style === 'Lottatore' ? 125 : 105,
            sp: fruitChoice === 'none' ? 25 : 0,
            stats: { atk: style === 'Spadaccino' ? 22 : 17, def: style === 'Lottatore' ? 12 : 8, spd: style === 'Tiratore' ? 15 : 10 },
            fruit: fruitName,
            equip: { weapon: null, armor: null, accessory: null }
        }];
        player.quests = [{ id: 'p1', title: 'Il Vessillo di una Nuova Ciurma', desc: 'Visita le taverne delle isole per arruolare compagni e far crescere il tuo potere.', status: 'active' }];
    }
}

function exploreIsland() {
    if (!selectedIsland) return;
    const isBoss = selectedIsland.type === 'boss';
    startCombat([{
        name: isBoss ? 'Arlong la Sega' : `Capitano Pirata di ${selectedIsland.name}`,
        level: selectedIsland.level,
        hp: 55 + selectedIsland.level * 18, maxHp: 55 + selectedIsland.level * 18,
        atk: 11 + selectedIsland.level * 3, isBoss: isBoss
    }]);
}

function visitTavern() {
    const modal = document.getElementById('tavern-modal');
    const content = document.getElementById('tavern-content');
    modal.style.display = 'flex';
    const pool = player.mode === 'canon' ? GAME_DATA.canonRecruits : GAME_DATA.parallelRecruits;
    const nextRecruit = pool.find(r => !player.crew.some(m => m.id === r.id));
    if (nextRecruit) {
        content.innerHTML = `<div style="background:#fff; border:2px solid #3a2618; padding:12px; margin-top:10px;">
            <h3>${nextRecruit.name} (${nextRecruit.role})</h3>
            <p style="margin:8px 0;"><i>"${nextRecruit.bio}"</i></p>
            <p>HP: ${nextRecruit.maxHp} | ATK: ${nextRecruit.atk} | DEF: ${nextRecruit.def}</p>
            <button onclick="recruitMember('${nextRecruit.id}')">Arruola nella Ciurma!</button>
        </div>`;
    } else {
        content.innerHTML = `<p style="margin-top:12px;">Hai già arruolato tutti i compagni disponibili nel Mare Orientale!</p>`;
    }
}

function recruitMember(id) {
    const pool = player.mode === 'canon' ? GAME_DATA.canonRecruits : GAME_DATA.parallelRecruits;
    const rec = pool.find(r => r.id === id);
    if (!rec) return;
    player.crew.push({ id: rec.id, name: rec.name, role: rec.role, bio: rec.bio, level: 1, exp: 0, hp: rec.maxHp, maxHp: rec.maxHp, sp: 0, stats: { atk: rec.atk, def: rec.def, spd: 10 }, fruit: null, equip: { weapon: null, armor: null, accessory: null } });
    alert(`${rec.name} si è unito ai ${player.crewName}!`);
    closeTavern();
}

function closeTavern() { document.getElementById('tavern-modal').style.display = 'none'; }

function visitShop() {
    const modal = document.getElementById('shop-modal');
    const list = document.getElementById('shop-items-list');
    modal.style.display = 'flex';
    list.innerHTML = '';
    GAME_DATA.items.forEach(it => {
        list.innerHTML += `<div class="item-card"><b>${it.name}</b><br><small>${it.desc}</small><br><b>Prezzo: ${it.price} ฿</b><button onclick="buyItem('${it.id}')">Compra</button></div>`;
    });
    GAME_DATA.equipment.forEach(eq => {
        list.innerHTML += `<div class="item-card"><b>${eq.name}</b> [${eq.slot.toUpperCase()}]<br><small>${eq.desc}</small><br><b>Prezzo: ${eq.price} ฿</b><button onclick="buyEquip('${eq.id}')">Compra</button></div>`;
    });
}

function buyItem(id) {
    const it = GAME_DATA.items.find(x => x.id === id);
    if (player.berry >= it.price) {
        player.berry -= it.price;
        const existing = player.inventory.find(x => x.id === id);
        if (existing) existing.qty++;
        else player.inventory.push({ ...it, qty: 1 });
        updateUI(); alert(`Acquistato: ${it.name}!`);
    } else alert('Berry insufficienti!');
}

function buyEquip(id) {
    const eq = GAME_DATA.equipment.find(x => x.id === id);
    if (player.berry >= eq.price) {
        player.berry -= eq.price;
        player.equipmentBag.push({ ...eq });
        updateUI(); alert(`Acquistato: ${eq.name}! Lo trovi nel menu Ciurma & Equip.`);
    } else alert('Berry insufficienti!');
}

function closeShop() { document.getElementById('shop-modal').style.display = 'none'; }

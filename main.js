let player = {
    mode: 'canon',
    crewName: 'Ciurma di Cappello di Paglia',
    jollyRoger: defaultJollyConfig(),
    crew: [],
    ship: { name: 'Going Merry', hp: 100, maxHp: 100, upgrades: { hull: 1, sails: 1, cannons: 1, galley: 1 } },
    berry: 1000, bounty: 0,
    inventory: [{ id: 'meat', name: 'Carne alla Brace', type: 'heal', value: 60, qty: 3, desc: 'Ripristina 60 HP.' }],
    equipmentBag: [], quests: []
};

let selectedCrewIdx = 0;
let deferredPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); deferredPrompt = e;
    const btn = document.getElementById('btn-install');
    if (btn) btn.style.display = 'block';
});

function triggerInstall() {
    if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then(() => { deferredPrompt = null; document.getElementById('btn-install').style.display = 'none'; });
    }
}

window.onload = () => {
    buildJollyEditorUI('jr-controls-creation', 'jr', 'updateJollyPreview');
    buildJollyEditorUI('jr-controls-ingame', 'ig', 'applyIngameJolly');
    if (localStorage.getItem('grand_odyssey_save_v1')) document.getElementById('btn-continue').style.display = 'block';
    updateJollyPreview();
};

function startGamePrompt() { showScreen('creation-screen'); }

function selectMode(mode) {
    player.mode = mode;
    document.getElementById('mode-canon').classList.remove('selected');
    document.getElementById('mode-parallel').classList.remove('selected');
    document.getElementById(`mode-${mode}`).classList.add('selected');
    document.getElementById('custom-character-panel').style.display = mode === 'parallel' ? 'block' : 'none';
    if (mode === 'parallel') updateJollyPreview();
}

function updateStyleDesc() {
    const s = document.getElementById('char-style').value;
    const d = document.getElementById('style-desc');
    if (s === 'Spadaccino') d.innerText = 'Maestro delle lame: alto attacco e fendenti rapidi.';
    if (s === 'Lottatore') d.innerText = 'Combattente corpo a corpo: HP e Difesa superiori.';
    if (s === 'Tiratore') d.innerText = 'Tiratore scelto: alta agilità e rapidità di azione.';
}

function confirmCharacter() { initiateStory(); showScreen('world-screen'); initWorld(); updateUI(); }
function showScreen(screenId) { document.querySelectorAll('.screen').forEach(s => s.classList.remove('active')); document.getElementById(screenId).classList.add('active'); }
function toggleModal(modalId) { const modal = document.getElementById(modalId); modal.style.display = modal.style.display === 'none' ? 'flex' : 'none'; }
function saveGame() { localStorage.setItem('grand_odyssey_save_v1', JSON.stringify(player)); alert('Partita salvata offline con successo!'); }
function loadGame() {
    const saved = localStorage.getItem('grand_odyssey_save_v1');
    if (saved) {
        player = JSON.parse(saved);
        player.jollyRoger = { ...defaultJollyConfig(), ...(player.jollyRoger || {}) };
        showScreen('world-screen'); initWorld(); updateUI();
    }
}

const GAME_DATA = {
    islands: [
        { id: 'foosha', name: 'Villaggio di Foosha', x: 130, y: 360, desc: 'Porto tranquillo del Mare Orientale dove iniziano i sogni dei pirati.', level: 1, type: 'town' },
        { id: 'shells', name: 'Shells Town', x: 290, y: 220, desc: 'Base navale della Marina controllata dal Capitano Morgan.', level: 2, type: 'town' },
        { id: 'orange', name: 'Orange Town', x: 460, y: 180, desc: 'Città portuale assediata dalla ciurma di Buggy il Clown.', level: 4, type: 'town' },
        { id: 'syrup', name: 'Villaggio di Syrup', x: 560, y: 370, desc: 'Villaggio collinare minacciato dai pirati Kuroneko.', level: 6, type: 'town' },
        { id: 'baratie', name: 'Ristorante Baratie', x: 730, y: 250, desc: 'Il celebre ristorante sul mare, teatro di duelli leggendari.', level: 9, type: 'town' },
        { id: 'arlong', name: 'Arlong Park', x: 890, y: 340, desc: 'Roccaforte degli Uomini-Pesce nel Mare Orientale.', level: 12, type: 'boss' }
    ],
    items: [
        { id: 'meat', name: 'Carne alla Brace', type: 'heal', value: 60, price: 30, desc: 'Ripristina 60 HP a un membro.' },
        { id: 'rum', name: 'Rum dei Pirati', type: 'sp', value: 40, price: 45, desc: 'Ricarica 40 SP per il Risveglio.' },
        { id: 'elixir', name: 'Elisir dello Speziale', type: 'heal', value: 160, price: 90, desc: 'Ripristina 160 HP.' }
    ],
    equipment: [
        { id: 'katana_0', name: 'Sciabola da Corsaro', slot: 'weapon', atk: 8, def: 0, price: 120, desc: '+8 ATK' },
        { id: 'katana_1', name: 'Wado Ichimonji (Meito)', slot: 'weapon', atk: 24, def: 2, price: 650, desc: '+24 ATK, +2 DEF' },
        { id: 'gloves_1', name: 'Tirapugni d\'Acciaio', slot: 'weapon', atk: 15, def: 2, price: 260, desc: '+15 ATK, +2 DEF' },
        { id: 'rifle_1', name: 'Moschetto Rinforzato', slot: 'weapon', atk: 19, def: 0, price: 340, desc: '+19 ATK' },
        { id: 'coat_0', name: 'Cappotto da Marinaio', slot: 'armor', atk: 0, def: 7, price: 110, desc: '+7 DEF' },
        { id: 'coat_1', name: 'Soprabito da Capitano', slot: 'armor', atk: 3, def: 18, price: 450, desc: '+18 DEF, +3 ATK' },
        { id: 'ring_1', name: 'Amuleto del Log Pose', slot: 'accessory', atk: 5, def: 5, price: 320, desc: '+5 ATK, +5 DEF' }
    ],
    fruits: {
        gomgom: { name: 'Gom Gom (Paramisha)', desc: 'Corpo di gomma elastica immune ai proiettili.' },
        focofoco: { name: 'Foco Foco (Rogia)', desc: 'Controllo totale delle fiamme.' },
        tagliataglia: { name: 'Taglia Taglia (Paramisha)', desc: 'Trasforma ogni parte del corpo in lame affilate.' },
        fulmine: { name: 'Rombo Rombo (Rogia)', desc: 'Potere dell\'elettricità ad altissimo voltaggio.' },
        mysterious: { name: 'Frutto Misterioso (Inedito)', desc: 'Potere sconosciuto a spirali dorate: evolve salendo di livello!' }
    },
    parallelRecruits: [
        { id: 'kaelen', name: 'Kaelen', role: 'Navigatore', bio: 'Ex cartografo della Marina esiliato per aver scoperto una rotta cancellata dagli archivi.', hp: 95, maxHp: 95, atk: 16, def: 7 },
        { id: 'vespera', name: 'Vespera', role: 'Carpentiere', bio: 'Fabbro di lame spezzate in cerca del metallo leggendario per costruire una nave indistruttibile.', hp: 125, maxHp: 125, atk: 20, def: 12 },
        { id: 'dorian', name: 'Dorian', role: 'Cuoco / Medico', bio: 'Unico superstite di una ciurma medica, viaggia per creare un antidoto universale.', hp: 105, maxHp: 105, atk: 15, def: 9 }
    ],
    canonRecruits: [
        { id: 'zoro', name: 'Roronoa Zoro', role: 'Spadaccino', bio: 'Cacciatore di taglie che sogna di diventare il più grande spadaccino del mondo.', hp: 120, maxHp: 120, atk: 22, def: 10 },
        { id: 'nami', name: 'Nami', role: 'Navigatrice', bio: 'Abile cartografa e ladra che vuole disegnare la mappa completa del mondo.', hp: 90, maxHp: 90, atk: 15, def: 7 },
        { id: 'usopp', name: 'Usopp', role: 'Cecchino', bio: 'Tiratore infallibile del Villaggio di Syrup che aspira a diventare un coraggioso guerriero del mare.', hp: 95, maxHp: 95, atk: 17, def: 7 },
        { id: 'sanji', name: 'Sanji', role: 'Cuoco', bio: 'Cuoco combattente del Baratie alla ricerca del leggendario All Blue.', hp: 115, maxHp: 115, atk: 21, def: 9 }
    ]
};

const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

// Game State Storage
// rooms[roomCode] = { 
//    players: [{id, name, isHost, avatar}], 
//    gameState: 'LOBBY' | 'REVEAL' | 'GAME' | 'RESULT',
//    category: 'random',
//    word: '',
//    impostorId: null,
//    votes: {} 
// }
const rooms = {};

const WORDS_DB = {
    'clash-royale': ["Montapuercos", "P.E.K.K.A", "Mago Eléctrico", "Tronco", "Torre Infierno", "Arquero Mágico", "Globo Bombástico", "Minero", "Princesa", "Gigante Noble", "Ejército de Esqueletos", "Bandida", "Megacaballero", "Barril de Bárbaro", "Fantasma Real", "Cazador", "Zappies", "Puercos Reales", "Electrodragón", "Carnero de Batalla", "Muro Rompemuros", "Pescador", "Gólem de Elixir", "Curandera Guerrera", "Paquete Real", "Dragones Esqueléticos", "Espíritu Eléctrico", "Madre Bruja", "Excavadora de Duendes", "Reina Arquera", "Rey Esqueleto", "Campeón Dorado", "Monje", "Fénix", "Pequeño Príncipe", "Torre de Bombas", "Choza de Duendes", "Choza de Bárbaros", "Lápida", "Horno", "Recolector de Elixir", "Ballesta", "Mortero", "Torre Tesla", "Cañón", "Dragón Infernal", "Sabueso de Lava", "Mago de Hielo", "Cementerio", "Chispitas", "Leñador", "Príncipe Oscuro", "Guardias", "Veneno", "Espejo", "Rayo", "Cohete", "Furia", "Hielo", "Tornado", "Terremoto", "Flechas", "Bola de Fuego", "Descarga", "Murciélagos", "Esbirros", "Duendes con Lanza", "Duendes con Puñal", "Arqueras", "Bombardero", "Caballero", "Valquiria", "Mosquetera", "Mago", "Mini P.E.K.K.A", "Bebé Dragón", "Príncipe", "Bruja", "Gigante", "Globo", "Esqueleto Gigante", "Gólem"],
    'famosos': ["Ibai Llanos", "TheGrefg", "Auronplay", "MrBeast", "Elon Musk", "Lionel Messi", "Cristiano Ronaldo", "Cristiano Ronaldo", "Kylian Mbappé", "Mark Zuckerberg", "Jeff Bezos", "Bill Gates", "Shakira", "Rosalía", "Georgina Rodríguez", "Will Smith", "Brad Pitt", "Zendaya", "Tom Holland", "Kim Kardashian", "Kylie Jenner", "Luisito Comunica", "LeBron James", "Michael Jordan", "Roger Federer", "Rafael Nadal", "Pau Gasol", "Fernando Alonso", "Checo Pérez", "Lewis Hamilton", "Conor McGregor", "Dwayne Johnson", "Scarlett Johansson", "Robert Downey Jr", "Angelina Jolie", "Leonardo DiCaprio", "Meryl Streep", "Taylor Swift", "Selena Gomez", "Katy Perry", "Justin Bieber", "Ariana Grande", "Jennifer Lopez", "Beyoncé", "Rihanna", "Drake", "Maluma", "Bad Bunny", "Karol G", "Neymar Jr", "Erling Haaland", "Vinícius Júnior", "Lamine Yamal", "Piqué", "Sergio Ramos", "Casillas", "Andrés Iniesta", "Xavi Hernandez", "Pep Guardiola", "Ancelotti", "Zidane", "Maradona", "Pelé", "Chespirito", "Cantinflas", "Juan Gabriel", "Luis Miguel", "Shakira", "Sofía Vergara", "Penélope Cruz", "Banderas"],
    'deportes': ["Fútbol", "Baloncesto", "Tenis", "Béisbol", "Fútbol Americano", "Rugby", "Críquet", "Hockey sobre Hielo", "Voleibol", "Balonmano", "Waterpolo", "Natación", "Atletismo", "Maratón", "Salto de Altura", "Lanzamiento de Jabalina", "Ciclismo de Ruta", "MTB", "Triatlón", "Gimnasia Artística", "Gimnasia Rítmica", "Boxeo", "Lucha Libre", "Judo", "Karate", "Taekwondo", "Esgrima", "Halterofilia", "Remo", "Vela", "Surf", "Windsurf", "Esquí Alpino", "Snowboard", "Patinaje Artístico", "Curling", "Golf", "Equitación", "Polo", "Automovilismo", "Fórmula 1", "MotoGP", "Dardos", "Billar", "Bolos", "Tenis de Mesa", "Bádminton", "Squash", "Pádel", "Ajedrez", "Skateboarding", "Escalada", "Parkour", "Paracaidismo", "Rafting", "MMA", "Sumo", "Lacrosse", "Softbol", "Petanca", "Senderismo", "Alpinismo", "Kickboxing", "Muay Thai", "E-sports"],
    'tendencias': ["TikTok", "Inteligencia Artificial", "ChatGPT", "Metaverso", "NFT", "Bitcoin", "Criptomonedas", "Blockchain", "Streaming", "Podcast", "Twitch", "Discord", "BeReal", "Snapchat", "Threads", "Viral", "Meme", "Challenge", "Influencer", "Youtuber", "Streamer", "Ghosting", "Gaslighting", "Red Flag", "Green Flag", "Era", "Vibe", "Mood", "Aesthetic", "Old Money", "Quiet Luxury", "Barbiecore", "Fast Fashion", "Shein", "Temu", "Amazon Prime", "Sostenibilidad", "Vegano", "Gluten-Free", "Mindfulness", "Yoga", "Crossfit", "Padbol", "Pickleball", "AirPods", "Smartwatch", "Tesla", "Coche Eléctrico", "Teletrabajo", "Nómada Digital", "Coworking", "Airbnb", "Uber", "Glovo", "Skincare", "K-Beauty", "Retinol", "Vitamina C", "Ácido Hialurónico", "Glow Up", "Manifestar", "Ley de Atracción", "Cristales", "Tarot", "Astrología", "Mercurio Retrógrado", "Horóscopo", "Paz Mental", "Amor Propio", "Burnout", "Productividad", "Biohacking"],
    'comida': ["Pizza", "Sushi", "Hamburguesa", "Tacos", "Paella", "Helado", "Lasaña", "Croissant", "Ramen", "Ensalada", "Spaghetti", "Burrito", "Hot Dog", "Nuggets", "Papas Fritas", "Alitas de Pollo", "Costillas", "Filete", "Salmón", "Atún", "Ceviche", "Tiradito", "Empanada", "Arepa", "Pupusa", "Tamal", "Mole", "Chilaquiles", "Enchiladas", "Quesadilla", "Gazpacho", "Tortilla de Patatas", "Risotto", "Carpaccio", "Ossobuco", "Tiramisú", "Gelato", "Cannoli", "Macarons", "Quiche", "Ratatouille", "Fondue", "Raclette", "Schnitzel", "Bratwurst", "Baklava", "Hummus", "Falafel", "Shawarma", "Kebab", "Couscous", "Tajine", "Pad Thai", "Tom Yum", "Bibimbap", "Kimchi", "Bulgogi", "Dim Sum", "Dumplings", "Peking Duck", "Spring Rolls", "Fried Rice", "Chow Mein", "Pho", "Banh Mi", "Fish and Chips", "Pancakes", "Waffles", "French Toast", "Donut", "Muffin", "Brownie", "Cheesecake", "Apple Pie", "Pumpkin Pie", "Churros", "Flan", "Gelatina", "Yogur", "Queso", "Leche", "Huevo"],
    'random': ["Lámpara", "Mochila", "Calculadora", "Cepillo de Dientes", "Paraguas", "Espejo", "Mando a Distancia", "Botella de Agua", "Silla", "Auriculares", "Llaves", "Reloj", "Bolígrafo", "Cuaderno", "Gafas", "Cartera", "Moneda", "Billete", "Teléfono", "Ordenador", "Ratón", "Teclado", "Monitor", "Cargador", "Cable", "Enchufe", "Interruptor", "Puerta", "Ventana", "Cortina", "Alfombra", "Almohada", "Manta", "Sábana", "Colchón", "Cama", "Armario", "Cajón", "Estantería", "Mesa", "Escritorio", "Sofá", "Sillón", "Cuadro", "Jarrón", "Planta", "Maceta", "Libro", "Revista", "Periódico", "CD", "DVD", "Vinilo", "Altavoz", "Micrófono", "Cámara", "Trípode", "Linterna", "Pila", "Batería", "Destornillador", "Martillo", "Clavo", "Tornillo", "Tuerca", "Llave Inglesa", "Alicates", "Tijeras", "Cutter", "Regla", "Cinta Métrica", "Pegamento", "Cinta Adhesiva", "Grapadora", "Clip", "Chincheta", "Imán", "Pizarra", "Tiza", "Rotulador", "Borrador", "Sacapuntas", "Compás", "Pincel", "Lienzo", "Paleta", "Acuarela", "Gubia"],
    'videojuegos': ["Minecraft", "Fortnite", "Super Mario", "Zelda", "Grand Theft Auto V", "League of Legends", "Roblox", "FIFA", "Call of Duty", "Among Us", "Halo", "God of War", "The Last of Us", "Elden Ring", "Cyberpunk 2077", "Resident Evil", "Silent Hill", "Final Fantasy", "Kingdom Hearts", "Sonic", "Pac-Man", "Tetris", "Donkey Kong", "Mega Man", "Street Fighter", "Mortal Kombat", "Tekken", "Super Smash Bros", "Overwatch", "Valorant", "Counter-Strike", "Dota 2", "World of Warcraft", "Diablo", "The Witcher", "Skyrim", "Fallout", "Mass Effect", "Dragon Age", "Bioshock", "Borderlands", "Destiny", "Apex Legends", "Rocket League", "Stardew Valley", "Animal Crossing", "Hollow Knight", "Cuphead", "Undertale", "Celeste", "Hades", "Doom", "Half-Life", "Portal", "The Sims", "SimCity", "Assassin's Creed", "Far Cry", "Watch Dogs", "Splinter Cell", "Rayman", "Crash Bandicoot", "Spyro", "Ratchet & Clank", "Uncharted", "Horizon Zero Dawn", "Ghost of Tsushima", "Bloodborne", "Sekiro", "Dark Souls", "Persona 5", "Metal Gear Solid", "Gran Turismo", "Need for Speed", "Star Wars Jedi"],
    'peliculas': ["Avatar", "Titanic", "Avengers", "Star Wars", "Harry Potter", "El Padrino", "Matrix", "Jurassic Park", "El Rey León", "Inception", "Interstellar", "Gladiador", "Braveheart", "Shrek", "Toy Story", "Spider-Man", "Batman", "Joker", "Psicosis", "El Resplandor", "Alien", "Terminator", "Volver al Futuro", "Indiana Jones", "Rocky", "Rambo", "Top Gun", "Tiburón", "E.T.", "Grease", "Ghost", "Pretty Woman", "Forest Gump", "Parásitos", "La La Land", "Coco", "Up", "Buscando a Nemo", "Toy Story", "Los Increíbles", "Monsters Inc", "Ratatouille", "WALL-E", "El Club de la Pelea", "Seven", "Scarface", "Django", "Duna", "John Wick", "Rápido y Furioso", "Saw", "El Conjuro", "Barbie", "Oppenheimer", "Todo en todas partes al mismo tiempo", "Titanic", "Cadena Perpetua", "La lista de Schindler", "Pulp Fiction", "El caballero oscuro", "El señor de los anillos", "Uno de los nuestros", "La naranja mecánica", "El club de los poetas muertos"],
    'cantantes': ["Michael Jackson", "Freddie Mercury", "Madonna", "Elvis Presley", "Beyoncé", "Lady Gaga", "Taylor Swift", "Adele", "Rihanna", "Shakira", "Luis Miguel", "Juan Gabriel", "Selena Quintanilla", "Bad Bunny", "Rosalía", "Bizarrap", "Quevedo", "Karol G", "J Balvin", "Maluma", "Daddy Yankee", "Ricky Martin", "Enrique Iglesias", "Alejandro Sanz", "David Bisbal", "Billie Eilish", "Dua Lipa", "Harry Styles", "Justin Bieber", "Ariana Grande", "The Weeknd", "Bruno Mars", "Ed Sheeran", "Drake", "Kanye West", "Eminem", "Snoop Dogg", "Bob Marley", "Kurt Cobain", "Axl Rose", "David Bowie", "Prince", "Whitney Houston", "Aretha Franklin", "Celine Dion", "Britney Spears", "Christina Aguilera", "Katy Perry", "Miley Cyrus", "Demi Lovato", "Selena Gomez", "Shawn Mendes", "Camila Cabello", "Lana Del Rey", "Lorde", "Halsey", "Sia", "Sam Smith", "Post Malone", "Travis Scott", "Kendrick Lamar", "Cardi B", "Nicki Minaj", "Doja Cat", "Olivia Rodrigo", "Rauw Alejandro", "Ozuna", "Anuel AA", "Camila", "Morat", "Sebastian Yatra", "Camilo"],
    'caricaturas': ["Bob Esponja", "Los Padrinos Mágicos", "Danny Phantom", "Avatar: La Leyenda de Aang", "Phineas y Ferb", "Ben 10", "Kim Possible", "Las Chicas Superpoderosas", "El Laboratorio de Dexter", "Johnny Bravo", "Coraje el Perro Cobarde", "Ed, Edd y Eddy", "KND: Los Chicos del Barrio", "Billy y Mandy", "Samurai Jack", "Recreo", "Oye Arnold!", "CatDog", "Los Rugrats", "Invasor Zim", "Rocket Power", "Ginger", "Los Castores Cascarrabias", "La Vida Moderna de Rocko", "Aaahh Monstruos de Verdad", "Ren y Stimpy", "Doug", "Pepper Ann", "La Banda del Patio", "Jake Long El Dragón Occidental", "Lilo y Stitch", "Las Nuevas Locuras del Emperador", "Dave el Bárbaro", "Brandy y el Sr Bigotes", "Yin Yang Yo", "Pucca", "My Little Pony", "Winx Club", "Totally Spies", "Código Lyoko", "Galactik Football", "Beyblade", "Bakugan", "Zatch Bell", "Dinosaur King", "Sonic X", "Transformers", "He-Man", "Thundercats", "Silverhawks", "TaleSpin", "DuckTales", "Darkwing Duck", "Goof Troop", "Quack Pack", "Bonkers", "Timón y Pumba", "Hércules", "Tarzán", "La Sirenita", "Aladdin", "Marsupilami", "Garfield", "Snoopy", "Tom y Jerry", "Looney Tunes", "Scooby-Doo", "Los Picapiedra", "Los Supersónicos"],
    'anime': ["Naruto", "Dragon Ball Z", "One Piece", "Death Note", "Fullmetal Alchemist", "Attack on Titan", "My Hero Academia", "One Punch Man", "Hunter x Hunter", "Tokyo Ghoul", "Demon Slayer", "Jujutsu Kaisen", "Bleach", "Sword Art Online", "Sailor Moon", "Evangelion", "Cowboy Bebop", "Code Geass", "Steins Gate", "Haikyuu", "Kuroko no Basket", "Fairy Tail", "Black Clover", "JoJo's Bizarre Adventure", "Blue Lock", "Chainsaw Man", "Spy x Family", "Dr Stone", "Mob Psycho 100", "Baki", "Hellsing", "Akira", "Berserk", "Vinland Saga", "Monster", "Digimon", "Yu-Gi-Oh", "Inuyasha", "Ranma 1/2", "Saint Seiya", "Slam Dunk", "Captain Tsubasa", "Doraemon", "Shin-Chan", "Gundam", "Fate Stay Night", "Parasyte", "Deadman Wonderland", "Soul Eater", "Nanatsu no Taizai", "Re Zero", "No Game No Life", "Overlord", "Konosuba", "Shield Hero", "Mushoku Tensei", "Slayers", "Trigun", "Samurai Champloo", "Nana", "Your Lie in April", "Clannad", "Elfen Lied", "Toradora", "Blue Exorcist", "D.Gray-man", "Durarara", "Black Lagoon", "Highschool of the Dead", "Vagabond", "Initial D"],
    'pokemon': ["Bulbasaur", "Ivysaur", "Venusaur", "Charmander", "Charmeleon", "Charizard", "Squirtle", "Wartortle", "Blastoise", "Caterpie", "Metapod", "Butterfree", "Weedle", "Kakuna", "Beedrill", "Pidgey", "Pidgeotto", "Pidgeot", "Rattata", "Raticate", "Spearow", "Fearow", "Ekans", "Arbok", "Pikachu", "Raichu", "Sandshrew", "Sandslash", "Nidoran F", "Nidorina", "Nidoqueen", "Nidoran M", "Nidorino", "Nidoking", "Clefairy", "Clefable", "Vulpix", "Ninetales", "Jigglypuff", "Wigglytuff", "Zubat", "Golbat", "Oddish", "Gloom", "Vileplume", "Paras", "Parasect", "Venonat", "Venomoth", "Diglett", "Dugtrio", "Meowth", "Persian", "Psyduck", "Golduck", "Mankey", "Primeape", "Growlithe", "Arcanine", "Poliwag", "Poliwhirl", "Poliwrath", "Abra", "Kadabra", "Alakazam", "Machop", "Machoke", "Machamp", "Bellsprout", "Weepinbell", "Victreebel", "Tentacool", "Tentacruel", "Geodude", "Graveler", "Golem", "Ponyta", "Rapidash", "Slowpoke", "Slowbro", "Magnemite", "Magneton", "Farfetch d", "Doduo", "Dodrio", "Seel", "Dewgong", "Grimer", "Muk", "Shellder", "Cloyster", "Gastly", "Haunter", "Gengar", "Onix", "Drowzee", "Hypno", "Krabby", "Kingler", "Voltorb", "Electrode", "Exeggcute", "Exeggutor", "Cubone", "Marowak", "Hitmonlee", "Hitmonchan", "Lickitung", "Koffing", "Weezing", "Rhyhorn", "Rhydon", "Chansey", "Tangela", "Kangaskhan", "Horsea", "Seadra", "Goldeen", "Seaking", "Staryu", "Starmie", "Mr. Mime", "Scyther", "Jynx", "Electabuzz", "Magmar", "Pinsir", "Tauros", "Magikarp", "Gyarados", "Lapras", "Ditto", "Eevee", "Vaporeon", "Jolteon", "Flareon", "Porygon", "Omanyte", "Omastar", "Kabuto", "Kabutops", "Aerodactyl", "Snorlax", "Articuno", "Zapdos", "Moltres", "Dratini", "Dragonair", "Dragonite", "Mewtwo", "Mew", "Chikorita", "Cyndaquil", "Totodile", "Meganium", "Typhlosion", "Feraligatr", "Pichu", "Togepi", "Mareep", "Marill", "Sudowoodo", "Umbreon", "Espeon", "Scizor", "Heracross", "Tyranitar", "Lugia", "Ho-Oh", "Celebi", "Treecko", "Torchic", "Mudkip", "Sceptile", "Blaziken", "Swampert", "Gardevoir", "Salamence", "Metagross", "Kyogre", "Groudon", "Rayquaza", "Deoxys"],
    'enfermedades': ["Gripe", "Diabetes", "Hipertensión", "Asma", "Neumonía", "Bronquitis", "Anemia", "Artritis", "Cáncer", "Alzhéimer", "Parkinson", "Epilepsia", "Migraña", "Depresión", "Ansiedad", "Gastritis", "Hepatitis", "Cirrosis", "Dengue", "Malaria", "Cólera", "Tuberculosis", "Sida", "Herpes", "Varicela", "Sarampión", "Paperas", "Tétanos", "Rabia", "Lepra", "Ébola", "Zika", "Chikungunya", "Salmonelosis", "Fiebre Tifoidea", "Escarlatina", "Difteria", "Tos Ferina", "Poliomielitis", "Meningitis", "Encefalitis", "Otitis", "Sinusitis", "Faringitis", "Amigdalitis", "Conjuntivitis", "Glaucoma", "Cataratas", "Miopía", "Astigmatismo", "Presbicia", "Daltonismo", "Estrabismo", "Acné", "Dermatitis", "Psoriasis", "Eczema", "Urticaria", "Alopecia", "Sarna", "Micosis", "Candidiasis", "Cistitis", "Prostatitis", "Endometriosis", "Mioma", "Osteoporosis", "Raquitismo", "Escoliosis", "Hernia Discal", "Gota", "Lupus", "Celíaquía", "Bulimia", "Anorexia", "Obesidad", "Insomnio", "Narcolepsia", "Vértigo", "Tinnitus", "Aneurisma", "Infarto", "Ictus", "Trombosis", "Embolia", "Leucemia", "Hemofilia", "Fibrosis Quística", "Esclerosis Múltiple"],
    'medicamentos': ["Paracetamol", "Ibuprofeno", "Aspirina", "Amoxicilina", "Omeprazol", "Loratadina", "Metformina", "Atorvastatina", "Enalapril", "Losartán", "Salbutamol", "Diazepam", "Fluoxetina", "Sertralina", "Clonazepam", "Tramadol", "Morfina", "Codeína", "Diclofenaco", "Naproxeno", "Ketorolaco", "Penicilina", "Azitromicina", "Ciprofloxacino", "Ceftriaxona", "Doxiciclina", "Insulina", "Levotiroxina", "Prednisona", "Dexametasona", "Hidrocortisona", "Ranitidina", "Pantoprazol", "Metoclopramida", "Loperamida", "Bisacodilo", "Furosemida", "Espironolactona", "Amlodipino", "Atenolol", "Propranolol", "Warfarina", "Heparina", "Clopidogrel", "Simvastatina", "Glibenclamida", "Sitagliptina", "Tamsulosina", "Sildenafil", "Vardenafil", "Finasteride", "Minoxidil", "Ketoconazol", "Clotrimazol", "Nistatina", "Terbinafina", "Aciclovir", "Oseltamivir", "Zidovudina", "Ciclosporina", "Metotrexato", "Azatioprina", "Ciclofosfamida", "Tamoxifeno", "Vincristina", "Cisplatino", "Adrenalina", "Atropina", "Dopamina", "Noradrenalina", "Lidocaína", "Bupivacaína", "Propofol", "Ketamina", "Midazolam", "Haloperidol", "Risperidona", "Quetiapina", "Litio", "Valproato", "Carbamazepina", "Gabapentina", "Pregabalina", "Levodopa", "Donepezilo", "Memantina", "Sumatriptán", "Ergotamina", "Oxitocina", "Misoprostol", "Estrógenos", "Progesterona", "Testosterona"],
    'organos': ["Corazón", "Pulmones", "Hígado", "Riñones", "Cerebro", "Estómago", "Páncreas", "Intestino Delgado", "Intestino Grueso", "Bazo", "Vejiga", "Esófago", "Faringe", "Laringe", "Tráquea", "Bronquios", "Vesícula Biliar", "Glándula Tiroides", "Glándulas Suprarrenales", "Hipófisis", "Hipotálamo", "Timo", "Médula Ósea", "Piel", "Ojos", "Oídos", "Lengua", "Nariz", "Útero", "Ovarios", "Trompas de Falopio", "Vagina", "Testículos", "Próstata", "Pene", "Conductos Deferentes", "Vesículas Seminales", "Glándula Pineal", "Paratiroides", "Diafragma", "Apéndice", "Ganglios Linfáticos", "Amígdalas", "Glándulas Salivales", "Glándulas Mamarias", "Cerebelo", "Bulbo Raquídeo", "Médula Espinal", "Glándulas Sudoríparas", "Glándulas Sebáceas", "Pleura", "Pericardio", "Peritoneo", "Omento", "Mesenterio"]
};

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('create_room', ({ playerName }) => {
        const roomCode = Math.random().toString(36).substring(2, 7).toUpperCase();
        rooms[roomCode] = {
            players: [{
                id: socket.id,
                name: playerName,
                isHost: true,
                avatar: Math.floor(Math.random() * 8) + 1
            }],
            gameState: 'LOBBY',
            category: 'random',
            word: '',
            impostorId: null,
            votes: {},
            gameOrder: []
        };
        socket.join(roomCode);
        socket.emit('room_created', { roomCode, isHost: true, players: rooms[roomCode].players });
    });

    socket.on('join_room', ({ playerName, roomCode }) => {
        const room = rooms[roomCode];
        if (room) {
            if (room.gameState !== 'LOBBY') {
                socket.emit('error', 'El juego ya ha comenzado');
                return;
            }
            if (room.players.length >= 15) {
                socket.emit('error', 'Sala llena');
                return;
            }

            const newPlayer = {
                id: socket.id,
                name: playerName,
                isHost: false,
                avatar: Math.floor(Math.random() * 8) + 1
            };

            room.players.push(newPlayer);
            socket.join(roomCode);

            // Notify current user they joined
            socket.emit('joined_room', { roomCode, isHost: false, players: room.players, category: room.category });
            // Notify others
            io.to(roomCode).emit('player_list_update', room.players);
        } else {
            socket.emit('error', 'Sala no encontrada');
        }
    });

    socket.on('update_category', ({ roomCode, category }) => {
        const room = rooms[roomCode];
        if (room && room.players.find(p => p.id === socket.id && p.isHost)) {
            room.category = category;
            io.to(roomCode).emit('category_updated', category);
        }
    });

    socket.on('start_game', ({ roomCode }) => {
        const room = rooms[roomCode];
        if (room && room.players.find(p => p.id === socket.id && p.isHost)) {

            // Logic to pick category and word
            let usedCategoryKey = room.category;
            if (usedCategoryKey === 'random_mode') {
                const keys = Object.keys(WORDS_DB);
                usedCategoryKey = keys[Math.floor(Math.random() * keys.length)];
            }

            const wordsList = WORDS_DB[usedCategoryKey];
            room.word = wordsList[Math.floor(Math.random() * wordsList.length)];

            // Pick Impostor
            const impostorIndex = Math.floor(Math.random() * room.players.length);
            room.impostorId = room.players[impostorIndex].id;
            room.realCategoryKey = usedCategoryKey; // Stored for the impostor hint

            room.gameState = 'REVEAL';
            room.gameOrder = [...room.players].sort(() => Math.random() - 0.5);

            // Send role to each player
            room.players.forEach(player => {
                const isImpostor = player.id === room.impostorId;
                io.to(player.id).emit('game_started', {
                    isImpostor,
                    word: isImpostor ? null : room.word,
                    categoryName: usedCategoryKey, // You might want to map this to a human readable name on client
                    impostorHint: isImpostor ? usedCategoryKey : null
                });
            });

            io.to(roomCode).emit('change_screen', 'screen-reveal');
        }
    });

    socket.on('proceed_to_order', ({ roomCode }) => {
        const room = rooms[roomCode];
        if (!room) return;
        // In online mode, we can skip the "pass device" loop. 
        // Once everyone has seen their role (we can assume they do instantly or add a "Ready" button), the host moves to Order.
        // For simplicity, let's just let the host click "Start Debate".
        if (room.players.find(p => p.id === socket.id && p.isHost)) {
            io.to(roomCode).emit('show_order', { gameOrder: room.gameOrder });
            room.gameState = 'ORDER';
        }
    });

    socket.on('proceed_to_voting', ({ roomCode }) => {
        const room = rooms[roomCode];
        if (room && room.players.find(p => p.id === socket.id && p.isHost)) {
            room.gameState = 'VOTING';
            room.votes = {}; // Reset votes
            io.to(roomCode).emit('show_voting', { players: room.players });
        }
    });

    socket.on('cast_vote', ({ roomCode, votedId }) => {
        const room = rooms[roomCode];
        if (!room) return;

        // Record vote
        room.votes[socket.id] = votedId;

        // Broadcast update so everyone sees who voted (optional, or just counts)
        // Let's just update counts
        const voteCounts = {};
        Object.values(room.votes).forEach(vId => {
            voteCounts[vId] = (voteCounts[vId] || 0) + 1;
        });

        io.to(roomCode).emit('vote_update', voteCounts);
    });

    socket.on('finalize_voting', ({ roomCode }) => {
        const room = rooms[roomCode];
        if (!room || !room.players.find(p => p.id === socket.id && p.isHost)) return;

        // Calculate results
        const voteCounts = {};
        Object.values(room.votes).forEach(vId => {
            voteCounts[vId] = (voteCounts[vId] || 0) + 1;
        });

        let maxVotes = 0;
        let votedId = null;
        let draw = false;

        for (const [pid, count] of Object.entries(voteCounts)) {
            if (count > maxVotes) {
                maxVotes = count;
                votedId = pid;
                draw = false;
            } else if (count === maxVotes) {
                draw = true;
            }
        }

        if (draw || !votedId) {
            // Handle draw or no votes? For now, let's just say if draw, impostor wins or we retry?
            // Simplest: Reveal result based on max, if draw just pick one (not ideal) or show "No consensus"
            // Based on original game: it forced a choice. Let's just assume host ensures voting is done.
            // We will trust the logic for now.
        }

        const votedPlayer = room.players.find(p => p.id === votedId);
        const impostor = room.players.find(p => p.id === room.impostorId);
        const success = votedId === room.impostorId;

        room.gameState = 'RESULT';
        io.to(roomCode).emit('game_over', {
            success,
            votedPlayerName: votedPlayer ? votedPlayer.name : "Nadie",
            impostorName: impostor.name,
            word: room.word
        });
    });

    socket.on('force_reveal', ({ roomCode }) => {
        const room = rooms[roomCode];
        if (!room || !room.players.find(p => p.id === socket.id && p.isHost)) return;

        const impostor = room.players.find(p => p.id === room.impostorId);
        room.gameState = 'RESULT';
        io.to(roomCode).emit('game_over', {
            success: null, // "Verdad Revelada"
            votedPlayerName: null,
            impostorName: impostor.name,
            word: room.word
        });
    });

    socket.on('restart_game', ({ roomCode, keepPlayers }) => {
        const room = rooms[roomCode];
        if (!room || !room.players.find(p => p.id === socket.id && p.isHost)) return;

        if (!keepPlayers) {
            // Kick everyone but host? Or just reset room.
            // Usually "Change Players" implies going back to lobby open for new people.
            room.players = [room.players.find(p => p.isHost)]; // Keep only host? Or keep all connected?
            // If we want to change players, simply let current ones stay but allow new ones.
            // Actually original logic was "players = []". 
            // In online, "Change players" probably just means go back to lobby.
        }

        room.gameState = 'LOBBY';
        room.votes = {};
        room.impostorId = null;
        room.word = '';

        io.to(roomCode).emit('reset_lobby', {
            players: room.players,
            isHost: false // Client will check their own ID
        });
    });

    socket.on('disconnect', () => {
        console.log('User disconnected', socket.id);
        // Remove player from their room
        for (const code in rooms) {
            const room = rooms[code];
            const index = room.players.findIndex(p => p.id === socket.id);
            if (index !== -1) {
                const wasHost = room.players[index].isHost;
                room.players.splice(index, 1);

                if (room.players.length === 0) {
                    delete rooms[code];
                } else {
                    if (wasHost) {
                        // Assign new host
                        room.players[0].isHost = true;
                        io.to(room.players[0].id).emit('you_are_host');
                    }
                    io.to(code).emit('player_list_update', room.players);
                }
                break;
            }
        }
    });

});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

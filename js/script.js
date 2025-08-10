document.addEventListener('DOMContentLoaded', () => {
    // --- ELEMENTOS DO DOM ---
    const playerLpElement = document.getElementById('player-lp');
    const opponentLpElement = document.getElementById('opponent-lp');
    const playerHandElement = document.getElementById('player-hand');
    const phaseElement = document.getElementById('game-phase');

    // --- ESTADO DO JOGO (GAME STATE) ---
    let gameState = {
        playerLP: 8000,
        opponentLP: 8000,
        currentPhase: 'DRAW',
        playerDeck: [],
        playerHand: [],
        playerField: {
            monsters: [null, null, null, null, null],
            spells: [null, null, null, null, null]
        },
        // Adicionar estados do oponente no futuro
    };

    // --- LÓGICA PRINCIPAL ---

    /**
     * Busca um deck inicial de 40 cartas da API YGOPRODECK.
     * Focado em cartas clássicas para a nostalgia.
     */
    async function fetchCards() {
        console.log("Buscando cartas da API...");
        try {
            const response = await fetch('https://db.ygoprodeck.com/api/v7/cardinfo.php?&startdate=2000-01-01&enddate=2004-01-01&dateregion=tcg_date&sort=new&num=40&offset=0');
            if (!response.ok) {
                throw new Error(`Network response was not ok: ${response.statusText}`);
            }
            const data = await response.json();
            // Mapeia os dados da API para um formato mais simples para o nosso jogo
            return data.data.map(card => ({
                id: card.id,
                name: card.name,
                type: card.type,
                atk: card.atk,
                def: card.def,
                level: card.level,
                desc: card.desc,
                imageUrl: card.card_images[0].image_url_small,
            }));
        } catch (error) {
            console.error('Erro ao buscar cartas:', error);
            playerHandElement.innerHTML = `<div class="loading-message">Erro ao carregar deck. Tente recarregar.</div>`;
            return [];
        }
    }

    /**
     * Embaralha um array usando o algoritmo Fisher-Yates.
     * @param {Array} deck - O deck de cartas a ser embaralhado.
     */
    function shuffleDeck(deck) {
        for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
        }
        console.log("Deck embaralhado.");
    }
    
    /**
     * Move uma carta do topo do deck para a mão do jogador.
     */
    function drawCard() {
        if (gameState.playerDeck.length > 0) {
            const card = gameState.playerDeck.pop();
            gameState.playerHand.push(card);
        } else {
            console.log("Deck vazio! O jogador perde.");
            // Lógica para fim de jogo por deck out
        }
    }
    
    /**
     * Limpa e renderiza as cartas atuais na mão do jogador na tela.
     */
    function updateHandView() {
        playerHandElement.innerHTML = ''; // Limpa a mão antes de renderizar
        gameState.playerHand.forEach(card => {
            const cardElement = document.createElement('div');
            cardElement.classList.add('card');
            cardElement.dataset.cardId = card.id; // Guarda o ID da carta no elemento

            cardElement.innerHTML = `
                <div class="card-name">${card.name}</div>
                <div class="card-image-container">
                    <img src="${card.imageUrl}" alt="${card.name}">
                </div>
                <div class="card-info">
                    ${card.type.includes('Monster') ? `<span>ATK/${card.atk}</span><span>DEF/${card.def}</span>` : '<span>MÁGICA/ARMADILHA</span>'}
                </div>
            `;
            
            cardElement.addEventListener('click', () => {
                console.log(`Clicou em: ${card.name} (ID: ${card.id})`);
                // Futuramente, aqui entraria a lógica para invocar ou ativar a carta
            });

            playerHandElement.appendChild(cardElement);
        });
    }

    /**
     * Função principal que inicializa o jogo.
     */
    async function initializeGame() {
        console.log("Iniciando o jogo...");
        gameState.playerDeck = await fetchCards();
        
        if (gameState.playerDeck.length === 0) return; // Para a execução se o deck não carregar

        shuffleDeck(gameState.playerDeck);
        
        // Comprar 5 cartas iniciais
        for (let i = 0; i < 5; i++) {
            drawCard();
        }
        
        updateHandView();
        
        console.log("Jogo pronto!");
    }

    // Inicia o jogo!
    initializeGame();
});
import { makeDeck, isFaceCard, isRed, isBlack, shuffle, nameCard } from "./cards";
import type { ValueCard } from "./cards";
import { makeCardHolder, makeDisplayStack } from "./drawTools";
import type { CardHolder, CardStack } from "./drawTools";
import { makeButton } from "./controls/buttonGroup";
import { makeTitledDiv } from "./controls/titledDiv";

type Values = ValueCard['value'];
type TrimmedValues = Exclude<Values, 'j'|'k'|'q'|'a'>;

type WeaponCard = {
    suit: 'd',
    value: TrimmedValues
} 

type MonsterCard = {
    suit: 'c' | 's',
    value: Values
}

type HealthCard = {
    suit: 'h',
    value: TrimmedValues
}

type Card = WeaponCard | MonsterCard | HealthCard

type CardOrBlank = Card | null;

const startDeck = () => {
    let deck = makeDeck(false)
        .filter(c => !(isRed(c) && (isFaceCard(c) || c.value === 'a')));
    deck = shuffle(deck);
    return deck as Card[];
}

type DrawSpace = {
    deckSpace: HTMLDivElement,
    drawSpaces: [CardHolder, CardHolder, CardHolder, CardHolder],
    weaponSpace: CardStack,
    discardSpace: HTMLDivElement,
    controlSpace: HTMLDivElement,
    hitPointSpace: HTMLDivElement
}

type GameState = {
    hitPoints: number,
    deck: Card[],
    discards: Card[],
    draws: [CardOrBlank, CardOrBlank, CardOrBlank, CardOrBlank],
    weapon: WeaponCard | null,
    kills: MonsterCard[],
    currentWeaponScore: number,
    skippedLastTurn: boolean,
    selectedCard: CardOrBlank,
    selectedIndex: number | null
}

let gameState: GameState = {
    hitPoints: 0,
    deck: [],
    discards: [],
    draws: [null, null, null, null],
    weapon: null,
    kills: [],
    currentWeaponScore: 0,
    skippedLastTurn: false,
    selectedCard: null,
    selectedIndex: null
}

type GeneralActions = 'newRoom' | 'resetRoom';
type CardActions = 'takeWeapon' | 'fightWeapon' | 'fightBare' | 'drinkPotion';

const checkActionsPermitted = (gs: GameState) => {
    const actionSet: Set<GeneralActions> = new Set();
    if (gs.hitPoints <= 0 || gs.deck.length === 0) {
        return actionSet;
    }
    const cardsRemaining = gs.draws.filter(c => c != null).length
    if (cardsRemaining <= 1) {
        actionSet.add('newRoom');
    }
    console.log(gs);
    if (cardsRemaining === 4 && !gs.skippedLastTurn) {
        actionSet.add('resetRoom');
    }
    return actionSet;
}

const checkCardActionPermitted = (gs: GameState, c: Card) => {
    const actionSet: Set<CardActions> = new Set();
    if (gs.hitPoints <= 0) {
        return actionSet;
    }
    if (c.suit === 'd') {
        actionSet.add('takeWeapon');
    }

    if (c.suit === 'h') {
        actionSet.add('drinkPotion');
    }

    if (isBlack(c)) {
        actionSet.add('fightBare');
        if (gs.weapon && gs.currentWeaponScore >= cardNumericalValue(c)) {
            actionSet.add('fightWeapon');
        }
    }
    return actionSet;
}

// General methods
const drawMissingCards = (gs: GameState) => {
    for (let i = 0; i < gs.draws.length; i++) {
        if (gs.draws[i] == null) {
            gs.draws[i] = gs.deck.shift() ?? null;
        }
    }
}

const goToNewRoom = (gs: GameState) => {
    gs.skippedLastTurn = false;
    drawMissingCards(gs);
}

const avoidRoom = (gs: GameState) => {
    const cards = gs.draws.filter(c => c != null);
    gs.deck.push(...cards)
    gs.draws = [null, null, null, null];
    gs.skippedLastTurn = true;
    drawMissingCards(gs);
}

// Card methods
const takeNewWeapon = (gs: GameState, c: WeaponCard) => {
    gs.weapon = c;
    gs.kills = [];
    gs.currentWeaponScore = 15;
};

const fightBareHanded = (gs:GameState, c: MonsterCard) => {
    gs.hitPoints -= cardNumericalValue(c);
}

const fightWithWeapon = (gs:GameState, c: MonsterCard) => {
    // Assume we've already checked to see if the weapon is a legal option
    const damage = cardNumericalValue(c) - cardNumericalValue(gs.weapon!)
    gs.hitPoints -= Math.max(damage, 0); 
    gs.kills.push(c);
    gs.currentWeaponScore = cardNumericalValue(c) - 1;
    return damage;
}

const drinkPotion = (gs: GameState, c: HealthCard) => {
    gs.hitPoints = Math.min(cardNumericalValue(c) + gs.hitPoints, 20);
}

const cardNumericalValue = (c: Card) => {
    switch (c.value) {
        case 'a':
            return 14;
        case 'k':
            return 13;
        case 'q':
            return 12;
        case 'j':
            return 11;
        default:
            return parseInt(c.value);
    }
}

const initDrawSpace = (): DrawSpace => {
    const gameZone = document.createElement('div');

    const hitPointSpace = document.createElement('div');

    const deckSpace = document.createElement('div');
    const drawSpaces  = [];
    for (let i = 0; i < 4; i++) {
        drawSpaces.push(makeCardHolder(null));
    }
    const weaponSpace = makeDisplayStack();
    const discardSpace = document.createElement('div');

    const controlSpace = document.createElement('div');

    gameZone.append(hitPointSpace, deckSpace, ...drawSpaces.map(s => s.element), weaponSpace.element, controlSpace, discardSpace);
    // document.body.append(gameZone);

    return {
        deckSpace,
        drawSpaces: drawSpaces as [CardHolder, CardHolder, CardHolder, CardHolder],
        weaponSpace,
        discardSpace,
        controlSpace,
        hitPointSpace
    }
}

const clear = (elem: HTMLElement) => {
    while (elem.firstChild) {
        elem.removeChild(elem.firstChild);
    }
}

const initialiseGame = () => {
    gameState = {
        hitPoints: 20,
        deck: startDeck(),
        currentWeaponScore: 0,
        weapon: null,
        discards: [],
        draws: [null, null, null, null],
        kills: [],
        skippedLastTurn: false,
        selectedCard: null,
        selectedIndex: null
    };

    clear(document.body);

    const {
        deckSpace,
        hitPointSpace,
        drawSpaces,
        weaponSpace,
        controlSpace,
        discardSpace
    } = initDrawSpace();

    const drawTray = document.createElement('div');
    drawTray.style.display = 'flex';
    drawTray.append(...drawSpaces.map(ds => ds.element));
    const weaponBox = makeTitledDiv('Weapon', weaponSpace.element).element;
    weaponBox.style.margin = '1em';
    weaponBox.style.paddingBottom = '1.5em';
    drawTray.append(weaponBox);

    const log = document.createElement('textarea');
    log.rows = 20;
    log.cols = 80;

    const addLog = (text: string) => {
        log.value += '\n' + text;
        log.scroll(0, 1000);
    }
    addLog('New Game!')

    document.body.append(
        deckSpace,
        hitPointSpace,
        drawTray,
        controlSpace,
        discardSpace,
        log
    );

    const getSelectedCard = (i:number) => {
        return gameState.draws[i];
    }

    // Assign input rules to drawspaces
    for (let i = 0; i < drawSpaces.length; i++) {
        drawSpaces[i].element.onclick = () => {
            // Apply selected outline
            drawSpaces.forEach(e => e.resetSelected());
            drawSpaces[i].setSelected();
            gameState.selectedCard = getSelectedCard(i);
            console.log(gameState.selectedCard);
            gameState.selectedIndex = i;
            validateCardButtons();
        }
    }

    const draw = () => {
        const {
            deck,
            discards,
            kills,
            draws,
            weapon,
            hitPoints
        } = gameState;

        deckSpace.innerText = `${deck.length}`;
        discardSpace.innerText = `${discards.length}`;
        hitPointSpace.innerText = `${hitPoints.toString().padStart(2, '0')}/20`;

        for(let i = 0; i < draws.length; i++) {
            drawSpaces[i].setCard(draws[i]);
        }

        weaponSpace.clear();
        weaponSpace.addCard(weapon);
        for (const kill of kills) {
            weaponSpace.addCard(kill);
        }
    }

    const nextMove = () => {
        const remainingDraws = gameState.draws.filter(d => d != null).length
        if (gameState.deck.length === 0 && remainingDraws === 0) {
            addLog('You win!')
        } 
        validateGeneralButtons();
        validateCardButtons();
        draw();
    }

    const playCard = () => {
        if (gameState.selectedCard !== null && gameState.selectedIndex !== null) {
            console.log('Doing Stuff');
            const playedCard = gameState.selectedCard;
            gameState.draws[gameState.selectedIndex] = null;
            gameState.selectedIndex = null;
            gameState.selectedCard = null;
            gameState.discards.push(playedCard);
            drawSpaces.forEach(s => s.resetSelected());
        }
    }

    const generalControlDiv = document.createElement('div');

    // Make controls and add them to the space
    const restartGameButton = makeButton('Restart', () => {
        initialiseGame();
        nextMove();
    });

    const nextRoomButton = makeButton('Next room', () => {
        goToNewRoom(gameState);
        addLog('Progressed to a new room')
        nextMove();
    }, false);

    const avoidRoomButton = makeButton('Avoid room', () => {
        avoidRoom(gameState);
        addLog('Skipped a room to deal with later')
        nextMove();
    }, false);
    
    generalControlDiv.append(restartGameButton, nextRoomButton, avoidRoomButton);

    const validateGeneralButtons = () => {
        const allowedActions = checkActionsPermitted(gameState);
        nextRoomButton.disabled = !allowedActions.has('newRoom');
        avoidRoomButton.disabled = !allowedActions.has('resetRoom');
    }

    const cardControlDiv = document.createElement('div');

    const fightBareHandedButton =  makeButton('Fight Bare Handed', () => {
        const card = gameState.selectedCard! as MonsterCard;
        fightBareHanded(gameState, card);
        addLog(`Fought ${nameCard(card)} bare handed! Took ${cardNumericalValue(card)} damage`)
        if (gameState.hitPoints <= 0) {
            addLog(`${nameCard(card)} defeated you!`)
        }
        playCard();
        nextMove();
    });

    const fightWithWeaponButton = makeButton('Fight With Weapon', () => {
        const card = gameState.selectedCard! as MonsterCard;
        const damage = fightWithWeapon(gameState, card);
        addLog(`Fought ${nameCard(card)} with ${nameCard(gameState.weapon!)}, taking ${damage} damage`)
        if (gameState.hitPoints <= 0) {
            addLog(`${nameCard(card)} defeated you!`)
        }
        playCard();
        nextMove();
    });

    const drinkPotionButton = makeButton('Drink Potion', () => {
        drinkPotion(gameState, gameState.selectedCard! as HealthCard);
        addLog(`Drank potion and recovered ${cardNumericalValue(gameState.selectedCard!)} Hit Points`)
        playCard();
        nextMove();
    })

    const takeWeaponButton = makeButton('Take Weapon', () => {
        takeNewWeapon(gameState, gameState.selectedCard! as WeaponCard);
        addLog(`Collected weapon ${nameCard(gameState.selectedCard!)}`)
        playCard();
        nextMove();
    })

    cardControlDiv.append(fightBareHandedButton, fightWithWeaponButton, drinkPotionButton, takeWeaponButton);

    const validateCardButtons = () => {
        console.log(gameState.selectedCard);
        const allowedActions: Set<CardActions> = gameState.selectedCard !== null && gameState.draws.filter(d => d !== null).length > 1 
            ? checkCardActionPermitted(gameState, gameState.selectedCard) 
            : new Set();
        fightBareHandedButton.disabled = !allowedActions.has('fightBare');
        fightWithWeaponButton.disabled = !allowedActions.has('fightWeapon');
        drinkPotionButton.disabled = !allowedActions.has('drinkPotion');
        takeWeaponButton.disabled = !allowedActions.has('takeWeapon');
    }

    cardControlDiv.style.padding = '1em';

    generalControlDiv.style.padding = '1em';

    controlSpace.append(generalControlDiv, cardControlDiv);

    validateCardButtons();// Disable them all

    //Initial draw
    goToNewRoom(gameState);
    validateGeneralButtons();
    draw();
}

initialiseGame();
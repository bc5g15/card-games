
const values = ['2','3','4','5','6','7','8','9','10','j','q','k','a'] as const;
const suits = ['h','c','s','d'] as const;

const blackSuits = ['c','s'];
const redSuits = ['h','d'];

const faceCards = ['j','q','k'];

export type ValueCard = {
    suit: typeof suits[number];
    value: typeof values[number];
}

export const redJoker = {
    suit: 'red',
    value: 'joker'
};

export const blackJoker = {
    suit: 'black',
    value: 'joker'
};

export type FullCard = ValueCard | typeof redJoker | typeof blackJoker

export const isRed = (card: FullCard) => {
    return card.suit === 'red' || redSuits.includes(card.suit)
};

export const isBlack = (card: FullCard) => {
    return !isRed(card);
}

export const isFaceCard = (card: FullCard) => {
    return faceCards.includes(card.value);
}
export function makeDeck(includeJokers: false): ValueCard[];
export function makeDeck(includeJokers: true): FullCard[];
export function makeDeck(includeJokers = false) {
    const deck: FullCard[] = values.flatMap(value => suits.map(suit => ({ value, suit })));
    // Add jokers if asked
    if(!includeJokers) return (deck as ValueCard[]);

    deck.push(blackJoker);
    deck.push(redJoker);
    return deck;
}


export function shuffle<a>(array: a[]) {
    for (let i = array.length - 1; i >= 1; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

export const nameCard = (c: FullCard) => `${c.value}${c.suit}`;
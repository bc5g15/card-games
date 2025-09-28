import type { FullCard as Card } from "./cards"
import { isRed, nameCard } from "./cards";

const clearElement = (e: HTMLElement) => {
    while (e.firstChild != null) {
        e.removeChild(e.firstChild);
    }
}

export const makeCardDisplayElement = (card: Card | null) => {
    const elem = document.createElement('div');
    elem.style.width = '4em';
    elem.style.height = '6em';
    elem.style.margin = '1em';
    elem.style.position = 'relative';

    const setText = (text: string) => {
        clearElement(elem);
        const tr = document.createElement('div');
        tr.innerText = text;
        tr.style.position = 'absolute';
        tr.style.top = '0';
        tr.style.right = '0';

        const bl = document.createElement('div');
        bl.innerText = text;
        bl.style.position = 'absolute';
        bl.style.bottom = '0';
        bl.style.left = '0';

        const mid = document.createElement('div');
        mid.innerText = text;
        mid.style.position = 'absolute';
        mid.style.left = '50%';
        mid.style.top = '50%';
        mid.style.transform = 'translate(-50%, -50%)'
        mid.style.margin = 'auto';

        elem.append(tr, bl, mid);
    }

    const set = (card: Card | null) => {
        if (!card) {
            elem.style.outline = '1px dashed grey'
            setText('?/?')
            return;
        }

        elem.style.outline = '1px solid ' +  (isRed(card) ? 'red' : 'black');
        setText(nameCard(card));
    }

    set(card);

    return {
        element: elem,
        set,
    }
}

export const makeCardHolder = (card: Card | null) => {
    const { element, set } = makeCardDisplayElement(card);
    const root = document.createElement('div');
    root.append(element);
    
    const setSelected = () => {
        root.style.outline = '2px solid green';
    }

    const resetSelected = () => {
        root.style.outline = '';
    }

    return {
        element: root,
        setCard: set,
        setSelected,
        resetSelected
    }
}

export type CardDisplay = ReturnType<typeof makeCardDisplayElement>;

export type CardHolder = ReturnType<typeof makeCardHolder>;

export const makeDisplayStack = () => {
    const root = document.createElement('div');
    root.style.position = 'relative';
    root.style.width = '6em';
    root.style.height = '8em';

    let length = 0;

    const addCard = (card: Card | null) => {
        if (!card) return;
        if (length === 0) {
            // Clear the root before adding to it
            clearElement(root);
        }
        const { element } = makeCardDisplayElement(card);
        element.style.backgroundColor = 'white';
        const holder = document.createElement('div');
        holder.style.position = 'absolute';
        holder.style.top = `${length}em`;
        length++;
        holder.append(element);
        root.append(holder);
    }

    const clear = () => {
        clearElement(root);
        length = 0;

        const { element } = makeCardDisplayElement(null);
        element.style.position = 'absolute';
        root.append(element);
    }

    clear();

    return {
        element: root,
        addCard,
        clear
    }
}

export type CardStack = ReturnType<typeof makeDisplayStack>;
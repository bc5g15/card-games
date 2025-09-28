// const types = ['alpha', 'beta', 'gamma'] as const;

// type c = typeof types[number];

export const makeButton = (text: string, onclick: () => void, enabled = true) => {
    const btn = document.createElement('button');
    btn.textContent =  text;
    btn.disabled = !enabled;
    btn.onclick = onclick;
    return btn;
}

export const makeButtonGroup = <g>(types: g[]) => {
    
}
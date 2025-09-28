
export const makeTitledDiv = (title: string, content: HTMLElement) => {
    const root =  document.createElement('div');
    root.style.position =  'relative';
    root.style.outline = '1px solid black';
    root.style.width = 'fit-content';
    root.style.height = 'fit-content';

    const titleDiv = document.createElement('div');
    titleDiv.style.position = 'absolute';
    titleDiv.style.top = '-0.8em';
    titleDiv.style.background = 'white';
    titleDiv.innerText = title;

    root.append(titleDiv, content);
    const changeTitle = (newTitle: string) => {
        titleDiv.innerText = newTitle
    }
    return {
        element: root,
        changeTitle
    };
}
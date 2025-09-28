const template = await Bun.file('template.html').text();

const build = await Bun.build({
    entrypoints: ['./src/scoundrel.ts']
});

for (const res of build.outputs) {
    const code = await res.text();

    const final = template.replace('<!--SCRIPT_GOES_HERE-->', code);
    await Bun.write(`out/scoundrel.html`, final);
}

console.log('Built Scoundrel');
// Re-render a scene with Chrome's Canvas2D implementation. No imported artwork.
const fs = require('node:fs');
const launch = require('./browser.cjs');
async function render(names) {
  fs.mkdirSync('.taste-skill',{recursive:true});
  fs.mkdirSync('site/assets/art',{recursive:true});
  const browser = await launch();
  try {
    const page = await browser.newPage();
    page.on('console', m => console.log(m.text()));
    await page.route('**/*', route => route.abort());
    await page.addScriptTag({path: 'studio/palette.js'});
    for (const name of names) {
      await page.addScriptTag({path: 'studio/' + name + '.js'});
      const image = await page.evaluate(name => {
        start();
        window[name]();
        finish();
        const base=save(1920,.902);
        composite();
        return [base, save(900,0.91), save(360,0.9),layers.map(({id,source})=>({id,source}))];
      },name);
      const file = 'site/assets/art/' + name;
      fs.writeFileSync(file+'.webp', Buffer.from(image[0], 'base64'));
      fs.writeFileSync('.taste-skill/'+name+'.jpg', Buffer.from(image[1], 'base64'));
      fs.writeFileSync(file+'-small.webp', Buffer.from(image[2], 'base64'));
      for(const {id,source} of image[3]){
        fs.writeFileSync(file+'-'+id+'.webp',Buffer.from(source,'base64'));
      }
      console.log('Painted', name);
    }
  } finally {
    await browser.close();
  }
}
render(process.argv.length > 2 ? process.argv.slice(2) : ['coast', 'dunes', 'train', 'forest']);

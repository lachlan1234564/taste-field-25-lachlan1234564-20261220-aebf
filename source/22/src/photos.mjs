// Optional refresh of the smaller, uncropped responsive sources. Run from project root.
import {readFileSync, writeFileSync, readdirSync, copyFileSync, mkdirSync} from 'node:fs'
import {pictureLab} from '../.agents/skills/design-taste-frontend/scripts/lib/style-picture.mjs'

const destination = 'site/assets/bilder'
mkdirSync(destination, {recursive:true})
await pictureLab(async tab => {
  for (const name of readdirSync('inputs').filter(n => n.endsWith('.jpg'))) {
    copyFileSync('inputs/' + name, destination + '/' + name)
    const url = 'data:image/jpeg;base64,' + readFileSync('inputs/' + name, 'base64')
    const pictures = await tab.evaluate(async source => {
      const original = new Image()
      original.src = source
      await original.decode()
      return [480, 960, 1440].map(size => {
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = Math.round(size * original.naturalHeight / original.naturalWidth)
        const ctx = canvas.getContext('2d', {alpha: false})
        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(original, 0, 0, canvas.width, canvas.height)
        return [size, canvas.toDataURL('image/webp', 0.9).split(',')[1]]
      })
    }, url)
    for(const [width,data] of pictures) {
      writeFileSync(destination + '/' + name.replace('.jpg','-' + width + '.webp'), Buffer.from(data,'base64'))
    }
  }
})

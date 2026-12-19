// Make responsive previews locally. Nothing in site/ needs this script at runtime.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { pictureLab } from '../.agents/skills/design-taste-frontend/scripts/lib/style-picture.mjs'

mkdirSync('site/images', { recursive: true })
await pictureLab(async tab => {
  for (const id of ['biancolilla', 'tonda-iblea']) {
    for (const suffix of ['', '-serving']) {
      const name = id + suffix
      const file = 'data:image/png;base64,' + readFileSync('inputs/' + name + '.png').toString('base64')
      const sizes = suffix ? [640, 960, 1536] : [320, 640, 1122]
      const output = await tab.evaluate(async ({file, sizes}) => {
        const img = new Image()
        img.src = file
        await img.decode()
        return sizes.map(width => {
          const canvas = document.createElement('canvas')
          canvas.width = width
          canvas.height = Math.round(width * img.naturalHeight / img.naturalWidth)
          const ctx = canvas.getContext('2d')
          ctx.imageSmoothingQuality = 'high'
          ctx.drawImage(img, 0, 0, width, canvas.height)
          return canvas.toDataURL('image/webp', width > 1000 ? .93 : .89).split(',')[1]
        })
      }, {file, sizes})
      sizes.forEach((width, i) => writeFileSync('site/images/' + name + '-' + width + '.webp', Buffer.from(output[i], 'base64')))
    }
  }
})

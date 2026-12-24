import { indexArtwork } from './content'

// The artwork in ./art, found when the development server starts or a file is added. Only the
// development page imports this, so no image there is ever part of a production build.
const files = import.meta.glob<string>('./art/*.{png,PNG,webp,WEBP,jpg,JPG,jpeg,JPEG}', {
  eager: true,
  query: '?url',
  import: 'default',
})

export const artwork = indexArtwork(files)

/** Whether every image the preview needs is there. */
export const artworkComplete = artwork.missing.length === 0

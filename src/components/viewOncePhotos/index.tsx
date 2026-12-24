/**
 * View-once photos on Verdade ou Desafio's wheel and in Cartas da Sedução, and the private camera.
 * The games' screens use them only through this file, which the Android and iOS store builds
 * replace with leftOut.tsx (src/lib/nativeBuild.ts): there is no automatic image moderation yet,
 * and the store builds don't ask for the camera, so none of this is in the store apps.
 */
export { CardGamePhotos, CardPhotoChallenge, CardPhotoConsent } from './CardGamePhotos'
export { GamePhotos } from './GamePhotos'
export { PhotoConsent } from './PhotoConsent'
export { PhotoTurn } from './PhotoTurn'

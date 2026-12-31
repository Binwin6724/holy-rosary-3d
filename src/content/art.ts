import type { SetId } from '../engine/types'

export interface Artwork { file: string; title: string; artist: string; year: string; /** CSS object-position keeping the faces in view */ at: string }
const art = (file: string, title: string, artist: string, year: string, at = '50% 30%'): Artwork => ({ file: `art/${file}.webp`, title, artist, year, at })

/** Public-domain paintings, one for each mystery. */
export const ART: Record<SetId, Artwork[]> = {
  joyful: [
    art('annunciation', 'The Annunciation', 'Bartolomé Esteban Murillo', 'c. 1660'),
    art('visitation', 'The Visitation', 'Domenico Ghirlandaio', '1491'),
    art('nativity', 'Adoration of the Shepherds', 'Gerard van Honthorst', '1622', '60% 40%'),
    art('presentation', 'The Presentation in the Temple', 'Philippe de Champaigne', '1648'),
    art('finding', 'Christ among the Doctors', 'Unknown artist', '', '50% 45%'),
  ],
  luminous: [
    art('baptism', 'The Baptism of Christ', 'Andrea del Verrocchio and Leonardo da Vinci', 'c. 1475'),
    art('cana', 'The Marriage Feast at Cana', 'Bartolomé Esteban Murillo', 'c. 1672', '40% 45%'),
    art('kingdom', 'The Sermon on the Mount', 'Carl Bloch', '1877'),
    art('transfiguration', 'The Transfiguration', 'Raphael', '1520', '50% 12%'),
    art('eucharist', 'The Last Supper', 'Juan de Juanes', 'c. 1562', '50% 40%'),
  ],
  sorrowful: [
    art('agony', 'Christ in Gethsemane', 'Heinrich Hofmann', '1886', '50% 40%'),
    art('scourging', 'The Flagellation of Our Lord', 'William-Adolphe Bouguereau', '1880'),
    art('crowning', 'The Crowning with Thorns', 'Titian', 'c. 1543', '50% 50%'),
    art('carrying', 'Christ Carrying the Cross', 'El Greco', 'c. 1580', '50% 25%'),
    art('crucifixion', 'Christ Crucified', 'Diego Velázquez', '1632'),
  ],
  glorious: [
    art('resurrection', 'The Resurrection of Christ', 'Raphael', 'c. 1500', '50% 20%'),
    art('ascension', 'The Ascension of Christ', 'Garofalo', 'c. 1520', '50% 12%'),
    art('pentecost', 'Pentecost', 'Juan Bautista Maíno', 'c. 1620'),
    art('assumption', 'The Assumption of the Virgin', 'Bartolomé Esteban Murillo', 'c. 1680', '50% 15%'),
    art('coronation', 'The Coronation of the Virgin', 'Peter Paul Rubens', 'c. 1633'),
  ],
}
export const artUrl = (a: Artwork) => `${import.meta.env.BASE_URL}${a.file}`

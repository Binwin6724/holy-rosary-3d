import type { LocalePack } from './types'

export const ui = {
  app: 'Holy Rosary',
  tagline: 'One bead, one prayer at a time.',
  nav: { today: 'Today', intentions: 'Intentions', journal: 'Diary', rosary: 'Rosary', settings: 'Settings' },
  sets: { joyful: 'Joyful Mysteries', luminous: 'Luminous Mysteries', sorrowful: 'Sorrowful Mysteries', glorious: 'Glorious Mysteries' },
  days: { joyful: 'Monday and Saturday', luminous: 'Thursday', sorrowful: 'Tuesday and Friday', glorious: 'Wednesday and Sunday' },
  home: {
    todays: 'Today’s mysteries', start: 'Start the Rosary', resume: 'Continue your Rosary', resumeAt: '{{where}}, {{percent}}% prayed', verse: 'Verse of the day',
  },
  prepare: {
    title: 'Prepare to pray', mysteries: 'Mysteries', recommended: 'Recommended today', mode: 'Way of praying', decade: 'Which decade?', intention: 'Offer this Rosary for',
    none: 'No particular intention', begin: 'Begin', replaces: 'This replaces the Rosary you have in progress.',
  },
  modes: { traditional: 'Traditional', guided: 'Guided', silent: 'Silent', single: 'Single decade', meditation: 'Meditation' },
  modeInfo: {
    traditional: 'Move from bead to bead at your own pace.', guided: 'Prayers are read aloud and the beads move by themselves.', silent: 'Only the rosary and the words. No sound.',
    single: 'Pray one decade when time is short.', meditation: 'Longer silence to dwell on each mystery.',
  },
  pray: {
    opening: 'Opening prayers', closing: 'Closing prayers', decade: 'Decade {{n}} of 5', mystery: 'Mystery {{n}}', progress: '{{n}}% prayed', next: 'Next prayer', prev: 'Previous prayer',
    pause: 'Pause', resume: 'Resume', restart: 'Restart', exit: 'Leave', paused: 'Paused', pausedInfo: 'Your place is kept. Return whenever you are ready.', hideText: 'Hide prayer text', showText: 'Show prayer text',
    expand: 'Enlarge prayer', collapse: 'Reduce prayer', fullscreen: 'Full screen', listen: 'Listen', stop: 'Stop listening', auto: 'Move on automatically', intention: 'This Rosary is offered for', continue: 'Continue',
    fruit: 'Fruit of the mystery', meditation: 'Meditation', reflect: 'Remain in silence', faith: 'For an increase of faith', hope: 'For an increase of hope', charity: 'For an increase of charity',
    jump: 'Move to this bead?', move: 'Move', stay: 'Stay here', hint: 'Press the up arrow or space, swipe up, or touch the next bead.', hintTouch: 'Swipe up, or touch the next bead.', map: 'Rosary overview', larger: 'Larger text', smaller: 'Smaller text',
  },
  intentions: { title: 'Prayer intentions', info: 'Kept privately on this device.', placeholder: 'For whom or what would you like to pray?', add: 'Add intention', edit: 'Edit', save: 'Save', cancel: 'Cancel', confirmDelete: 'Delete this intention?', remove: 'Delete', empty: 'Write an intention to carry it into your next Rosary.', prayed: 'Rosaries offered: {{n}}' },
  journal: { title: 'Prayer diary', completed: 'Rosaries completed', streak: 'Days in a row', calendar: 'Prayer calendar', history: 'History', empty: 'Your completed Rosaries will appear here.', clear: 'Clear history', confirmClear: 'Clear the whole history?', confirmDelete: 'Delete this Rosary from the diary?', off: 'Prayer tracking is off.', minutes: '{{n}} min', prevMonth: 'Previous month', nextMonth: 'Next month', prayedOn: 'Prayed', add: 'Add a Rosary', editEntry: 'Edit this Rosary', date: 'Date', what: 'What was prayed', full: 'Full Rosary', minutesField: 'Minutes (optional)', note: 'Notes (optional)' },
  google: {
    title: 'Save your diary with Google', info: 'Your diary and intentions are saved in your own Google Drive, so you can see them on your other devices.', signIn: 'Sign in with Google', saved: 'Saved in your Google Drive', waiting: 'Some changes are not in Google Drive yet.', sync: 'Save now', busy: 'Saving', failed: 'Google Drive could not be reached. Your diary is still on this device.', signOut: 'Sign out', keep: 'Sign out, keep the diary on this device', removeLocal: 'Sign out and remove it from this device', deleteCloud: 'Delete from Google Drive', confirmCloud: 'Delete the copy in Google Drive? The diary on this device stays.',
  },
  settings: {
    language: 'Language', second: 'Second language beside the prayer', noSecond: 'None', design: 'Rosary design', favorite: 'Mark as favourite', unfavorite: 'Remove from favourites', place: 'Place of prayer', theme: 'Appearance', dark: 'Dark', light: 'Light', system: 'Device',
    textSize: 'Text size', sound: 'Sound', narration: 'Narration', music: 'Background music', effects: 'Bells and beads', volume: 'Volume', speed: 'Reading speed', noVoice: 'This device has no voice for this language. Guided mode will pause for each prayer instead.',
    quality: 'Rendering quality', auto: 'Automatic', high: 'High', medium: 'Medium', low: 'Low', motion: 'Reduce motion', tracking: 'Keep a prayer diary', reflect: 'Silence for each mystery', seconds: '{{n}} seconds', install: 'Install the app', close: 'Close', scripture: 'Scripture', credits: 'Sources and credits', privacy: 'Privacy policy', general: 'Prayer',
  },
  materials: { wood: 'Olive wood', rosewood: 'Rosewood', onyx: 'Black onyx', pearl: 'Pearl white', crystal: 'Crystal', silver: 'Silver and gold' },
  places: { church: 'Candlelit church', chapel: 'Peaceful chapel', table: 'Prayer table', cross: 'Illuminated cross', sunrise: 'Sunrise', minimal: 'Plain' },
  complete: { peace: 'May the peace of Christ be with you.', saved: 'Your Rosary has been saved in your diary.', home: 'Return home', again: 'Pray another Rosary' },
}

const en: LocalePack = {
  name: 'English',
  tag: 'en',
  speech: ['en-GB', 'en-US', 'en'],
  bible: 'Douay-Rheims (Challoner)',
  ui,
  prayers: {
    sign: { title: 'Sign of the Cross', text: 'In the name of the Father, and of the Son, and of the Holy Spirit. Amen.' },
    creed: { title: 'Apostles’ Creed', text: 'I believe in God, the Father almighty, Creator of heaven and earth,\nand in Jesus Christ, his only Son, our Lord, who was conceived by the Holy Spirit, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died and was buried; he descended into hell; on the third day he rose again from the dead; he ascended into heaven, and is seated at the right hand of God the Father almighty; from there he will come to judge the living and the dead.\nI believe in the Holy Spirit, the holy catholic Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and life everlasting. Amen.' },
    ourFather: { title: 'Our Father', text: 'Our Father, who art in heaven, hallowed be thy name; thy kingdom come; thy will be done on earth as it is in heaven.\nGive us this day our daily bread; and forgive us our trespasses as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.' },
    hailMary: { title: 'Hail Mary', text: 'Hail Mary, full of grace, the Lord is with thee; blessed art thou among women, and blessed is the fruit of thy womb, Jesus.\nHoly Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.' },
    gloryBe: { title: 'Glory Be', text: 'Glory be to the Father, and to the Son, and to the Holy Spirit;\nas it was in the beginning, is now, and ever shall be, world without end. Amen.' },
    fatima: { title: 'Fatima Prayer', text: 'O my Jesus, forgive us our sins, save us from the fires of hell; lead all souls to heaven, especially those in most need of thy mercy. Amen.' },
    salve: { title: 'Hail Holy Queen', text: 'Hail, holy Queen, Mother of mercy, our life, our sweetness and our hope. To thee do we cry, poor banished children of Eve; to thee do we send up our sighs, mourning and weeping in this valley of tears.\nTurn then, most gracious advocate, thine eyes of mercy toward us; and after this our exile, show unto us the blessed fruit of thy womb, Jesus. O clement, O loving, O sweet Virgin Mary.' },
    concluding: { title: 'Concluding Prayer', text: '℣. Pray for us, O holy Mother of God,\n℟. that we may be made worthy of the promises of Christ.\nLet us pray. O God, whose only-begotten Son, by his life, death and resurrection, has purchased for us the rewards of eternal life; grant, we beseech thee, that, meditating on these mysteries of the most holy Rosary of the Blessed Virgin Mary, we may imitate what they contain and obtain what they promise. Through the same Christ our Lord. Amen.' },
  },
  mysteries: {
    joyful: [
      ['The Annunciation', 'Humility', 'Mary listens, wonders, and says yes. Consider where God is waiting for your own quiet yes today.'],
      ['The Visitation', 'Love of neighbour', 'Mary goes in haste to serve Elizabeth, carrying Jesus with her. Think of someone who needs your presence.'],
      ['The Nativity of Our Lord', 'Poverty of spirit', 'The Lord of all is laid in a manger. Kneel beside the shepherds and let his littleness disarm you.'],
      ['The Presentation in the Temple', 'Obedience', 'Mary and Joseph offer the Child to the Father. Place in God’s hands what is dearest to you.'],
      ['The Finding in the Temple', 'Joy in finding Jesus', 'After three days of searching, they find him in his Father’s house. When he seems far away, do not stop seeking.'],
    ],
    luminous: [
      ['The Baptism in the Jordan', 'Openness to the Holy Spirit', 'Heaven opens over the water and the Father speaks his love. Remember that in baptism you too were called beloved.'],
      ['The Wedding at Cana', 'To Jesus through Mary', 'Mary notices what is lacking and brings it to her Son. Bring him your empty jars, and do whatever he tells you.'],
      ['The Proclamation of the Kingdom', 'Conversion of heart', 'Jesus calls us to turn and believe. Let him show you one thing to leave behind, and receive his mercy.'],
      ['The Transfiguration', 'Desire for holiness', 'On the mountain his face shines like the sun. Stay a moment in that light before going back down to daily life.'],
      ['The Institution of the Eucharist', 'Adoration', 'On the night he was betrayed, he gave himself as bread. Thank him for remaining so near to us.'],
    ],
    sorrowful: [
      ['The Agony in the Garden', 'Trust in God’s will', 'Alone in the night, Jesus surrenders to the Father. Keep watch with him, and entrust to him what you fear.'],
      ['The Scourging at the Pillar', 'Purity', 'He bears the blows in silence. Think of all who suffer in their bodies, and ask for a clean heart.'],
      ['The Crowning with Thorns', 'Courage', 'They mock the King, and he does not answer. Ask for the strength to stay faithful when you are misunderstood.'],
      ['The Carrying of the Cross', 'Patience', 'He falls, and rises, and goes on. Unite your own burden to his, and notice whose cross you can help carry.'],
      ['The Crucifixion and Death of Our Lord', 'Perseverance', 'With open arms he forgives and gives up his spirit. Stand beside Mary at the foot of the Cross, and be silent.'],
    ],
    glorious: [
      ['The Resurrection', 'Faith', 'The stone is rolled away and the tomb is empty. Let the risen Christ enter whatever in you feels closed.'],
      ['The Ascension', 'Hope', 'He is lifted up, yet he promises to be with us always. Raise your heart to the home he prepares.'],
      ['The Descent of the Holy Spirit', 'Love of God', 'Gathered in prayer with Mary, the disciples are set on fire. Ask the Spirit for the gift you most need.'],
      ['The Assumption of Mary', 'Grace of a holy death', 'Mary is taken body and soul into heaven. In her we see what God desires for each of us.'],
      ['The Coronation of Mary', 'Trust in Mary’s intercession', 'The humble handmaid is crowned Queen of heaven. Entrust to her motherly care all those you love.'],
    ],
  },
}
export default en

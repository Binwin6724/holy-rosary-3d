import type { LocalePack } from './types'

const fr: LocalePack = {
  name: 'Français',
  tag: 'fr',
  speech: ['fr-FR', 'fr-CA', 'fr'],
  bible: 'Louis Segond 1910',
  ui: {
    app: 'Saint Rosaire',
    tagline: 'Un grain, une prière à la fois.',
    nav: { today: 'Aujourd’hui', intentions: 'Intentions', journal: 'Journal', rosary: 'Chapelet', settings: 'Réglages' },
    sets: { joyful: 'Mystères joyeux', luminous: 'Mystères lumineux', sorrowful: 'Mystères douloureux', glorious: 'Mystères glorieux' },
    days: { joyful: 'Lundi et samedi', luminous: 'Jeudi', sorrowful: 'Mardi et vendredi', glorious: 'Mercredi et dimanche' },
    home: { todays: 'Mystères du jour', start: 'Commencer le chapelet', resume: 'Reprendre votre chapelet', resumeAt: '{{where}}, {{percent}} % prié', verse: 'Verset du jour' },
    prepare: { title: 'Se préparer à prier', mysteries: 'Mystères', recommended: 'Recommandés aujourd’hui', mode: 'Manière de prier', decade: 'Quelle dizaine ?', intention: 'Offrir ce chapelet pour', none: 'Sans intention particulière', begin: 'Commencer', replaces: 'Cela remplace le chapelet que vous avez commencé.' },
    modes: { traditional: 'Traditionnel', guided: 'Guidé', silent: 'Silencieux', single: 'Une dizaine', meditation: 'Méditation' },
    modeInfo: { traditional: 'Avancez de grain en grain, à votre rythme.', guided: 'Les prières sont lues à voix haute et les grains avancent seuls.', silent: 'Seulement le chapelet et les mots. Aucun son.', single: 'Priez une dizaine quand le temps manque.', meditation: 'Un silence plus long pour contempler chaque mystère.' },
    pray: {
      opening: 'Prières d’ouverture', closing: 'Prières de conclusion', decade: 'Dizaine {{n}} sur 5', mystery: 'Mystère {{n}}', progress: '{{n}} % prié', next: 'Prière suivante', prev: 'Prière précédente', pause: 'Pause', resume: 'Reprendre', restart: 'Recommencer', exit: 'Quitter', paused: 'En pause', pausedInfo: 'Votre place est gardée. Revenez quand vous serez prêt.', hideText: 'Masquer le texte', showText: 'Afficher le texte', expand: 'Agrandir la prière', collapse: 'Réduire la prière', fullscreen: 'Plein écran', listen: 'Écouter', stop: 'Arrêter la lecture', auto: 'Avancer automatiquement', intention: 'Ce chapelet est offert pour', continue: 'Continuer', fruit: 'Fruit du mystère', meditation: 'Méditation', reflect: 'Demeurez en silence', faith: 'Pour que grandisse la foi', hope: 'Pour que grandisse l’espérance', charity: 'Pour que grandisse la charité', jump: 'Aller à ce grain ?', move: 'Y aller', stay: 'Rester ici', hint: 'Appuyez sur la flèche haut ou espace, balayez vers le haut ou touchez le grain suivant.', hintTouch: 'Balayez vers le haut ou touchez le grain suivant.', map: 'Vue du chapelet', larger: 'Texte plus grand', smaller: 'Texte plus petit',
    },
    intentions: { title: 'Intentions de prière', info: 'Conservées en privé sur cet appareil.', placeholder: 'Pour qui ou pour quoi voulez-vous prier ?', add: 'Ajouter une intention', edit: 'Modifier', save: 'Enregistrer', cancel: 'Annuler', confirmDelete: 'Supprimer cette intention ?', remove: 'Supprimer', empty: 'Écrivez une intention à porter dans votre prochain chapelet.', prayed: 'Chapelets offerts : {{n}}' },
    journal: { title: 'Journal de prière', completed: 'Chapelets terminés', streak: 'Jours de suite', calendar: 'Calendrier de prière', history: 'Historique', empty: 'Vos chapelets terminés apparaîtront ici.', clear: 'Effacer l’historique', confirmClear: 'Effacer tout l’historique ?', confirmDelete: 'Supprimer ce chapelet du journal ?', off: 'Le journal de prière est désactivé.', minutes: '{{n}} min', prevMonth: 'Mois précédent', nextMonth: 'Mois suivant', prayedOn: 'Prié', add: 'Ajouter un chapelet', editEntry: 'Modifier ce chapelet', date: 'Date', what: 'Ce qui a été prié', full: 'Chapelet entier', minutesField: 'Minutes (facultatif)', note: 'Notes (facultatif)' },
    google: {
      title: 'Enregistrer votre journal avec Google', info: 'Votre journal et vos intentions sont enregistrés dans votre propre Google Drive, pour les retrouver sur vos autres appareils.', signIn: 'Se connecter avec Google', saved: 'Enregistré dans votre Google Drive', waiting: 'Des modifications ne sont pas encore dans Google Drive.', sync: 'Enregistrer maintenant', busy: 'Enregistrement', failed: 'Google Drive est injoignable. Votre journal reste sur cet appareil.', signOut: 'Se déconnecter', keep: 'Se déconnecter et garder le journal sur cet appareil', removeLocal: 'Se déconnecter et le retirer de cet appareil', deleteCloud: 'Supprimer de Google Drive', confirmCloud: 'Supprimer la copie dans Google Drive ? Le journal de cet appareil est conservé.',
    },
    settings: { language: 'Langue', second: 'Seconde langue à côté de la prière', noSecond: 'Aucune', design: 'Modèle de chapelet', favorite: 'Ajouter aux favoris', unfavorite: 'Retirer des favoris', place: 'Lieu de prière', theme: 'Apparence', dark: 'Sombre', light: 'Claire', system: 'Appareil', textSize: 'Taille du texte', sound: 'Son', narration: 'Lecture à voix haute', music: 'Musique de fond', effects: 'Cloches et grains', volume: 'Volume', speed: 'Vitesse de lecture', noVoice: 'Cet appareil n’a pas de voix pour cette langue. Le mode guidé marquera une pause à chaque prière.', quality: 'Qualité du rendu', auto: 'Automatique', high: 'Haute', medium: 'Moyenne', low: 'Basse', motion: 'Réduire les animations', tracking: 'Tenir un journal de prière', reflect: 'Silence à chaque mystère', seconds: '{{n}} secondes', install: 'Installer l’application', close: 'Fermer', scripture: 'Écriture', credits: 'Sources et crédits', privacy: 'Politique de confidentialité', general: 'Prière' },
    materials: { wood: 'Bois d’olivier', rosewood: 'Bois de rose', onyx: 'Onyx noir', pearl: 'Blanc nacré', crystal: 'Cristal', silver: 'Argent et or' },
    places: { church: 'Église aux chandelles', chapel: 'Chapelle paisible', table: 'Table de prière', cross: 'Croix illuminée', sunrise: 'Lever du soleil', minimal: 'Épuré' },
    complete: { peace: 'Que la paix du Christ soit avec vous.', saved: 'Votre chapelet est enregistré dans votre journal.', home: 'Retour à l’accueil', again: 'Prier un autre chapelet' },
  },
  prayers: {
    sign: { title: 'Signe de la Croix', text: 'Au nom du Père, et du Fils, et du Saint-Esprit. Amen.' },
    creed: { title: 'Symbole des Apôtres', text: 'Je crois en Dieu, le Père tout-puissant, Créateur du ciel et de la terre.\nEt en Jésus Christ, son Fils unique, notre Seigneur, qui a été conçu du Saint-Esprit, est né de la Vierge Marie, a souffert sous Ponce Pilate, a été crucifié, est mort et a été enseveli, est descendu aux enfers, le troisième jour est ressuscité des morts, est monté aux cieux, est assis à la droite de Dieu le Père tout-puissant, d’où il viendra juger les vivants et les morts.\nJe crois en l’Esprit Saint, à la sainte Église catholique, à la communion des saints, à la rémission des péchés, à la résurrection de la chair, à la vie éternelle. Amen.' },
    ourFather: { title: 'Notre Père', text: 'Notre Père, qui es aux cieux, que ton nom soit sanctifié, que ton règne vienne, que ta volonté soit faite sur la terre comme au ciel.\nDonne-nous aujourd’hui notre pain de ce jour. Pardonne-nous nos offenses, comme nous pardonnons aussi à ceux qui nous ont offensés. Et ne nous laisse pas entrer en tentation, mais délivre-nous du Mal. Amen.' },
    hailMary: { title: 'Je vous salue Marie', text: 'Je vous salue, Marie, pleine de grâce ; le Seigneur est avec vous. Vous êtes bénie entre toutes les femmes, et Jésus, le fruit de vos entrailles, est béni.\nSainte Marie, Mère de Dieu, priez pour nous, pauvres pécheurs, maintenant et à l’heure de notre mort. Amen.' },
    gloryBe: { title: 'Gloire au Père', text: 'Gloire au Père, et au Fils, et au Saint-Esprit,\ncomme il était au commencement, maintenant et toujours, et dans les siècles des siècles. Amen.' },
    fatima: { title: 'Prière de Fatima', text: 'Ô mon Jésus, pardonnez-nous nos péchés, préservez-nous du feu de l’enfer et conduisez au ciel toutes les âmes, surtout celles qui ont le plus besoin de votre miséricorde. Amen.' },
    salve: { title: 'Salut, ô Reine', text: 'Salut, ô Reine, Mère de miséricorde, notre vie, notre douceur, notre espérance, salut ! Enfants d’Ève, exilés, nous crions vers vous ; vers vous nous soupirons, gémissant et pleurant dans cette vallée de larmes.\nÔ vous, notre avocate, tournez vers nous vos regards miséricordieux. Et, après cet exil, montrez-nous Jésus, le fruit béni de vos entrailles. Ô clémente, ô miséricordieuse, ô douce Vierge Marie.' },
    concluding: { title: 'Prière de conclusion', text: '℣. Priez pour nous, sainte Mère de Dieu,\n℟. afin que nous devenions dignes des promesses du Christ.\nPrions. Ô Dieu, dont le Fils unique, par sa vie, sa mort et sa résurrection, nous a acquis les récompenses de la vie éternelle, faites, nous vous en supplions, qu’en méditant ces mystères du très saint Rosaire de la bienheureuse Vierge Marie, nous imitions ce qu’ils contiennent et obtenions ce qu’ils promettent. Par le même Jésus Christ, notre Seigneur. Amen.' },
  },
  mysteries: {
    joyful: [
      ['L’Annonciation', 'L’humilité', 'Marie écoute, s’étonne et dit oui. Cherchez où Dieu attend aujourd’hui votre propre oui.'],
      ['La Visitation', 'L’amour du prochain', 'Marie se hâte de servir Élisabeth, portant Jésus avec elle. Pensez à quelqu’un qui a besoin de votre présence.'],
      ['La Nativité', 'L’esprit de pauvreté', 'Le Seigneur de l’univers est couché dans une mangeoire. Agenouillez-vous avec les bergers devant sa petitesse.'],
      ['La Présentation de Jésus au Temple', 'L’obéissance', 'Marie et Joseph offrent l’Enfant au Père. Déposez entre les mains de Dieu ce qui vous est le plus cher.'],
      ['Le Recouvrement de Jésus au Temple', 'La joie de trouver Jésus', 'Après trois jours de recherche, ils le trouvent dans la maison de son Père. Quand il semble loin, ne cessez pas de le chercher.'],
    ],
    luminous: [
      ['Le Baptême de Jésus au Jourdain', 'L’ouverture à l’Esprit Saint', 'Le ciel s’ouvre au-dessus des eaux et le Père dit son amour. Au baptême, vous aussi avez été appelé bien-aimé.'],
      ['Les noces de Cana', 'Aller à Jésus par Marie', 'Marie voit ce qui manque et le confie à son Fils. Apportez-lui vos jarres vides et faites ce qu’il vous dira.'],
      ['L’annonce du Royaume de Dieu', 'La conversion du cœur', 'Jésus nous appelle à nous convertir et à croire. Laissez-le vous montrer ce qu’il faut quitter, et recevez sa miséricorde.'],
      ['La Transfiguration', 'Le désir de sainteté', 'Sur la montagne, son visage brille comme le soleil. Demeurez un instant dans cette lumière avant de redescendre.'],
      ['L’institution de l’Eucharistie', 'L’adoration', 'La nuit où il fut livré, il s’est donné comme pain. Remerciez-le de demeurer si proche de nous.'],
    ],
    sorrowful: [
      ['L’Agonie de Jésus au jardin des Oliviers', 'La confiance en la volonté de Dieu', 'Seul dans la nuit, Jésus s’abandonne au Père. Veillez avec lui et confiez-lui vos peurs.'],
      ['La Flagellation', 'La pureté', 'Il supporte les coups en silence. Pensez à ceux qui souffrent dans leur corps et demandez un cœur pur.'],
      ['Le Couronnement d’épines', 'Le courage', 'On se moque du Roi, et il ne répond pas. Demandez la force de rester fidèle quand on ne vous comprend pas.'],
      ['Le Portement de la Croix', 'La patience', 'Il tombe, se relève et continue. Unissez votre fardeau au sien et voyez qui vous pouvez aider à porter sa croix.'],
      ['La Crucifixion et la mort de Jésus', 'La persévérance', 'Les bras ouverts, il pardonne et remet son esprit. Tenez-vous près de Marie au pied de la Croix, en silence.'],
    ],
    glorious: [
      ['La Résurrection', 'La foi', 'La pierre est roulée et le tombeau est vide. Laissez le Christ ressuscité entrer dans ce qui est fermé en vous.'],
      ['L’Ascension', 'L’espérance', 'Il est élevé, mais il promet d’être toujours avec nous. Élevez votre cœur vers la demeure qu’il prépare.'],
      ['La Pentecôte', 'L’amour de Dieu', 'Réunis en prière avec Marie, les disciples sont embrasés. Demandez à l’Esprit le don dont vous avez le plus besoin.'],
      ['L’Assomption de Marie', 'La grâce d’une bonne mort', 'Marie est élevée au ciel corps et âme. En elle, nous voyons ce que Dieu désire pour chacun de nous.'],
      ['Le Couronnement de Marie', 'La confiance en l’intercession de Marie', 'L’humble servante est couronnée Reine du ciel. Confiez à ses soins maternels tous ceux que vous aimez.'],
    ],
  },
}
export default fr

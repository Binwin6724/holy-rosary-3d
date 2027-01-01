import type { LocalePack } from './types'

const la: LocalePack = {
  name: 'Latina',
  tag: 'la',
  speech: ['la', 'it-IT', 'it'],
  bible: 'Vulgata Clementina',
  ui: {
    app: 'Sanctum Rosarium',
    tagline: 'Granum post granum, oratio post orationem.',
    nav: { today: 'Hodie', intentions: 'Intentiones', journal: 'Diarium', rosary: 'Rosarium', settings: 'Optiones' },
    sets: { joyful: 'Mysteria gaudiosa', luminous: 'Mysteria luminosa', sorrowful: 'Mysteria dolorosa', glorious: 'Mysteria gloriosa' },
    days: { joyful: 'Feria secunda et sabbato', luminous: 'Feria quinta', sorrowful: 'Feria tertia et feria sexta', glorious: 'Feria quarta et Dominica' },
    home: { todays: 'Mysteria hodierna', start: 'Incipe Rosarium', resume: 'Perge Rosarium', resumeAt: '{{where}}, {{percent}}% recitatum', verse: 'Versus diei' },
    prepare: { title: 'Para te ad orandum', mysteries: 'Mysteria', recommended: 'Hodie commendata', mode: 'Modus orandi', decade: 'Quam decadem?', intention: 'Hoc Rosarium offero pro', none: 'Sine peculiari intentione', begin: 'Incipe', replaces: 'Rosarium inchoatum hoc novo substituetur.' },
    modes: { traditional: 'Traditus', guided: 'Ductus', silent: 'Silens', single: 'Una decas', meditation: 'Meditatio' },
    modeInfo: { traditional: 'De grano in granum tuo gressu procede.', guided: 'Orationes clara voce leguntur et grana sponte moventur.', silent: 'Rosarium tantum et verba. Nullus sonus.', single: 'Una decas, cum tempus breve est.', meditation: 'Longius silentium ad singula mysteria contemplanda.' },
    pray: {
      opening: 'Orationes initiales', closing: 'Orationes finales', decade: 'Decas {{n}} ex 5', mystery: 'Mysterium {{n}}', progress: '{{n}}% recitatum', next: 'Oratio sequens', prev: 'Oratio prior', pause: 'Intermitte', resume: 'Perge', restart: 'Ab initio', exit: 'Exi', paused: 'Intermissum', pausedInfo: 'Locus tuus servatur. Redi cum paratus eris.', hideText: 'Absconde verba', showText: 'Ostende verba', expand: 'Amplifica orationem', collapse: 'Minue orationem', fullscreen: 'Plenum scrinium', listen: 'Audi', stop: 'Desine audire', auto: 'Sponte procede', intention: 'Hoc Rosarium offertur pro', continue: 'Perge', fruit: 'Fructus mysterii', meditation: 'Meditatio', reflect: 'Mane in silentio', faith: 'Pro augmento fidei', hope: 'Pro augmento spei', charity: 'Pro augmento caritatis', jump: 'Transire ad hoc granum?', move: 'Transi', stay: 'Mane hic', hint: 'Preme sagittam superiorem vel spatium, aut granum sequens tange.', hintTouch: 'Digitum sursum move, aut granum sequens tange.', map: 'Conspectus Rosarii', larger: 'Litterae maiores', smaller: 'Litterae minores',
    },
    intentions: { title: 'Intentiones orationis', info: 'Secreto in hoc instrumento servantur.', placeholder: 'Pro quo vel pro qua re orare vis?', add: 'Adde intentionem', edit: 'Muta', save: 'Serva', cancel: 'Omitte', confirmDelete: 'Hancine intentionem delere vis?', remove: 'Dele', empty: 'Scribe intentionem, ut eam in proximum Rosarium feras.', prayed: 'Rosaria oblata: {{n}}' },
    journal: { title: 'Diarium orationis', completed: 'Rosaria perfecta', streak: 'Dies continui', calendar: 'Calendarium orationis', history: 'Historia', empty: 'Rosaria perfecta hic apparebunt.', clear: 'Dele historiam', confirmClear: 'Totamne historiam delere vis?', confirmDelete: 'Hocine Rosarium e diario delere vis?', off: 'Diarium orationis non servatur.', minutes: '{{n}} min', prevMonth: 'Mensis prior', nextMonth: 'Mensis sequens', prayedOn: 'Oratum', add: 'Adde Rosarium', editEntry: 'Muta hoc Rosarium', date: 'Dies', what: 'Quid oratum sit', full: 'Rosarium integrum', minutesField: 'Minuta (ad libitum)', note: 'Notae (ad libitum)' },
    google: {
      title: 'Serva diarium apud Google', info: 'Diarium et intentiones in tuo Google Drive servantur, ut ea in aliis instrumentis videas.', signIn: 'Intra per Google', saved: 'In tuo Google Drive servatum', waiting: 'Quaedam mutationes nondum in Google Drive sunt.', sync: 'Serva nunc', busy: 'Servatur', failed: 'Google Drive attingi non potuit. Diarium in hoc instrumento manet.', signOut: 'Exi', keep: 'Exi, diario in hoc instrumento servato', removeLocal: 'Exi et dele diarium ex hoc instrumento', deleteCloud: 'Dele ex Google Drive', confirmCloud: 'Delerene vis exemplar in Google Drive? Diarium in hoc instrumento manet.',
    },
    settings: { language: 'Lingua', second: 'Altera lingua iuxta orationem', noSecond: 'Nulla', design: 'Forma rosarii', favorite: 'Adde dilectis', unfavorite: 'Remove e dilectis', place: 'Locus orationis', theme: 'Aspectus', dark: 'Obscurus', light: 'Clarus', system: 'Instrumenti', textSize: 'Magnitudo litterarum', sound: 'Sonus', narration: 'Lectio', music: 'Musica', effects: 'Campanae et grana', volume: 'Vis soni', speed: 'Celeritas legendi', noVoice: 'Hoc instrumentum vocem huius linguae non habet. Modus ductus pro singulis orationibus moram faciet.', quality: 'Qualitas imaginis', auto: 'Sponte', high: 'Alta', medium: 'Media', low: 'Humilis', motion: 'Minue motus', tracking: 'Serva diarium orationis', reflect: 'Silentium in singulis mysteriis', seconds: '{{n}} secundae', install: 'Institue programma', close: 'Claude', scripture: 'Sacra Scriptura', credits: 'Fontes et gratiae', privacy: 'De rebus privatis tuendis', general: 'Oratio' },
    materials: { wood: 'Lignum olivae', rosewood: 'Lignum rosae', onyx: 'Onyx niger', pearl: 'Margarita alba', crystal: 'Crystallum', silver: 'Argentum et aurum' },
    places: { church: 'Ecclesia candelis illustrata', chapel: 'Sacellum quietum', table: 'Mensa orationis', cross: 'Crux illuminata', sunrise: 'Ortus solis', minimal: 'Simplex' },
    complete: { peace: 'Pax Christi sit tecum.', saved: 'Rosarium tuum in diario servatum est.', home: 'Redi domum', again: 'Aliud Rosarium recita' },
  },
  prayers: {
    sign: { title: 'Signum Crucis', text: 'In nomine Patris, et Filii, et Spiritus Sancti. Amen.' },
    creed: { title: 'Symbolum Apostolorum', text: 'Credo in Deum Patrem omnipotentem, Creatorem caeli et terrae,\net in Iesum Christum, Filium eius unicum, Dominum nostrum, qui conceptus est de Spiritu Sancto, natus ex Maria Virgine, passus sub Pontio Pilato, crucifixus, mortuus, et sepultus, descendit ad inferos, tertia die resurrexit a mortuis, ascendit ad caelos, sedet ad dexteram Dei Patris omnipotentis, inde venturus est iudicare vivos et mortuos.\nCredo in Spiritum Sanctum, sanctam Ecclesiam catholicam, sanctorum communionem, remissionem peccatorum, carnis resurrectionem, vitam aeternam. Amen.' },
    ourFather: { title: 'Pater Noster', text: 'Pater noster, qui es in caelis: sanctificetur nomen tuum; adveniat regnum tuum; fiat voluntas tua, sicut in caelo, et in terra.\nPanem nostrum cotidianum da nobis hodie; et dimitte nobis debita nostra, sicut et nos dimittimus debitoribus nostris; et ne nos inducas in tentationem; sed libera nos a malo. Amen.' },
    hailMary: { title: 'Ave Maria', text: 'Ave Maria, gratia plena, Dominus tecum. Benedicta tu in mulieribus, et benedictus fructus ventris tui, Iesus.\nSancta Maria, Mater Dei, ora pro nobis peccatoribus, nunc et in hora mortis nostrae. Amen.' },
    gloryBe: { title: 'Gloria Patri', text: 'Gloria Patri, et Filio, et Spiritui Sancto.\nSicut erat in principio, et nunc et semper, et in saecula saeculorum. Amen.' },
    fatima: { title: 'Oratio Fatimae', text: 'Domine Iesu, dimitte nobis debita nostra, salva nos ab igne inferiori, perduc in caelum omnes animas, praesertim eas, quae misericordiae tuae maxime indigent. Amen.' },
    salve: { title: 'Salve Regina', text: 'Salve, Regina, Mater misericordiae, vita, dulcedo et spes nostra, salve. Ad te clamamus, exsules filii Hevae. Ad te suspiramus gementes et flentes in hac lacrimarum valle.\nEia ergo, advocata nostra, illos tuos misericordes oculos ad nos converte. Et Iesum, benedictum fructum ventris tui, nobis post hoc exsilium ostende. O clemens, o pia, o dulcis Virgo Maria.' },
    concluding: { title: 'Oratio conclusiva', text: '℣. Ora pro nobis, sancta Dei Genetrix,\n℟. ut digni efficiamur promissionibus Christi.\nOremus. Deus, cuius Unigenitus per vitam, mortem et resurrectionem suam nobis salutis aeternae praemia comparavit: concede, quaesumus; ut, haec mysteria sacratissimo beatae Mariae Virginis Rosario recolentes, et imitemur quod continent, et quod promittunt assequamur. Per eundem Christum Dominum nostrum. Amen.' },
  },
  mysteries: {
    joyful: [
      ['Annuntiatio', 'Humilitas', 'Maria audit, miratur, et consentit. Considera ubi Deus hodie tuum tacitum fiat exspectet.'],
      ['Visitatio', 'Caritas erga proximum', 'Maria cum festinatione pergit ut Elisabeth serviat, Iesum secum ferens. Cogita quis praesentia tua egeat.'],
      ['Nativitas Domini', 'Paupertas spiritus', 'Dominus omnium in praesepio reclinatur. Genua flecte cum pastoribus.'],
      ['Praesentatio in Templo', 'Oboedientia', 'Maria et Ioseph Puerum Patri offerunt. Quod tibi carissimum est, in manibus Dei pone.'],
      ['Inventio in Templo', 'Gaudium Iesum inveniendi', 'Post triduum eum in domo Patris inveniunt. Cum longe abesse videtur, noli desistere quaerere.'],
    ],
    luminous: [
      ['Baptisma apud Iordanem', 'Docilitas erga Spiritum Sanctum', 'Caelum super aquas aperitur et Pater amorem suum loquitur. Memento te quoque in baptismo dilectum esse vocatum.'],
      ['Autorevelatio apud Cananense matrimonium', 'Ad Iesum per Mariam', 'Maria videt quid desit et Filio defert. Vasa tua vacua ei affer, et quodcumque dixerit, fac.'],
      ['Regni Dei proclamatio', 'Conversio cordis', 'Iesus nos vocat ut paeniteamus et credamus. Sine eum tibi ostendere quid relinquendum sit.'],
      ['Transfiguratio', 'Desiderium sanctitatis', 'In monte facies eius sicut sol resplendet. Mane paulisper in illa luce.'],
      ['Eucharistiae institutio', 'Adoratio', 'In qua nocte tradebatur, se ipsum dedit ut panem. Gratias age quod tam prope nos manet.'],
    ],
    sorrowful: [
      ['Agonia in horto', 'Fiducia in voluntate Dei', 'Solus in nocte Iesus se Patri tradit. Vigila cum eo, et quae times ei committe.'],
      ['Flagellatio', 'Puritas', 'Verbera silens patitur. Memento omnium qui in corpore dolent, et cor mundum pete.'],
      ['Coronatio spinis', 'Fortitudo', 'Regem illudunt, et ipse non respondet. Pete vim ut fidelis maneas.'],
      ['Baiulatio Crucis', 'Patientia', 'Cadit, surgit, pergit. Onus tuum cum eius Cruce coniunge.'],
      ['Crucifixio et mors', 'Perseverantia', 'Extentis bracchiis ignoscit et spiritum tradit. Sta cum Maria iuxta Crucem, et tace.'],
    ],
    glorious: [
      ['Resurrectio', 'Fides', 'Lapis revolutus est, sepulcrum vacuum. Christus resuscitatus intret quidquid in te clausum est.'],
      ['Ascensio', 'Spes', 'Elevatur, sed nobiscum semper se futurum promittit. Sursum cor ad domum quam parat.'],
      ['Descensus Spiritus Sancti', 'Amor Dei', 'Cum Maria orantes discipuli igne accenduntur. Pete a Spiritu donum quo maxime eges.'],
      ['Assumptio', 'Gratia bonae mortis', 'Maria corpore et anima in caelum assumitur. In ea videmus quid Deus nobis omnibus velit.'],
      ['Coronatio in caelo', 'Fiducia in Mariae intercessione', 'Humilis ancilla Regina caeli coronatur. Omnes quos diligis eius maternae curae committe.'],
    ],
  },
}
export default la

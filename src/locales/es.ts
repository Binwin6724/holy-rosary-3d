import type { LocalePack } from './types'

const es: LocalePack = {
  name: 'Español',
  tag: 'es',
  speech: ['es-ES', 'es-MX', 'es'],
  bible: 'Reina-Valera 1909',
  ui: {
    app: 'Santo Rosario',
    tagline: 'Una cuenta, una oración a la vez.',
    nav: { today: 'Hoy', intentions: 'Intenciones', journal: 'Diario', rosary: 'Rosario', settings: 'Ajustes' },
    sets: { joyful: 'Misterios Gozosos', luminous: 'Misterios Luminosos', sorrowful: 'Misterios Dolorosos', glorious: 'Misterios Gloriosos' },
    days: { joyful: 'Lunes y sábado', luminous: 'Jueves', sorrowful: 'Martes y viernes', glorious: 'Miércoles y domingo' },
    home: { todays: 'Misterios de hoy', start: 'Comenzar el Rosario', resume: 'Continuar tu Rosario', resumeAt: '{{where}}, {{percent}}% rezado', verse: 'Versículo del día' },
    prepare: { title: 'Prepárate para orar', mysteries: 'Misterios', recommended: 'Recomendados hoy', mode: 'Modo de rezar', decade: '¿Qué decena?', intention: 'Ofrezco este Rosario por', none: 'Sin intención particular', begin: 'Comenzar', replaces: 'Esto reemplaza el Rosario que tienes en curso.' },
    modes: { traditional: 'Tradicional', guided: 'Guiado', silent: 'Silencioso', single: 'Una decena', meditation: 'Meditación' },
    modeInfo: { traditional: 'Pasa de cuenta en cuenta a tu propio ritmo.', guided: 'Las oraciones se leen en voz alta y las cuentas avanzan solas.', silent: 'Solo el rosario y las palabras. Sin sonido.', single: 'Reza una decena cuando tengas poco tiempo.', meditation: 'Un silencio más largo para contemplar cada misterio.' },
    pray: {
      opening: 'Oraciones iniciales', closing: 'Oraciones finales', decade: 'Decena {{n}} de 5', mystery: 'Misterio {{n}}', progress: '{{n}}% rezado', next: 'Oración siguiente', prev: 'Oración anterior', pause: 'Pausar', resume: 'Reanudar', restart: 'Reiniciar', exit: 'Salir', paused: 'En pausa', pausedInfo: 'Tu lugar queda guardado. Vuelve cuando quieras.', hideText: 'Ocultar el texto', showText: 'Mostrar el texto', expand: 'Ampliar la oración', collapse: 'Reducir la oración', fullscreen: 'Pantalla completa', listen: 'Escuchar', stop: 'Dejar de escuchar', auto: 'Avanzar automáticamente', intention: 'Este Rosario se ofrece por', continue: 'Continuar', fruit: 'Fruto del misterio', meditation: 'Meditación', reflect: 'Permanece en silencio', faith: 'Por el aumento de la fe', hope: 'Por el aumento de la esperanza', charity: 'Por el aumento de la caridad', jump: '¿Ir a esta cuenta?', move: 'Ir', stay: 'Quedarme aquí', hint: 'Pulsa la flecha arriba o espacio, desliza hacia arriba o toca la cuenta siguiente.', hintTouch: 'Desliza hacia arriba o toca la cuenta siguiente.', map: 'Vista del rosario', larger: 'Texto más grande', smaller: 'Texto más pequeño',
    },
    intentions: { title: 'Intenciones de oración', info: 'Se guardan en privado en este dispositivo.', placeholder: '¿Por quién o por qué quieres orar?', add: 'Añadir intención', edit: 'Editar', save: 'Guardar', cancel: 'Cancelar', confirmDelete: '¿Eliminar esta intención?', remove: 'Eliminar', empty: 'Escribe una intención para llevarla a tu próximo Rosario.', prayed: 'Rosarios ofrecidos: {{n}}' },
    journal: { title: 'Diario de oración', completed: 'Rosarios completados', streak: 'Días seguidos', calendar: 'Calendario de oración', history: 'Historial', empty: 'Aquí aparecerán tus Rosarios completados.', clear: 'Borrar historial', confirmClear: '¿Borrar todo el historial?', confirmDelete: '¿Eliminar este Rosario del diario?', off: 'El registro de oración está desactivado.', minutes: '{{n}} min', prevMonth: 'Mes anterior', nextMonth: 'Mes siguiente', prayedOn: 'Rezado', add: 'Añadir un Rosario', editEntry: 'Editar este Rosario', date: 'Fecha', what: 'Qué se rezó', full: 'Rosario completo', minutesField: 'Minutos (opcional)', note: 'Notas (opcional)' },
    google: {
      title: 'Guarda tu diario con Google', info: 'Tu diario y tus intenciones se guardan en tu propio Google Drive, para que los veas en tus otros dispositivos.', signIn: 'Iniciar sesión con Google', saved: 'Guardado en tu Google Drive', waiting: 'Algunos cambios aún no están en Google Drive.', sync: 'Guardar ahora', busy: 'Guardando', failed: 'No se pudo acceder a Google Drive. Tu diario sigue en este dispositivo.', signOut: 'Cerrar sesión', keep: 'Cerrar sesión y conservar el diario en este dispositivo', removeLocal: 'Cerrar sesión y quitarlo de este dispositivo', deleteCloud: 'Eliminar de Google Drive', confirmCloud: '¿Eliminar la copia de Google Drive? El diario de este dispositivo se conserva.',
    },
    settings: { language: 'Idioma', second: 'Segundo idioma junto a la oración', noSecond: 'Ninguno', design: 'Diseño del rosario', favorite: 'Marcar como favorito', unfavorite: 'Quitar de favoritos', place: 'Lugar de oración', theme: 'Apariencia', dark: 'Oscura', light: 'Clara', system: 'Dispositivo', textSize: 'Tamaño del texto', sound: 'Sonido', narration: 'Narración', music: 'Música de fondo', effects: 'Campanas y cuentas', volume: 'Volumen', speed: 'Velocidad de lectura', noVoice: 'Este dispositivo no tiene voz para este idioma. El modo guiado hará una pausa en cada oración.', quality: 'Calidad gráfica', auto: 'Automática', high: 'Alta', medium: 'Media', low: 'Baja', motion: 'Reducir movimiento', tracking: 'Llevar un diario de oración', reflect: 'Silencio en cada misterio', seconds: '{{n}} segundos', install: 'Instalar la aplicación', close: 'Cerrar', scripture: 'Escritura', credits: 'Fuentes y créditos', privacy: 'Política de privacidad', general: 'Oración' },
    materials: { wood: 'Madera de olivo', rosewood: 'Palo de rosa', onyx: 'Ónix negro', pearl: 'Blanco perla', crystal: 'Cristal', silver: 'Plata y oro' },
    places: { church: 'Iglesia a la luz de las velas', chapel: 'Capilla tranquila', table: 'Mesa de oración', cross: 'Cruz iluminada', sunrise: 'Amanecer', minimal: 'Sencillo' },
    complete: { peace: 'Que la paz de Cristo esté contigo.', saved: 'Tu Rosario se ha guardado en tu diario.', home: 'Volver al inicio', again: 'Rezar otro Rosario' },
  },
  prayers: {
    sign: { title: 'Señal de la Cruz', text: 'En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén.' },
    creed: { title: 'Credo de los Apóstoles', text: 'Creo en Dios, Padre todopoderoso, Creador del cielo y de la tierra.\nCreo en Jesucristo, su único Hijo, nuestro Señor, que fue concebido por obra y gracia del Espíritu Santo, nació de santa María Virgen, padeció bajo el poder de Poncio Pilato, fue crucificado, muerto y sepultado, descendió a los infiernos, al tercer día resucitó de entre los muertos, subió a los cielos y está sentado a la derecha de Dios, Padre todopoderoso. Desde allí ha de venir a juzgar a vivos y muertos.\nCreo en el Espíritu Santo, la santa Iglesia católica, la comunión de los santos, el perdón de los pecados, la resurrección de la carne y la vida eterna. Amén.' },
    ourFather: { title: 'Padre Nuestro', text: 'Padre nuestro, que estás en el cielo, santificado sea tu Nombre; venga a nosotros tu reino; hágase tu voluntad en la tierra como en el cielo.\nDanos hoy nuestro pan de cada día; perdona nuestras ofensas, como también nosotros perdonamos a los que nos ofenden; no nos dejes caer en la tentación, y líbranos del mal. Amén.' },
    hailMary: { title: 'Avemaría', text: 'Dios te salve, María, llena eres de gracia, el Señor es contigo. Bendita tú eres entre todas las mujeres, y bendito es el fruto de tu vientre, Jesús.\nSanta María, Madre de Dios, ruega por nosotros, pecadores, ahora y en la hora de nuestra muerte. Amén.' },
    gloryBe: { title: 'Gloria', text: 'Gloria al Padre, y al Hijo, y al Espíritu Santo.\nComo era en el principio, ahora y siempre, por los siglos de los siglos. Amén.' },
    fatima: { title: 'Oración de Fátima', text: 'Oh Jesús mío, perdona nuestros pecados, líbranos del fuego del infierno, lleva al cielo a todas las almas, especialmente a las más necesitadas de tu misericordia. Amén.' },
    salve: { title: 'La Salve', text: 'Dios te salve, Reina y Madre de misericordia, vida, dulzura y esperanza nuestra; Dios te salve. A ti llamamos los desterrados hijos de Eva; a ti suspiramos, gimiendo y llorando en este valle de lágrimas.\nEa, pues, Señora, abogada nuestra, vuelve a nosotros esos tus ojos misericordiosos; y después de este destierro, muéstranos a Jesús, fruto bendito de tu vientre. ¡Oh clementísima, oh piadosa, oh dulce Virgen María!' },
    concluding: { title: 'Oración final', text: '℣. Ruega por nosotros, Santa Madre de Dios,\n℟. para que seamos dignos de alcanzar las promesas de nuestro Señor Jesucristo.\nOremos. Oh Dios, cuyo Hijo unigénito, con su vida, muerte y resurrección, nos alcanzó el premio de la vida eterna: concédenos, a los que recordamos estos misterios del santo Rosario de la Virgen María, imitar lo que contienen y alcanzar lo que prometen. Por el mismo Jesucristo, nuestro Señor. Amén.' },
  },
  mysteries: {
    joyful: [
      ['La Encarnación del Hijo de Dios', 'Humildad', 'María escucha, se asombra y dice sí. Piensa dónde espera Dios hoy tu propio sí.'],
      ['La Visitación de Nuestra Señora a santa Isabel', 'Amor al prójimo', 'María va deprisa a servir a Isabel, llevando a Jesús consigo. Piensa en alguien que necesite tu presencia.'],
      ['El Nacimiento del Hijo de Dios', 'Pobreza de espíritu', 'El Señor de todo es recostado en un pesebre. Arrodíllate junto a los pastores y contempla su pequeñez.'],
      ['La Presentación de Jesús en el Templo', 'Obediencia', 'María y José ofrecen el Niño al Padre. Pon en las manos de Dios lo que más amas.'],
      ['El Niño Jesús perdido y hallado en el Templo', 'Alegría de encontrar a Jesús', 'Tras tres días de búsqueda, lo encuentran en la casa de su Padre. Cuando parezca lejano, no dejes de buscarlo.'],
    ],
    luminous: [
      ['El Bautismo de Jesús en el Jordán', 'Apertura al Espíritu Santo', 'El cielo se abre sobre las aguas y el Padre declara su amor. Recuerda que en el bautismo también tú fuiste llamado hijo amado.'],
      ['Las bodas de Caná', 'A Jesús por María', 'María ve lo que falta y lo lleva a su Hijo. Preséntale tus tinajas vacías y haz lo que él te diga.'],
      ['El anuncio del Reino de Dios', 'Conversión del corazón', 'Jesús nos llama a convertirnos y creer. Deja que te muestre qué dejar atrás y recibe su misericordia.'],
      ['La Transfiguración', 'Deseo de santidad', 'En el monte, su rostro brilla como el sol. Quédate un momento en esa luz antes de volver a lo cotidiano.'],
      ['La institución de la Eucaristía', 'Adoración', 'La noche en que iba a ser entregado, se dio como pan. Dale gracias por quedarse tan cerca de nosotros.'],
    ],
    sorrowful: [
      ['La oración de Jesús en el Huerto', 'Confianza en la voluntad de Dios', 'Solo en la noche, Jesús se abandona al Padre. Vela con él y confíale lo que temes.'],
      ['La flagelación del Señor', 'Pureza', 'Recibe los golpes en silencio. Piensa en quienes sufren en su cuerpo y pide un corazón limpio.'],
      ['La coronación de espinas', 'Valentía', 'Se burlan del Rey, y él no responde. Pide fuerza para ser fiel cuando no te comprendan.'],
      ['Jesús con la Cruz a cuestas', 'Paciencia', 'Cae, se levanta y sigue. Une tu carga a la suya y mira a quién puedes ayudar con su cruz.'],
      ['La crucifixión y muerte del Señor', 'Perseverancia', 'Con los brazos abiertos perdona y entrega su espíritu. Quédate con María al pie de la Cruz, en silencio.'],
    ],
    glorious: [
      ['La Resurrección del Señor', 'Fe', 'La piedra está corrida y el sepulcro vacío. Deja que Cristo resucitado entre en lo que en ti está cerrado.'],
      ['La Ascensión del Señor', 'Esperanza', 'Es elevado, pero promete estar siempre con nosotros. Levanta el corazón hacia la casa que nos prepara.'],
      ['La venida del Espíritu Santo', 'Amor de Dios', 'Reunidos en oración con María, los discípulos arden en su fuego. Pide al Espíritu el don que más necesitas.'],
      ['La Asunción de Nuestra Señora', 'Gracia de una santa muerte', 'María es llevada al cielo en cuerpo y alma. En ella vemos lo que Dios desea para cada uno.'],
      ['La Coronación de María Santísima', 'Confianza en la intercesión de María', 'La humilde sierva es coronada Reina del cielo. Confía a su cuidado de madre a todos los que amas.'],
    ],
  },
}
export default es

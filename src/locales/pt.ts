import type { LocalePack } from './types'

const pt: LocalePack = {
  name: 'Português',
  tag: 'pt',
  speech: ['pt-BR', 'pt-PT', 'pt'],
  bible: 'Bíblia Livre (CC BY 3.0)',
  ui: {
    app: 'Santo Rosário',
    tagline: 'Uma conta, uma oração de cada vez.',
    nav: { today: 'Hoje', intentions: 'Intenções', journal: 'Diário', rosary: 'Terço', settings: 'Ajustes' },
    sets: { joyful: 'Mistérios Gozosos', luminous: 'Mistérios Luminosos', sorrowful: 'Mistérios Dolorosos', glorious: 'Mistérios Gloriosos' },
    days: { joyful: 'Segunda-feira e sábado', luminous: 'Quinta-feira', sorrowful: 'Terça-feira e sexta-feira', glorious: 'Quarta-feira e domingo' },
    home: { todays: 'Mistérios de hoje', start: 'Começar o Terço', resume: 'Continuar o seu Terço', resumeAt: '{{where}}, {{percent}}% rezado', verse: 'Versículo do dia' },
    prepare: { title: 'Prepare-se para rezar', mysteries: 'Mistérios', recommended: 'Recomendados hoje', mode: 'Modo de rezar', decade: 'Qual dezena?', intention: 'Ofereço este Terço por', none: 'Sem intenção particular', begin: 'Começar', replaces: 'Isto substitui o Terço que está em andamento.' },
    modes: { traditional: 'Tradicional', guided: 'Guiado', silent: 'Silencioso', single: 'Uma dezena', meditation: 'Meditação' },
    modeInfo: { traditional: 'Passe de conta em conta no seu próprio ritmo.', guided: 'As orações são lidas em voz alta e as contas avançam sozinhas.', silent: 'Apenas o terço e as palavras. Sem som.', single: 'Reze uma dezena quando o tempo for curto.', meditation: 'Um silêncio mais longo para contemplar cada mistério.' },
    pray: {
      opening: 'Orações iniciais', closing: 'Orações finais', decade: 'Dezena {{n}} de 5', mystery: 'Mistério {{n}}', progress: '{{n}}% rezado', next: 'Próxima oração', prev: 'Oração anterior', pause: 'Pausar', resume: 'Retomar', restart: 'Recomeçar', exit: 'Sair', paused: 'Em pausa', pausedInfo: 'O seu lugar está guardado. Volte quando quiser.', hideText: 'Ocultar o texto', showText: 'Mostrar o texto', expand: 'Ampliar a oração', collapse: 'Reduzir a oração', fullscreen: 'Tela cheia', listen: 'Ouvir', stop: 'Parar de ouvir', auto: 'Avançar automaticamente', intention: 'Este Terço é oferecido por', continue: 'Continuar', fruit: 'Fruto do mistério', meditation: 'Meditação', reflect: 'Permaneça em silêncio', faith: 'Pelo aumento da fé', hope: 'Pelo aumento da esperança', charity: 'Pelo aumento da caridade', jump: 'Ir para esta conta?', move: 'Ir', stay: 'Ficar aqui', hint: 'Pressione a seta para cima ou espaço, deslize para cima ou toque na próxima conta.', hintTouch: 'Deslize para cima ou toque na próxima conta.', map: 'Visão do terço', larger: 'Texto maior', smaller: 'Texto menor',
    },
    intentions: { title: 'Intenções de oração', info: 'Guardadas em privado neste dispositivo.', placeholder: 'Por quem ou por que deseja rezar?', add: 'Adicionar intenção', edit: 'Editar', save: 'Salvar', cancel: 'Cancelar', confirmDelete: 'Excluir esta intenção?', remove: 'Excluir', empty: 'Escreva uma intenção para levar ao seu próximo Terço.', prayed: 'Terços oferecidos: {{n}}' },
    journal: { title: 'Diário de oração', completed: 'Terços concluídos', streak: 'Dias seguidos', calendar: 'Calendário de oração', history: 'Histórico', empty: 'Os seus Terços concluídos aparecerão aqui.', clear: 'Limpar histórico', confirmClear: 'Limpar todo o histórico?', confirmDelete: 'Excluir este Terço do diário?', off: 'O diário de oração está desativado.', minutes: '{{n}} min', prevMonth: 'Mês anterior', nextMonth: 'Próximo mês', prayedOn: 'Rezado', add: 'Adicionar um Terço', editEntry: 'Editar este Terço', date: 'Data', what: 'O que foi rezado', full: 'Terço completo', minutesField: 'Minutos (opcional)', note: 'Notas (opcional)' },
    google: {
      title: 'Salve o seu diário com o Google', info: 'O seu diário e as suas intenções são salvos no seu próprio Google Drive, para que os veja nos seus outros dispositivos.', signIn: 'Entrar com o Google', saved: 'Salvo no seu Google Drive', waiting: 'Algumas alterações ainda não estão no Google Drive.', sync: 'Salvar agora', busy: 'Salvando', failed: 'Não foi possível acessar o Google Drive. O seu diário continua neste dispositivo.', signOut: 'Sair', keep: 'Sair e manter o diário neste dispositivo', removeLocal: 'Sair e removê-lo deste dispositivo', deleteCloud: 'Excluir do Google Drive', confirmCloud: 'Excluir a cópia no Google Drive? O diário deste dispositivo permanece.',
    },
    settings: { language: 'Idioma', second: 'Segundo idioma ao lado da oração', noSecond: 'Nenhum', design: 'Modelo do terço', favorite: 'Marcar como favorito', unfavorite: 'Remover dos favoritos', place: 'Lugar de oração', theme: 'Aparência', dark: 'Escura', light: 'Clara', system: 'Dispositivo', textSize: 'Tamanho do texto', sound: 'Som', narration: 'Narração', music: 'Música de fundo', effects: 'Sinos e contas', volume: 'Volume', speed: 'Velocidade da leitura', noVoice: 'Este dispositivo não tem voz para este idioma. O modo guiado fará uma pausa em cada oração.', quality: 'Qualidade gráfica', auto: 'Automática', high: 'Alta', medium: 'Média', low: 'Baixa', motion: 'Reduzir movimento', tracking: 'Manter um diário de oração', reflect: 'Silêncio em cada mistério', seconds: '{{n}} segundos', install: 'Instalar o aplicativo', close: 'Fechar', scripture: 'Escritura', credits: 'Fontes e créditos', privacy: 'Política de privacidade', general: 'Oração' },
    materials: { wood: 'Madeira de oliveira', rosewood: 'Pau-rosa', onyx: 'Ônix negro', pearl: 'Branco pérola', crystal: 'Cristal', silver: 'Prata e ouro' },
    places: { church: 'Igreja à luz de velas', chapel: 'Capela tranquila', table: 'Mesa de oração', cross: 'Cruz iluminada', sunrise: 'Nascer do sol', minimal: 'Simples' },
    complete: { peace: 'Que a paz de Cristo esteja com você.', saved: 'O seu Terço foi guardado no diário.', home: 'Voltar ao início', again: 'Rezar outro Terço' },
  },
  prayers: {
    sign: { title: 'Sinal da Cruz', text: 'Em nome do Pai, e do Filho, e do Espírito Santo. Amém.' },
    creed: { title: 'Credo dos Apóstolos', text: 'Creio em Deus Pai todo-poderoso, Criador do céu e da terra;\ne em Jesus Cristo, seu único Filho, nosso Senhor; que foi concebido pelo poder do Espírito Santo; nasceu da Virgem Maria; padeceu sob Pôncio Pilatos, foi crucificado, morto e sepultado; desceu à mansão dos mortos; ressuscitou ao terceiro dia; subiu aos céus, está sentado à direita de Deus Pai todo-poderoso, donde há de vir a julgar os vivos e os mortos.\nCreio no Espírito Santo, na santa Igreja Católica, na comunhão dos santos, na remissão dos pecados, na ressurreição da carne, na vida eterna. Amém.' },
    ourFather: { title: 'Pai Nosso', text: 'Pai nosso que estais nos céus, santificado seja o vosso nome; venha a nós o vosso reino, seja feita a vossa vontade, assim na terra como no céu.\nO pão nosso de cada dia nos dai hoje; perdoai-nos as nossas ofensas, assim como nós perdoamos a quem nos tem ofendido; e não nos deixeis cair em tentação, mas livrai-nos do mal. Amém.' },
    hailMary: { title: 'Ave Maria', text: 'Ave Maria, cheia de graça, o Senhor é convosco; bendita sois vós entre as mulheres, e bendito é o fruto do vosso ventre, Jesus.\nSanta Maria, Mãe de Deus, rogai por nós, pecadores, agora e na hora da nossa morte. Amém.' },
    gloryBe: { title: 'Glória ao Pai', text: 'Glória ao Pai, e ao Filho, e ao Espírito Santo.\nComo era no princípio, agora e sempre, e por todos os séculos dos séculos. Amém.' },
    fatima: { title: 'Oração de Fátima', text: 'Ó meu Jesus, perdoai-nos, livrai-nos do fogo do inferno, levai as almas todas para o céu e socorrei principalmente as que mais precisarem da vossa misericórdia. Amém.' },
    salve: { title: 'Salve Rainha', text: 'Salve, Rainha, Mãe de misericórdia, vida, doçura e esperança nossa, salve! A vós bradamos, os degredados filhos de Eva; a vós suspiramos, gemendo e chorando neste vale de lágrimas.\nEia, pois, advogada nossa, esses vossos olhos misericordiosos a nós volvei; e depois deste desterro mostrai-nos Jesus, bendito fruto do vosso ventre. Ó clemente, ó piedosa, ó doce sempre Virgem Maria.' },
    concluding: { title: 'Oração final', text: '℣. Rogai por nós, santa Mãe de Deus,\n℟. para que sejamos dignos das promessas de Cristo.\nOremos. Ó Deus, cujo Filho unigênito, por sua vida, morte e ressurreição, nos obteve o prêmio da salvação eterna, concedei-nos, a nós que celebramos estes mistérios do santíssimo Rosário da bem-aventurada Virgem Maria, imitar o que contêm e alcançar o que prometem. Pelo mesmo Cristo, nosso Senhor. Amém.' },
  },
  mysteries: {
    joyful: [
      ['A Anunciação do Anjo a Nossa Senhora', 'Humildade', 'Maria escuta, admira-se e diz sim. Considere onde Deus espera hoje o seu próprio sim.'],
      ['A Visitação de Nossa Senhora a santa Isabel', 'Amor ao próximo', 'Maria vai depressa servir Isabel, levando Jesus consigo. Pense em alguém que precisa da sua presença.'],
      ['O Nascimento de Jesus', 'Pobreza de espírito', 'O Senhor de tudo é deitado numa manjedoura. Ajoelhe-se com os pastores diante da sua pequenez.'],
      ['A Apresentação de Jesus no Templo', 'Obediência', 'Maria e José oferecem o Menino ao Pai. Coloque nas mãos de Deus o que lhe é mais querido.'],
      ['O Encontro de Jesus no Templo', 'Alegria de encontrar Jesus', 'Depois de três dias de busca, encontram-no na casa do Pai. Quando ele parecer distante, não deixe de procurá-lo.'],
    ],
    luminous: [
      ['O Batismo de Jesus no Jordão', 'Abertura ao Espírito Santo', 'O céu se abre sobre as águas e o Pai declara o seu amor. Lembre-se de que no batismo também você foi chamado de amado.'],
      ['As Bodas de Caná', 'A Jesus por Maria', 'Maria percebe o que falta e o leva ao Filho. Apresente-lhe as suas talhas vazias e faça o que ele disser.'],
      ['O Anúncio do Reino de Deus', 'Conversão do coração', 'Jesus nos chama a converter-nos e a crer. Deixe que ele mostre o que abandonar e receba a sua misericórdia.'],
      ['A Transfiguração de Jesus', 'Desejo de santidade', 'No monte, o seu rosto brilha como o sol. Permaneça um momento nessa luz antes de voltar ao dia a dia.'],
      ['A Instituição da Eucaristia', 'Adoração', 'Na noite em que foi entregue, deu-se como pão. Agradeça-lhe por permanecer tão perto de nós.'],
    ],
    sorrowful: [
      ['A Agonia de Jesus no Horto', 'Confiança na vontade de Deus', 'Sozinho na noite, Jesus se abandona ao Pai. Vigie com ele e confie-lhe o que você teme.'],
      ['A Flagelação de Jesus', 'Pureza', 'Ele suporta os golpes em silêncio. Pense nos que sofrem no corpo e peça um coração puro.'],
      ['A Coroação de espinhos', 'Coragem', 'Zombam do Rei, e ele não responde. Peça força para permanecer fiel quando não o compreenderem.'],
      ['Jesus carrega a Cruz', 'Paciência', 'Cai, levanta-se e continua. Una o seu fardo ao dele e veja quem pode ajudar a carregar a cruz.'],
      ['A Crucifixão e Morte de Jesus', 'Perseverança', 'De braços abertos, perdoa e entrega o espírito. Fique com Maria ao pé da Cruz, em silêncio.'],
    ],
    glorious: [
      ['A Ressurreição de Jesus', 'Fé', 'A pedra foi removida e o túmulo está vazio. Deixe que o Ressuscitado entre no que em você está fechado.'],
      ['A Ascensão de Jesus ao Céu', 'Esperança', 'Ele é elevado, mas promete estar sempre conosco. Eleve o coração à casa que ele nos prepara.'],
      ['A Vinda do Espírito Santo', 'Amor de Deus', 'Reunidos em oração com Maria, os discípulos ardem no seu fogo. Peça ao Espírito o dom de que mais precisa.'],
      ['A Assunção de Nossa Senhora', 'Graça de uma santa morte', 'Maria é elevada ao céu em corpo e alma. Nela vemos o que Deus deseja para cada um de nós.'],
      ['A Coroação de Nossa Senhora', 'Confiança na intercessão de Maria', 'A humilde serva é coroada Rainha do céu. Confie ao seu cuidado de mãe todos os que você ama.'],
    ],
  },
}
export default pt

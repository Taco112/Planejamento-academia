/* Planejamento de Academia — Catálogo, Divisões e Animações SVG (Etapa 1) */

window.GYM_CATEGORIES = [
  'Peito',
  'Costas',
  'Ombros',
  'Bíceps',
  'Tríceps',
  'Antebraço',
  'Quadríceps',
  'Posterior de Coxa',
  'Glúteos',
  'Adutores',
  'Panturrilha',
  'Abdômen e Core',
  'Cardio'
];

window.GYM_DUP_META = {
  'peito-reto': {
    label: 'Peitoral médio — movimento de empurrar reto',
    suggestion: 'Considere manter apenas um supino reto e trocar o outro por um inclinado ou isolado (crucifixo / voador).'
  },
  'peito-inclinado': {
    label: 'Peitoral superior (clavicular) — empurrar inclinado',
    suggestion: 'Você já tem um composto para peitoral superior; combine com um reto ou um isolado (crucifixo / crossover).'
  },
  'peito-declinado': {
    label: 'Peitoral inferior — empurrar declinado',
    suggestion: 'Troque um deles por um supino reto, inclinado ou crossover.'
  },
  'peito-isolado-reto': {
    label: 'Peitoral médio — adução horizontal isolada',
    suggestion: 'Um isolado médio costuma bastar; se quiser mais volume de peito, varie o ângulo (superior ou inferior).'
  },
  'peito-isolado-inclinado': {
    label: 'Peitoral superior — adução isolada inclinada',
    suggestion: 'Mantenha só um isolado para a parte superior ou combine com um exercício composto.'
  },
  'peito-isolado-inferior': {
    label: 'Peitoral inferior — adução de cima para baixo',
    suggestion: 'Manter apenas um foco inferior evita redundância; priorize variar para médio ou superior.'
  },
  'costas-puxada-vertical': {
    label: 'Dorsal (largura) — puxada vertical',
    suggestion: 'Combine uma puxada vertical com uma remada horizontal (espessura) em vez de duas puxadas parecidas.'
  },
  'costas-remada-horizontal': {
    label: 'Meio das costas e dorsal (espessura) — remada horizontal',
    suggestion: 'Mantenha uma remada principal e combine com uma puxada vertical ou um exercício de extensão (pulldown).'
  },
  'costas-remada-unilateral': {
    label: 'Dorsal — remada unilateral',
    suggestion: 'Se já fizer remada com barra/cabo, avalie se realmente precisa de outra variação de remada no mesmo dia.'
  },
  'costas-extensao-ombro': {
    label: 'Dorsal — extensão de ombro (braços estendidos)',
    suggestion: 'Pulldown e pullover trabalham um padrão bem semelhante; escolha o que você sente melhor.'
  },
  'costas-lombar': {
    label: 'Eretores da espinha (lombar)',
    suggestion: 'A lombar já é exigida em agachamentos e remadas; um exercício isolado costuma ser suficiente.'
  },
  'ombro-desenvolvimento': {
    label: 'Deltoide anterior — desenvolvimento vertical',
    suggestion: 'Dois desenvolvimentos no mesmo treino geram fadiga parecida; troque um por elevação lateral ou crucifixo inverso.'
  },
  'ombro-lateral': {
    label: 'Deltoide lateral (largura dos ombros)',
    suggestion: 'Escolha uma variação (halteres, polia ou máquina) para focar melhor em progressão de carga.'
  },
  'ombro-frontal': {
    label: 'Deltoide anterior — elevação frontal',
    suggestion: 'Supinos e desenvolvimentos já recrutam bem a frente do ombro; uma variação isolada já basta.'
  },
  'ombro-posterior': {
    label: 'Deltoide posterior e manguito',
    suggestion: 'Crucifixo inverso e face pull são bem próximos; manter apenas um costuma equilibrar bem o treino.'
  },
  'trapezio-superior': {
    label: 'Trapézio superior',
    suggestion: 'Encolhimento isola bem o trapézio; não precisa repetir outro exercício idêntico.'
  },
  'biceps-geral': {
    label: 'Bíceps — flexão de cotovelo (pegada supinada)',
    suggestion: 'Troque uma rosca direta por uma variação neutra (martelo) ou com ombro estendido (inclinada / Scott).'
  },
  'biceps-neutro': {
    label: 'Braquial e braquiorradial (pegada neutra)',
    suggestion: 'Duas variações de martelo são quase idênticas; mantenha uma e combine com uma rosca supinada.'
  },
  'biceps-pico': {
    label: 'Bíceps — isolamento com cotovelo à frente (encurtado)',
    suggestion: 'Scott, concentrada e spider têm perfil parecido; combine com uma rosca inclinada para alongar mais.'
  },
  'biceps-alongado': {
    label: 'Bíceps cabeça longa — posição alongada',
    suggestion: 'Combine com uma rosca em pé ou Scott para estímulos diferentes.'
  },
  'triceps-polia-empurrao': {
    label: 'Tríceps cabeça lateral/medial — extensão para baixo',
    suggestion: 'Troque um deles por um exercício acima da cabeça (ex.: Tríceps francês) ou testa para focar melhor na cabeça longa.'
  },
  'triceps-overhead': {
    label: 'Tríceps cabeça longa — extensão acima da cabeça / testa',
    suggestion: 'Mantenha apenas uma extensão alongada e combine com um tríceps na polia (corda ou barra).'
  },
  'triceps-coice': {
    label: 'Tríceps — extensão horizontal (encurtamento)',
    suggestion: 'Combine com uma variação em polia para baixo ou acima da cabeça.'
  },
  'triceps-composto': {
    label: 'Tríceps — exercício multiarticular (empurrar)',
    suggestion: 'Em dias de peito/ombro, esse volume já é alto; troque um por um isolado de tríceps se quiser poupar os ombros.'
  },
  'antebraco-flexores': {
    label: 'Antebraço — flexores do punho',
    suggestion: 'Combine flexores com extensores ou trabalho de pegada.'
  },
  'antebraco-extensores': {
    label: 'Antebraço — extensores do punho',
    suggestion: 'Manter apenas um exercício de extensores costuma ser suficiente.'
  },
  'antebraco-pegada': {
    label: 'Antebraço — resistência de pegada',
    suggestion: 'Um único exercício de pegada estática/caminhada já resolve.'
  },
  'quad-composto': {
    label: 'Quadríceps — empurrão bilateral composto',
    suggestion: 'Vários agachamentos/presses pesados juntos cansam demais; combine um composto com cadeira extensora ou unilateral.'
  },
  'quad-unilateral': {
    label: 'Quadríceps e glúteos — padrão unilateral',
    suggestion: 'Búlgaro, afundo e avanço são muito semelhantes; escolha um para equilibrar o treino.'
  },
  'quad-isolado': {
    label: 'Quadríceps — extensão isolada de joelho',
    suggestion: 'Um exercício isolado já fecha bem o treino de quadríceps junto com um composto.'
  },
  'post-flexao-joelho': {
    label: 'Posterior de coxa — flexão de joelho',
    suggestion: 'Mesa, cadeira e flexora em pé fazem a mesma função articular; escolha uma (ou no máximo duas em dias separados) e combine com Stiff/RDL.'
  },
  'post-hinge': {
    label: 'Posterior de coxa e glúteos — extensão de quadril (alongamento)',
    suggestion: 'Stiff, RDL, terra e good morning sobrepõem muito na lombar e posterior; prefira só um por sessão e combine com flexora.'
  },
  'gluteo-extensao-ponte': {
    label: 'Glúteo máximo — extensão de quadril (ponte)',
    suggestion: 'Mantenha apenas uma elevação pélvica e combine com agachamento/afundo ou abdução.'
  },
  'gluteo-abducao': {
    label: 'Glúteo médio e mínimo — abdução de quadril',
    suggestion: 'Cadeira abdutora já isola muito bem essa região.'
  },
  'gluteo-coice': {
    label: 'Glúteo máximo — extensão isolada (coice)',
    suggestion: 'Glúteo na polia e coice na máquina são equivalentes; escolha o mais confortável.'
  },
  'gluteo-composto-unilateral': {
    label: 'Glúteos e quadríceps — agachamento/subida',
    suggestion: 'Combine com uma elevação pélvica ou abdução para variar o vetor de força.'
  },
  'adutores-geral': {
    label: 'Adutores do quadril (parte interna da coxa)',
    suggestion: 'Cadeira adutora e adução na polia trabalham a mesma função; escolha apenas uma.'
  },
  'panturrilha-gastrocnemio': {
    label: 'Panturrilha — gastrocnêmio (joelho estendido)',
    suggestion: 'Mantenha um exercício com joelho estendido e, se quiser completar, combine com panturrilha sentado (sóleo).'
  },
  'panturrilha-soleo': {
    label: 'Panturrilha — sóleo (joelho flexionado)',
    suggestion: 'Combine com uma panturrilha em pé para trabalhar toda a região.'
  },
  'core-supra': {
    label: 'Reto abdominal superior — flexão de tronco',
    suggestion: 'Dois abdominais supra repetem o mesmo movimento; combine com infra, oblíquos ou prancha.'
  },
  'core-infra': {
    label: 'Reto abdominal inferior — elevação de pernas/pelve',
    suggestion: 'Combine com supra ou estabilização (prancha).'
  },
  'core-obliquo': {
    label: 'Oblíquos — rotação e flexão lateral',
    suggestion: 'Escolha apenas uma variação rotacional por sessão.'
  },
  'core-isometria': {
    label: 'Core — estabilização isométrica',
    suggestion: 'Combine uma isometria com um movimento dinâmico de flexão se quiser mais estímulo.'
  },
  'core-anti-extensao': {
    label: 'Core — anti-extensão dinâmica',
    suggestion: 'Roda abdominal é bem exigente; não precisa repetir outro exercício idêntico.'
  },
  'cardio-baixo-impacto': {
    label: 'Cardio contínuo de baixo impacto',
    suggestion: 'Você pode manter só uma máquina de cardio ou alternar dias.'
  },
  'cardio-impacto': {
    label: 'Cardio de maior impacto (corrida / saltos)',
    suggestion: 'Fique atento ao impacto nas articulações se combinar dois no mesmo dia.'
  }
};

window.GYM_EXERCISES = [
  // Peito (14)
  { id: 'supino-reto-barra', name: 'Supino reto com barra', category: 'Peito', subArea: 'Peitoral médio (esternal)', dupGroup: 'peito-reto', muscles: ['Peito', 'Tríceps', 'Ombros'], anim: 'bench_flat', tip: 'Escápulas retraídas, pés firmes no chão e desça a barra até o meio do peito.', error: 'Abrir demais os cotovelos (90°) ou quicar a barra no tórax.' },
  { id: 'supino-reto-halteres', name: 'Supino reto com halteres', category: 'Peito', subArea: 'Peitoral médio (esternal)', dupGroup: 'peito-reto', muscles: ['Peito', 'Tríceps', 'Ombros'], anim: 'bench_flat', tip: 'Desça com os cotovelos a cerca de 45–60° do tronco para maior amplitude e conforto nos ombros.', error: 'Bater os halteres no topo perdendo a tensão no peito.' },
  { id: 'supino-inclinado-barra', name: 'Supino inclinado com barra', category: 'Peito', subArea: 'Peitoral superior (clavicular)', dupGroup: 'peito-inclinado', muscles: ['Peito', 'Ombros', 'Tríceps'], anim: 'bench_incline', tip: 'Banco em torno de 30°; desça a barra próximo à parte alta do peito (abaixo da clavícula).', error: 'Inclinar demais o banco (45°+) e jogar o esforço quase todo para os ombros.' },
  { id: 'supino-inclinado-halteres', name: 'Supino inclinado com halteres', category: 'Peito', subArea: 'Peitoral superior (clavicular)', dupGroup: 'peito-inclinado', muscles: ['Peito', 'Ombros', 'Tríceps'], anim: 'bench_incline', tip: 'Mantenha o peito estufado e controle a descida sem perder o alinhamento dos punhos.', error: 'Arquear o pescoço ou descer os cotovelos rápido demais.' },
  { id: 'supino-declinado-barra', name: 'Supino declinado com barra', category: 'Peito', subArea: 'Peitoral inferior (costal)', dupGroup: 'peito-declinado', muscles: ['Peito', 'Tríceps'], anim: 'bench_decline', tip: 'Prenda bem as pernas no apoio e controle o trajeto até a porção inferior do peito.', error: 'Perder o controle na descida ou estender os cotovelos com tranco.' },
  { id: 'supino-maquina', name: 'Supino na máquina (Chest Press)', category: 'Peito', subArea: 'Peitoral médio (esternal)', dupGroup: 'peito-reto', muscles: ['Peito', 'Tríceps', 'Ombros'], anim: 'bench_flat', tip: 'Ajuste o banco para que as pegadas fiquem na linha do meio do peito e mantenha as costas apoiadas.', error: 'Desencostar os ombros do encosto ao empurrar.' },
  { id: 'crucifixo-reto-halteres', name: 'Crucifixo reto com halteres', category: 'Peito', subArea: 'Peitoral médio — isolado', dupGroup: 'peito-isolado-reto', muscles: ['Peito'], anim: 'fly_flat', tip: 'Mantenha uma leve flexão fixa nos cotovelos e abra os braços até sentir alongar o peitoral.', error: 'Transformar o movimento em supino ou descer abaixo do conforto do ombro.' },
  { id: 'crucifixo-inclinado-halteres', name: 'Crucifixo inclinado com halteres', category: 'Peito', subArea: 'Peitoral superior — isolado', dupGroup: 'peito-isolado-inclinado', muscles: ['Peito'], anim: 'fly_flat', tip: 'Banco a ~30°, cotovelos semiflexionados e feche os halteres acima da linha superior do peito.', error: 'Usar carga excessiva e perder a curvatura estável dos braços.' },
  { id: 'voador-peck-deck', name: 'Voador / Peck Deck', category: 'Peito', subArea: 'Peitoral médio — isolado', dupGroup: 'peito-isolado-reto', muscles: ['Peito'], anim: 'peck_deck', tip: 'Mantenha ombros baixos e encostados, fechando os braços até aproximar as mãos à frente.', error: 'Encolher os ombros para cima ou bater as placas no retorno.' },
  { id: 'crossover-polia-alta', name: 'Crossover polia alta', category: 'Peito', subArea: 'Peitoral inferior — isolado', dupGroup: 'peito-isolado-inferior', muscles: ['Peito'], anim: 'crossover', tip: 'Polias altas; incline levemente o tronco à frente e junte as mãos na altura do quadril/abdômen.', error: 'Dar impulso com a lombar ou deixar as polias puxarem os ombros para trás.' },
  { id: 'crossover-polia-media', name: 'Crossover polia média', category: 'Peito', subArea: 'Peitoral médio — isolado', dupGroup: 'peito-isolado-reto', muscles: ['Peito'], anim: 'crossover', tip: 'Polias na altura do peito; avance um passo para manter tensão contínua do início ao fim.', error: 'Dobrar e estender os cotovelos durante a execução.' },
  { id: 'crossover-polia-baixa', name: 'Crossover polia baixa', category: 'Peito', subArea: 'Peitoral superior — isolado', dupGroup: 'peito-isolado-inclinado', muscles: ['Peito', 'Ombros'], anim: 'crossover', tip: 'Puxe de baixo para cima juntando as mãos próximo à altura dos ombros/queixo.', error: 'Jogar o tronco para trás para roubar na subida.' },
  { id: 'flexao-braco', name: 'Flexão de braço', category: 'Peito', subArea: 'Peitoral médio (esternal)', dupGroup: 'peito-reto', muscles: ['Peito', 'Tríceps', 'Ombros', 'Core'], anim: 'pushup', tip: 'Corpo em prancha rígida, abdômen firme e cotovelos a ~45° durante a descida.', error: 'Deixar o quadril cair ou empinar demais.' },
  { id: 'paralelas-peito', name: 'Paralelas (foco peito)', category: 'Peito', subArea: 'Peitoral inferior (costal)', dupGroup: 'peito-declinado', muscles: ['Peito', 'Tríceps', 'Ombros'], anim: 'dip', tip: 'Incline o tronco ligeiramente à frente e abra um pouco os cotovelos para enfatizar o peitoral.', error: 'Descer além do confortável para a articulação do ombro.' },

  // Costas (15)
  { id: 'puxada-frontal-aberta', name: 'Puxada frontal aberta', category: 'Costas', subArea: 'Dorsal — largura (vertical)', dupGroup: 'costas-puxada-vertical', muscles: ['Costas', 'Bíceps'], anim: 'lat_pulldown', tip: 'Puxe a barra na direção do peito alto trazendo os cotovelos para baixo e mantendo o peito erguido.', error: 'Balançar demais o tronco para trás ou puxar atrás da nuca.' },
  { id: 'puxada-frontal-fechada', name: 'Puxada frontal fechada / neutra', category: 'Costas', subArea: 'Dorsal — largura (vertical)', dupGroup: 'costas-puxada-vertical', muscles: ['Costas', 'Bíceps'], anim: 'lat_pulldown', tip: 'Mantenha o tronco firme e puxe os cotovelos rente às costelas até a parte alta do tórax.', error: 'Puxar só com os braços sem iniciar o movimento retraindo as escápulas.' },
  { id: 'puxada-triangulo', name: 'Puxada triângulo', category: 'Costas', subArea: 'Dorsal — largura (vertical)', dupGroup: 'costas-puxada-vertical', muscles: ['Costas', 'Bíceps'], anim: 'lat_pulldown', tip: 'Alongue bem as escápulas no topo e puxe o triângulo até próximo ao esterno.', error: 'Usar impulso excessivo da lombar.' },
  { id: 'barra-fixa-pronada', name: 'Barra fixa pronada', category: 'Costas', subArea: 'Dorsal — largura (vertical)', dupGroup: 'costas-puxada-vertical', muscles: ['Costas', 'Bíceps', 'Core'], anim: 'pullup', tip: 'Inicie deprimindo os ombros e suba levando o peito em direção à barra.', error: 'Balançar as pernas (kipping) ou fazer apenas meia amplitude.' },
  { id: 'barra-fixa-supinada', name: 'Barra fixa supinada', category: 'Costas', subArea: 'Dorsal — largura (vertical)', dupGroup: 'costas-puxada-vertical', muscles: ['Costas', 'Bíceps', 'Core'], anim: 'pullup', tip: 'Palmas voltadas para você; controle tanto a subida quanto a descida completa.', error: 'Encolher os ombros no topo sem ativar a dorsal.' },
  { id: 'remada-curvada-barra', name: 'Remada curvada com barra', category: 'Costas', subArea: 'Dorsal e meio das costas (espessura)', dupGroup: 'costas-remada-horizontal', muscles: ['Costas', 'Bíceps', 'Core'], anim: 'row_bent', tip: 'Coluna neutra, tronco inclinado ~45° e puxe a barra em direção ao umbigo/abdômen inferior.', error: 'Arredondar a lombar ou subir o tronco a cada repetição.' },
  { id: 'remada-curvada-supinada', name: 'Remada curvada supinada', category: 'Costas', subArea: 'Dorsal e meio das costas (espessura)', dupGroup: 'costas-remada-horizontal', muscles: ['Costas', 'Bíceps', 'Core'], anim: 'row_bent', tip: 'Pegada supinada favorece cotovelos mais fechados; foque em esmagar as escápulas atrás.', error: 'Desestabilizar a coluna ou usar carga acima da técnica.' },
  { id: 'remada-unilateral-serrote', name: 'Remada unilateral (Serrote)', category: 'Costas', subArea: 'Dorsal unilateral (espessura)', dupGroup: 'costas-remada-unilateral', muscles: ['Costas', 'Bíceps'], anim: 'row_single', tip: 'Apoie bem joelho e mão no banco e puxe o halter em arco em direção ao quadril.', error: 'Girar o tronco para ajudar a subir o peso.' },
  { id: 'remada-baixa-triangulo', name: 'Remada baixa no cabo (triângulo)', category: 'Costas', subArea: 'Dorsal e meio das costas (espessura)', dupGroup: 'costas-remada-horizontal', muscles: ['Costas', 'Bíceps'], anim: 'row_seated', tip: 'Mantenha o tronco ereto, puxe até o abdômen e retraia as escápulas no final.', error: 'Jogar o tronco para frente e para trás usando inércia.' },
  { id: 'remada-cavalinho', name: 'Remada cavalinho (barra T)', category: 'Costas', subArea: 'Dorsal e meio das costas (espessura)', dupGroup: 'costas-remada-horizontal', muscles: ['Costas', 'Bíceps', 'Core'], anim: 'row_bent', tip: 'Joelhos semiflexionados, peito aberto e puxe de forma controlada até encostar no abdômen.', error: 'Curvar as costas ao aumentar a carga.' },
  { id: 'remada-maquina', name: 'Remada na máquina articulada', category: 'Costas', subArea: 'Dorsal e meio das costas (espessura)', dupGroup: 'costas-remada-horizontal', muscles: ['Costas', 'Bíceps'], anim: 'row_seated', tip: 'Peito apoiado na almofada; puxe trazendo os cotovelos para trás e segure 1 segundo.', error: 'Desencostar o peito do apoio.' },
  { id: 'remada-alta-cabo', name: 'Remada alta no cabo', category: 'Costas', subArea: 'Trapézio e ombro lateral', dupGroup: 'trapezio-superior', muscles: ['Ombros', 'Costas'], anim: 'row_upright', tip: 'Suba guiando pelos cotovelos até a altura do peito/ombros mantendo os punhos neutros.', error: 'Passar demais da linha dos ombros gerando desconforto articular.' },
  { id: 'pulldown-corda', name: 'Pulldown com corda / braço reto', category: 'Costas', subArea: 'Dorsal — extensão de ombro', dupGroup: 'costas-extensao-ombro', muscles: ['Costas'], anim: 'pulldown_straight', tip: 'Braços quase estendidos; desça o cabo em arco até a coxa mantendo o abdômen firme.', error: 'Dobrar e estender os cotovelos transformando em tríceps corda.' },
  { id: 'pullover-halter', name: 'Pullover com halter', category: 'Costas', subArea: 'Dorsal — extensão de ombro', dupGroup: 'costas-extensao-ombro', muscles: ['Costas', 'Peito'], anim: 'pulldown_straight', tip: 'Alongue bem atrás da cabeça sem arquear demais a lombar e puxe de volta até a linha do peito.', error: 'Flexionar muito os cotovelos e perder o alongamento da dorsal.' },
  { id: 'hiperextensao-lombar', name: 'Hiperextensão lombar (Banco Romano)', category: 'Costas', subArea: 'Eretores da espinha (lombar)', dupGroup: 'costas-lombar', muscles: ['Costas', 'Glúteos', 'Posterior'], anim: 'back_ext', tip: 'Apoie a crista ilíaca livremente no banco; suba até alinhar o tronco com as pernas.', error: 'Hiperestender (jogar a coluna muito para trás) no topo.' },

  // Ombros (12)
  { id: 'desenvolvimento-halteres', name: 'Desenvolvimento com halteres', category: 'Ombros', subArea: 'Deltoide anterior', dupGroup: 'ombro-desenvolvimento', muscles: ['Ombros', 'Tríceps'], anim: 'ohp', tip: 'Cotovelos levemente à frente do corpo (plano escapular); empurre até quase estender.', error: 'Arquear demais a lombar para compensar a falta de mobilidade ou excesso de carga.' },
  { id: 'desenvolvimento-barra', name: 'Desenvolvimento com barra (Militar)', category: 'Ombros', subArea: 'Deltoide anterior', dupGroup: 'ombro-desenvolvimento', muscles: ['Ombros', 'Tríceps', 'Core'], anim: 'ohp', tip: 'Glúteos e abdômen travados; suba a barra em linha reta passando rente ao rosto.', error: 'Inclinar o corpo para trás transformando em supino inclinado.' },
  { id: 'desenvolvimento-maquina', name: 'Desenvolvimento na máquina', category: 'Ombros', subArea: 'Deltoide anterior', dupGroup: 'ombro-desenvolvimento', muscles: ['Ombros', 'Tríceps'], anim: 'ohp', tip: 'Costas totalmente apoiadas e pegada na linha das orelhas no início da subida.', error: 'Deixar os ombros subirem encolhidos no final.' },
  { id: 'desenvolvimento-arnold', name: 'Desenvolvimento Arnold', category: 'Ombros', subArea: 'Deltoide anterior e lateral', dupGroup: 'ombro-desenvolvimento', muscles: ['Ombros', 'Tríceps'], anim: 'ohp', tip: 'Comece com palmas voltadas para você e gire suavemente durante a subida acima da cabeça.', error: 'Girar com pressa ou usar carga que tire o controle da rotação.' },
  { id: 'elevacao-lateral-halteres', name: 'Elevação lateral com halteres', category: 'Ombros', subArea: 'Deltoide lateral', dupGroup: 'ombro-lateral', muscles: ['Ombros'], anim: 'lat_raise', tip: 'Eleve os braços levemente à frente do tronco até a altura dos ombros, cotovelos macios.', error: 'Usar impulso do quadril ou levantar as mãos mais alto que os cotovelos.' },
  { id: 'elevacao-lateral-polia', name: 'Elevação lateral na polia', category: 'Ombros', subArea: 'Deltoide lateral', dupGroup: 'ombro-lateral', muscles: ['Ombros'], anim: 'lat_raise', tip: 'Polia na altura do punho ou abaixo; mantém tensão já no início da subida.', error: 'Inclinar excessivamente o tronco para ajudar a puxar.' },
  { id: 'elevacao-lateral-maquina', name: 'Elevação lateral na máquina', category: 'Ombros', subArea: 'Deltoide lateral', dupGroup: 'ombro-lateral', muscles: ['Ombros'], anim: 'lat_raise', tip: 'Ajuste o eixo alinhado ao ombro e empurre com o cotovelo, relaxando a mão.', error: 'Encolher o trapézio no topo do movimento.' },
  { id: 'elevacao-frontal-halteres', name: 'Elevação frontal com halteres / anilha', category: 'Ombros', subArea: 'Deltoide anterior — isolado', dupGroup: 'ombro-frontal', muscles: ['Ombros'], anim: 'front_raise', tip: 'Suba até a altura dos olhos/ombros e desça em 2–3 segundos mantendo o tronco parado.', error: 'Balançar a lombar para jogar o peso para cima.' },
  { id: 'elevacao-frontal-polia', name: 'Elevação frontal na polia', category: 'Ombros', subArea: 'Deltoide anterior — isolado', dupGroup: 'ombro-frontal', muscles: ['Ombros'], anim: 'front_raise', tip: 'De costas para a polia baixa; mantenha os ombros baixos e o core travado.', error: 'Subir acima da linha dos ombros perdendo a tensão.' },
  { id: 'crucifixo-inverso', name: 'Crucifixo inverso (halteres / máquina)', category: 'Ombros', subArea: 'Deltoide posterior', dupGroup: 'ombro-posterior', muscles: ['Ombros', 'Costas'], anim: 'reverse_fly', tip: 'Foque em abrir os braços para os lados e um pouco para baixo, evitando encolher o pescoço.', error: 'Aproximar demais as escápulas usando apenas o trapézio e tirando o foco do ombro posterior.' },
  { id: 'face-pull', name: 'Face Pull na polia alta', category: 'Ombros', subArea: 'Deltoide posterior e manguito', dupGroup: 'ombro-posterior', muscles: ['Ombros', 'Costas'], anim: 'face_pull', tip: 'Puxe a corda em direção à testa/olhos fazendo rotação externa dos antebraços no final.', error: 'Puxar para o peito em vez da linha do rosto.' },
  { id: 'encolhimento-ombros', name: 'Encolhimento de ombros (halteres / barra)', category: 'Ombros', subArea: 'Trapézio superior', dupGroup: 'trapezio-superior', muscles: ['Costas', 'Ombros'], anim: 'shrug', tip: 'Eleve os ombros em linha reta em direção às orelhas, segure 1s no topo e desça devagar.', error: 'Girar os ombros em círculos durante a subida.' },

  // Bíceps (10)
  { id: 'rosca-direta-barra-reta', name: 'Rosca direta com barra reta', category: 'Bíceps', subArea: 'Bíceps — flexão supinada', dupGroup: 'biceps-geral', muscles: ['Bíceps'], anim: 'curl_stand', tip: 'Cotovelos junto ao corpo; suba sem balançar a lombar e desça até quase estender.', error: 'Jogar o tronco para trás para iniciar a subida.' },
  { id: 'rosca-direta-barra-w', name: 'Rosca direta com barra W', category: 'Bíceps', subArea: 'Bíceps — flexão supinada', dupGroup: 'biceps-geral', muscles: ['Bíceps'], anim: 'curl_stand', tip: 'A angulação da barra W alivia o punho; mantenha os cotovelos firmes ao lado das costelas.', error: 'Deixar os cotovelos dispararem muito para frente no início.' },
  { id: 'rosca-alternada-halteres', name: 'Rosca alternada com halteres', category: 'Bíceps', subArea: 'Bíceps — flexão supinada', dupGroup: 'biceps-geral', muscles: ['Bíceps'], anim: 'curl_stand', tip: 'Gire o punho (supinação) enquanto sobe e mantenha o ombro relaxado.', error: 'Alternar rápido demais usando embalo.' },
  { id: 'rosca-martelo-halteres', name: 'Rosca martelo com halteres', category: 'Bíceps', subArea: 'Braquial e braquiorradial', dupGroup: 'biceps-neutro', muscles: ['Bíceps', 'Antebraço'], anim: 'curl_stand', tip: 'Palmas voltadas uma para a outra durante todo o movimento; controle bem a descida.', error: 'Balançar o tronco ou abrir os cotovelos.' },
  { id: 'rosca-martelo-corda', name: 'Rosca martelo na polia (corda)', category: 'Bíceps', subArea: 'Braquial e braquiorradial', dupGroup: 'biceps-neutro', muscles: ['Bíceps', 'Antebraço'], anim: 'curl_stand', tip: 'Tensão constante no cabo; mantenha os punhos neutros e suba até contrair bem o bíceps.', error: 'Afastar-se demais ou apoiar o impulso no quadril.' },
  { id: 'rosca-concentrada', name: 'Rosca concentrada', category: 'Bíceps', subArea: 'Bíceps — cotovelo apoiado (pico)', dupGroup: 'biceps-pico', muscles: ['Bíceps'], anim: 'curl_scott', tip: 'Tríceps apoiado na parte interna da coxa; suba sem mover o ombro.', error: 'Rotacionar o tronco para ajudar o braço.' },
  { id: 'rosca-scott', name: 'Rosca Scott (barra W / máquina)', category: 'Bíceps', subArea: 'Bíceps — cotovelo à frente (pico)', dupGroup: 'biceps-pico', muscles: ['Bíceps'], anim: 'curl_scott', tip: 'Axilas bem encaixadas no apoio; desça devagar controlando o ponto de maior alongamento.', error: 'Despencar o peso na descida (risco no tendão do bíceps).' },
  { id: 'rosca-inclinada-halteres', name: 'Rosca inclinada no banco com halteres', category: 'Bíceps', subArea: 'Bíceps cabeça longa (alongado)', dupGroup: 'biceps-alongado', muscles: ['Bíceps'], anim: 'curl_incline', tip: 'Banco a ~45°; mantenha os cotovelos apontando para o chão atrás do tronco.', error: 'Puxar os cotovelos para a frente anulando o alongamento.' },
  { id: 'rosca-direta-polia', name: 'Rosca direta na polia baixa', category: 'Bíceps', subArea: 'Bíceps — flexão supinada', dupGroup: 'biceps-geral', muscles: ['Bíceps'], anim: 'curl_stand', tip: 'Mantenha tensão contínua até na parte mais baixa e pause brevemente na contração máxima.', error: 'Soltar a carga no retorno.' },
  { id: 'rosca-spider', name: 'Rosca Spider', category: 'Bíceps', subArea: 'Bíceps — cotovelo à frente (pico)', dupGroup: 'biceps-pico', muscles: ['Bíceps'], anim: 'curl_scott', tip: 'Peito apoiado no banco inclinado; braços pendurados na vertical para isolar a subida.', error: 'Tirar o peito do banco ao contrair.' },

  // Tríceps (10)
  { id: 'triceps-corda', name: 'Tríceps corda na polia', category: 'Tríceps', subArea: 'Cabeça lateral/medial (para baixo)', dupGroup: 'triceps-polia-empurrao', muscles: ['Tríceps'], anim: 'tri_pushdown', tip: 'Cotovelos colados ao tronco; estenda para baixo e afaste levemente as pontas da corda no final.', error: 'Deixar os cotovelos abrirem ou usarem os ombros para empurrar.' },
  { id: 'triceps-barra-reta', name: 'Tríceps barra reta na polia', category: 'Tríceps', subArea: 'Cabeça lateral/medial (para baixo)', dupGroup: 'triceps-polia-empurrao', muscles: ['Tríceps'], anim: 'tri_pushdown', tip: 'Tronco ligeiramente inclinado à frente, cotovelos fixos e extensão completa dos braços.', error: 'Subir a barra acima da altura do peito descansando a carga.' },
  { id: 'triceps-barra-v', name: 'Tríceps barra V na polia', category: 'Tríceps', subArea: 'Cabeça lateral/medial (para baixo)', dupGroup: 'triceps-polia-empurrao', muscles: ['Tríceps'], anim: 'tri_pushdown', tip: 'Pegada semineutra confortável para os punhos; mantenha os ombros estáveis.', error: 'Inclinar o corpo sobre a barra para ganhar alavanca.' },
  { id: 'triceps-testa', name: 'Tríceps testa (barra W / halteres)', category: 'Tríceps', subArea: 'Cabeça longa (alongado)', dupGroup: 'triceps-overhead', muscles: ['Tríceps'], anim: 'tri_skull', tip: 'Leve os braços ligeiramente inclinados para trás da linha do ombro e flexione só os cotovelos.', error: 'Abrir demais os cotovelos para os lados.' },
  { id: 'triceps-frances-halter', name: 'Tríceps francês com halter', category: 'Tríceps', subArea: 'Cabeça longa (acima da cabeça)', dupGroup: 'triceps-overhead', muscles: ['Tríceps'], anim: 'tri_overhead', tip: 'Cotovelos apontando para cima/frente; desça atrás da cabeça sentindo alongar o tríceps.', error: 'Arquear demais a lombar ou deixar os cotovelos abrirem muito.' },
  { id: 'triceps-frances-polia', name: 'Tríceps francês na polia', category: 'Tríceps', subArea: 'Cabeça longa (acima da cabeça)', dupGroup: 'triceps-overhead', muscles: ['Tríceps'], anim: 'tri_overhead', tip: 'De costas para a polia, passo à frente firme e estenda os antebraços acima da cabeça.', error: 'Balançar os ombros a cada repetição.' },
  { id: 'triceps-coice', name: 'Tríceps coice (halter / polia)', category: 'Tríceps', subArea: 'Tríceps — encurtamento horizontal', dupGroup: 'triceps-coice', muscles: ['Tríceps'], anim: 'tri_kickback', tip: 'Braço paralelo ao chão e fixo; estenda apenas o antebraço até travar por 1s.', error: 'Deixar o cotovelo cair durante o movimento.' },
  { id: 'mergulho-banco', name: 'Mergulho no banco', category: 'Tríceps', subArea: 'Tríceps — multiarticular', dupGroup: 'triceps-composto', muscles: ['Tríceps', 'Ombros', 'Peito'], anim: 'bench_dip', tip: 'Costas próximas à borda do banco e desça até ~90° nos cotovelos.', error: 'Descer demais colocando tensão excessiva na frente do ombro.' },
  { id: 'paralelas-triceps', name: 'Paralelas (foco tríceps)', category: 'Tríceps', subArea: 'Tríceps — multiarticular', dupGroup: 'triceps-composto', muscles: ['Tríceps', 'Peito', 'Ombros'], anim: 'dip', tip: 'Mantenha o tronco mais vertical e os cotovelos próximos ao corpo.', error: 'Abrir os cotovelos ou descer descontroladamente.' },
  { id: 'supino-fechado', name: 'Supino fechado', category: 'Tríceps', subArea: 'Tríceps — multiarticular', dupGroup: 'triceps-composto', muscles: ['Tríceps', 'Peito', 'Ombros'], anim: 'bench_flat', tip: 'Pegada aproximadamente na largura dos ombros, cotovelos rente às costelas.', error: 'Pegar fechado demais (junto demais) sobrecarregando os punhos.' },

  // Antebraço (5)
  { id: 'rosca-punho', name: 'Rosca punho (barra / halteres)', category: 'Antebraço', subArea: 'Flexores do punho', dupGroup: 'antebraco-flexores', muscles: ['Antebraço'], anim: 'wrist_curl', tip: 'Antebraços apoiados nas coxas ou banco com palmas para cima; deixe os dedos abrirem e feche subindo o punho.', error: 'Tirar o antebraço do apoio durante a subida.' },
  { id: 'rosca-punho-inversa', name: 'Rosca punho inversa', category: 'Antebraço', subArea: 'Extensores do punho', dupGroup: 'antebraco-extensores', muscles: ['Antebraço'], anim: 'wrist_curl', tip: 'Palmas para baixo, carga leve e amplitude controlada.', error: 'Usar peso alto e encurtar o movimento.' },
  { id: 'rosca-inversa-barra', name: 'Rosca inversa com barra', category: 'Antebraço', subArea: 'Braquiorradial e extensores', dupGroup: 'antebraco-extensores', muscles: ['Antebraço', 'Bíceps'], anim: 'curl_stand', tip: 'Pegada pronada (palmas para baixo); mantenha os punhos retos e cotovelos colados ao tronco.', error: 'Dobrar os punhos para baixo na subida.' },
  { id: 'farmers-walk', name: 'Caminhada do fazendeiro (Farmer’s Walk)', category: 'Antebraço', subArea: 'Força de pegada', dupGroup: 'antebraco-pegada', muscles: ['Antebraço', 'Costas', 'Core'], anim: 'farmer_walk', tip: 'Ombros para baixo e para trás, abdômen firme e passos controlados segurando halteres pesados.', error: 'Deixar os ombros rolarem para frente.' },
  { id: 'pegada-estatica', name: 'Pegada estática / Rolo de punho', category: 'Antebraço', subArea: 'Força de pegada', dupGroup: 'antebraco-pegada', muscles: ['Antebraço'], anim: 'farmer_walk', tip: 'Segure a carga firme pelo tempo estipulado mantendo postura ereta.', error: 'Tensionar o pescoço ou inclinar o tronco.' },

  // Quadríceps (11)
  { id: 'agachamento-livre', name: 'Agachamento livre com barra', category: 'Quadríceps', subArea: 'Quadríceps — composto bilateral', dupGroup: 'quad-composto', muscles: ['Quadríceps', 'Glúteos', 'Core'], anim: 'squat', tip: 'Pés na largura dos ombros, core firme e desça mantendo os joelhos alinhados à ponta dos pés.', error: 'Joelhos entrarem para dentro (valgo) ou perder a curvatura lombar no fundo.' },
  { id: 'agachamento-smith', name: 'Agachamento no Smith', category: 'Quadríceps', subArea: 'Quadríceps — composto bilateral', dupGroup: 'quad-composto', muscles: ['Quadríceps', 'Glúteos'], anim: 'squat', tip: 'Posicione os pés levemente à frente da barra para descer com coluna reta e confortável.', error: 'Colocar os pés longe demais e tensionar demais a lombar.' },
  { id: 'agachamento-hack', name: 'Agachamento Hack (Hack Machine)', category: 'Quadríceps', subArea: 'Quadríceps — composto bilateral', dupGroup: 'quad-composto', muscles: ['Quadríceps', 'Glúteos'], anim: 'hack_squat', tip: 'Costas e lombar sempre coladas no encosto; controle toda a descida sem tirar o quadril.', error: 'Desencostar a lombar/glúteo no fundo ou travar os joelhos com tranco no topo.' },
  { id: 'agachamento-bulgaro', name: 'Agachamento Búlgaro', category: 'Quadríceps', subArea: 'Quadríceps/glúteos — unilateral', dupGroup: 'quad-unilateral', muscles: ['Quadríceps', 'Glúteos'], anim: 'lunge', tip: 'Pé de trás apoiado no banco; desça controlando o alinhamento do joelho da frente.', error: 'Jogar todo o peso na perna de trás em vez da perna de apoio.' },
  { id: 'agachamento-goblet', name: 'Agachamento Goblet com halter', category: 'Quadríceps', subArea: 'Quadríceps — composto bilateral', dupGroup: 'quad-composto', muscles: ['Quadríceps', 'Glúteos', 'Core'], anim: 'squat', tip: 'Segure o halter próximo ao peito com cotovelos apontados para baixo e desça profundo.', error: 'Deixar o peso se afastar do corpo puxando o tronco para frente.' },
  { id: 'leg-press-45', name: 'Leg Press 45°', category: 'Quadríceps', subArea: 'Quadríceps — composto bilateral', dupGroup: 'quad-composto', muscles: ['Quadríceps', 'Glúteos'], anim: 'leg_press', tip: 'Lombar e quadril fixos no banco o tempo todo; desça até o limite da sua mobilidade.', error: 'Tirar o quadril do banco no fundo ou esticar completamente travando o joelho.' },
  { id: 'leg-press-horizontal', name: 'Leg Press horizontal', category: 'Quadríceps', subArea: 'Quadríceps — composto bilateral', dupGroup: 'quad-composto', muscles: ['Quadríceps', 'Glúteos'], anim: 'leg_press', tip: 'Empurre com toda a sola do pé mantendo o tronco bem estabilizado no encosto.', error: 'Deixar os calcanhares levantarem da plataforma.' },
  { id: 'cadeira-extensora', name: 'Cadeira extensora', category: 'Quadríceps', subArea: 'Quadríceps — isolado', dupGroup: 'quad-isolado', muscles: ['Quadríceps'], anim: 'leg_ext', tip: 'Alinhe o eixo da máquina ao joelho, segure 1s no topo estendido e desça devagar.', error: 'Chutar o peso usando impulso e desencostar o quadril.' },
  { id: 'afundo-passada', name: 'Afundo / Passada com halteres', category: 'Quadríceps', subArea: 'Quadríceps/glúteos — unilateral', dupGroup: 'quad-unilateral', muscles: ['Quadríceps', 'Glúteos'], anim: 'lunge', tip: 'Passos equilibrados na largura do quadril (como em trilhos) descendo o joelho traseiro próximo ao chão.', error: 'Alinhar um pé atrás do outro perdendo equilíbrio lateral.' },
  { id: 'avanco-smith', name: 'Avanço no Smith', category: 'Quadríceps', subArea: 'Quadríceps/glúteos — unilateral', dupGroup: 'quad-unilateral', muscles: ['Quadríceps', 'Glúteos'], anim: 'lunge', tip: 'Mantenha o tronco firme e empurre pelo calcanhar/meio do pé da frente.', error: 'Deixar o joelho avançar descontrolado ou entortar o quadril.' },
  { id: 'sissy-squat', name: 'Sissy Squat', category: 'Quadríceps', subArea: 'Quadríceps — alongamento isolado', dupGroup: 'quad-isolado', muscles: ['Quadríceps'], anim: 'hack_squat', tip: 'Quadril estendido em linha com o tronco enquanto os joelhos projetam para frente com controle.', error: 'Dobrar o quadril e transformar em agachamento comum ou sem apoio seguro.' },

  // Posterior de Coxa (7)
  { id: 'mesa-flexora', name: 'Mesa flexora', category: 'Posterior de Coxa', subArea: 'Isquiotibiais — flexão de joelho', dupGroup: 'post-flexao-joelho', muscles: ['Posterior'], anim: 'leg_curl_lying', tip: 'Pressione o quadril suavemente contra o banco enquanto dobra os joelhos trazendo o rolo.', error: 'Empinar o bumbum/lombar quando começa a cansar.' },
  { id: 'cadeira-flexora', name: 'Cadeira flexora', category: 'Posterior de Coxa', subArea: 'Isquiotibiais — flexão de joelho', dupGroup: 'post-flexao-joelho', muscles: ['Posterior'], anim: 'leg_curl_seated', tip: 'Alinhe o eixo no joelho, trave bem o apoio das coxas e controle o retorno completo.', error: 'Deixar o tronco levantar ou bater os pesos na volta.' },
  { id: 'flexora-em-pe', name: 'Flexora em pé unilateral', category: 'Posterior de Coxa', subArea: 'Isquiotibiais — flexão de joelho', dupGroup: 'post-flexao-joelho', muscles: ['Posterior'], anim: 'leg_curl_seated', tip: 'Apoie bem a coxa no almofadado e flexione o joelho sem empurrar o quadril para trás.', error: 'Balançar a perna com impulso.' },
  { id: 'stiff', name: 'Stiff com barra / halteres', category: 'Posterior de Coxa', subArea: 'Posterior — extensão de quadril', dupGroup: 'post-hinge', muscles: ['Posterior', 'Glúteos', 'Costas'], anim: 'hinge', tip: 'Joelhos quase estendidos (destravados); empurre o quadril para trás mantendo a barra rente às pernas.', error: 'Arredondar as costas ou afastar a barra do corpo.' },
  { id: 'rdl', name: 'Levantamento terra romeno (RDL)', category: 'Posterior de Coxa', subArea: 'Posterior — extensão de quadril', dupGroup: 'post-hinge', muscles: ['Posterior', 'Glúteos', 'Costas'], anim: 'hinge', tip: 'Leve flexão fixa nos joelhos; pare a descida assim que o quadril deixar de ir para trás.', error: 'Agachar demais no fundo ou perder a neutralidade da coluna.' },
  { id: 'terra-convencional', name: 'Levantamento terra convencional', category: 'Posterior de Coxa', subArea: 'Cadeia posterior completa', dupGroup: 'post-hinge', muscles: ['Posterior', 'Glúteos', 'Costas', 'Quadríceps'], anim: 'hinge', tip: 'Barra rente à canela, peito alto, retire a folga da barra e empurre o chão com as pernas.', error: 'Puxar com a lombar curvada logo na saída do chão.' },
  { id: 'good-morning', name: 'Good Morning', category: 'Posterior de Coxa', subArea: 'Posterior e lombar — dobradiça', dupGroup: 'post-hinge', muscles: ['Posterior', 'Glúteos', 'Costas'], anim: 'hinge', tip: 'Carga leve a moderada; concentre-se em empurrar o quadril para trás mantendo a coluna reta.', error: 'Descer com as costas arredondadas.' },

  // Glúteos (7)
  { id: 'elevacao-pelvica-barra', name: 'Elevação pélvica (Hip Thrust) com barra', category: 'Glúteos', subArea: 'Glúteo máximo — ponte', dupGroup: 'gluteo-extensao-ponte', muscles: ['Glúteos', 'Posterior'], anim: 'hip_thrust', tip: 'Apoie a parte inferior das escápulas no banco, queixo levemente para baixo e suba contraindo o glúteo.', error: 'Hiperestender a lombar no topo em vez de fazer retroversão pélvica.' },
  { id: 'elevacao-pelvica-maquina', name: 'Elevação pélvica na máquina', category: 'Glúteos', subArea: 'Glúteo máximo — ponte', dupGroup: 'gluteo-extensao-ponte', muscles: ['Glúteos', 'Posterior'], anim: 'hip_thrust', tip: 'Pés firmes formando ~90° nos joelhos no topo; segure 1–2s em contração máxima.', error: 'Colocar os pés longe demais (joga tudo para o posterior).' },
  { id: 'cadeira-abdutora', name: 'Cadeira abdutora', category: 'Glúteos', subArea: 'Glúteo médio/mínimo — abdução', dupGroup: 'gluteo-abducao', muscles: ['Glúteos'], anim: 'abduction', tip: 'Abra com controle e evite despencar as pernas de volta no fechamento.', error: 'Usar impulso balançando o tronco.' },
  { id: 'gluteo-polia', name: 'Glúteo na polia (extensão / coice)', category: 'Glúteos', subArea: 'Glúteo máximo — coice isolado', dupGroup: 'gluteo-coice', muscles: ['Glúteos'], anim: 'glute_kick', tip: 'Abdômen firme e coluna parada; empurre o pé para trás e ligeiramente para fora.', error: 'Arquear a lombar para jogar a perna mais alto.' },
  { id: 'gluteo-maquina', name: 'Coice na máquina (Glute Kickback)', category: 'Glúteos', subArea: 'Glúteo máximo — coice isolado', dupGroup: 'gluteo-coice', muscles: ['Glúteos'], anim: 'glute_kick', tip: 'Empurre com o calcanhar controlando toda a volta até a posição inicial.', error: 'Soltar a carga bruscamente no retorno.' },
  { id: 'step-up', name: 'Step-up no banco com halteres', category: 'Glúteos', subArea: 'Glúteo e quadríceps — unilateral', dupGroup: 'gluteo-composto-unilateral', muscles: ['Glúteos', 'Quadríceps'], anim: 'lunge', tip: 'Suba empurrando com a perna apoiada no banco e desça devagar sem se jogar.', error: 'Impulsionar com a perna de baixo.' },
  { id: 'agachamento-sumo', name: 'Agachamento sumô', category: 'Glúteos', subArea: 'Glúteos, adutores e quadríceps', dupGroup: 'quad-composto', muscles: ['Glúteos', 'Quadríceps', 'Adutores'], anim: 'squat', tip: 'Base mais aberta e pés apontados ~30–45° para fora; joelhos acompanham a direção dos pés.', error: 'Deixar os joelhos caírem para dentro na subida.' },

  // Adutores (2)
  { id: 'cadeira-adutora', name: 'Cadeira adutora', category: 'Adutores', subArea: 'Adutores do quadril', dupGroup: 'adutores-geral', muscles: ['Adutores'], anim: 'adduction', tip: 'Comece com boa amplitude confortável e feche as pernas sem dar tranco.', error: 'Abrir demais além da mobilidade ou soltar rápido no retorno.' },
  { id: 'aducao-polia', name: 'Adução de quadril na polia', category: 'Adutores', subArea: 'Adutores do quadril', dupGroup: 'adutores-geral', muscles: ['Adutores'], anim: 'adduction', tip: 'De lado para a polia baixa; cruze a perna devagar na frente da perna de apoio.', error: 'Inclinar o tronco para compensar o peso.' },

  // Panturrilha (4)
  { id: 'panturrilha-em-pe', name: 'Panturrilha em pé na máquina', category: 'Panturrilha', subArea: 'Gastrocnêmio (joelho estendido)', dupGroup: 'panturrilha-gastrocnemio', muscles: ['Panturrilha'], anim: 'calf_stand', tip: 'Alongue bem no fundo por 1s e suba o máximo possível na ponta dos pés.', error: 'Fazer movimentos curtinhos quicando no elástico do tendão.' },
  { id: 'panturrilha-sentado', name: 'Panturrilha sentado (Sóleo)', category: 'Panturrilha', subArea: 'Sóleo (joelho flexionado)', dupGroup: 'panturrilha-soleo', muscles: ['Panturrilha'], anim: 'calf_seated', tip: 'Amplitude completa com pausa no fundo e no topo para realmente estimular o sóleo.', error: 'Quicar rapidamente sem controlar a descida.' },
  { id: 'panturrilha-leg-press', name: 'Panturrilha no Leg Press 45°', category: 'Panturrilha', subArea: 'Gastrocnêmio (joelho estendido)', dupGroup: 'panturrilha-gastrocnemio', muscles: ['Panturrilha'], anim: 'calf_stand', tip: 'Apenas a ponta dos pés na borda inferior; joelhos levemente destravados.', error: 'Dobrar e estender os joelhos para ajudar a empurrar.' },
  { id: 'panturrilha-smith', name: 'Panturrilha no Smith / unilateral', category: 'Panturrilha', subArea: 'Gastrocnêmio (joelho estendido)', dupGroup: 'panturrilha-gastrocnemio', muscles: ['Panturrilha'], anim: 'calf_stand', tip: 'Use um degrau/step firme para ter boa descida e suba devagar.', error: 'Perder o equilíbrio na lateral do pé.' },

  // Abdômen e Core (9)
  { id: 'abdominal-supra', name: 'Abdominal supra (chão / colchonete)', category: 'Abdômen e Core', subArea: 'Reto abdominal superior', dupGroup: 'core-supra', muscles: ['Core'], anim: 'crunch', tip: 'Enrole a coluna aproximando as costelas do quadril; mãos leves atrás da cabeça.', error: 'Puxar o pescoço com os braços.' },
  { id: 'abdominal-polia', name: 'Abdominal na polia (Crunch)', category: 'Abdômen e Core', subArea: 'Reto abdominal superior', dupGroup: 'core-supra', muscles: ['Core'], anim: 'crunch', tip: 'Ajoelhado, mantenha o quadril fixo e flexione apenas o tronco curvando a coluna.', error: 'Sentar para trás nos calcanhares usando o peso do corpo.' },
  { id: 'abdominal-maquina', name: 'Abdominal na máquina', category: 'Abdômen e Core', subArea: 'Reto abdominal superior', dupGroup: 'core-supra', muscles: ['Core'], anim: 'crunch', tip: 'Solte o ar enquanto flexiona o tronco e controle o retorno sem soltar a placa.', error: 'Puxar com os braços em vez de contrair o abdômen.' },
  { id: 'abdominal-infra', name: 'Abdominal infra / elevação de pernas', category: 'Abdômen e Core', subArea: 'Reto abdominal inferior', dupGroup: 'core-infra', muscles: ['Core'], anim: 'leg_raise', tip: 'Tire ligeiramente o quadril do apoio no topo para realmente contrair o abdômen.', error: 'Deixar a lombar arquear longe do chão na descida.' },
  { id: 'abdominal-bicicleta', name: 'Abdominal bicicleta / oblíquo', category: 'Abdômen e Core', subArea: 'Oblíquos — rotação', dupGroup: 'core-obliquo', muscles: ['Core'], anim: 'russian_twist', tip: 'Leve o ombro (não só o cotovelo) em direção ao joelho oposto em ritmo controlado.', error: 'Pedalar rápido demais sem rotação real do tronco.' },
  { id: 'prancha-isometrica', name: 'Prancha isométrica', category: 'Abdômen e Core', subArea: 'Core — estabilidade isométrica', dupGroup: 'core-isometria', muscles: ['Core'], anim: 'plank', tip: 'Corpo reto da cabeça aos calcanhares; contraia glúteos e abdômen empurrando o chão.', error: 'Deixar a lombar afundar ou subir demais o quadril.' },
  { id: 'prancha-lateral', name: 'Prancha lateral', category: 'Abdômen e Core', subArea: 'Oblíquos — estabilidade lateral', dupGroup: 'core-isometria', muscles: ['Core'], anim: 'side_plank', tip: 'Cotovelo alinhado sob o ombro e quadril erguido formando linha reta lateral.', error: 'Deixar o quadril cair ou girar o tronco para frente.' },
  { id: 'roda-abdominal', name: 'Roda abdominal (Ab Wheel)', category: 'Abdômen e Core', subArea: 'Core — anti-extensão dinâmica', dupGroup: 'core-anti-extensao', muscles: ['Core'], anim: 'ab_wheel', tip: 'Mantenha o quadril em leve retroversão (glúteo contraído) e vá só até onde a lombar se mantém firme.', error: 'Deixar a lombar curvar ao estender os braços.' },
  { id: 'russian-twist', name: 'Russian Twist (Giro russo)', category: 'Abdômen e Core', subArea: 'Oblíquos — rotação', dupGroup: 'core-obliquo', muscles: ['Core'], anim: 'russian_twist', tip: 'Tronco firme levemente inclinado; gire os ombros de um lado ao outro com controle.', error: 'Movimentar só os braços deixando o tronco parado.' },

  // Cardio (6)
  { id: 'esteira', name: 'Esteira (caminhada / corrida)', category: 'Cardio', subArea: 'Cardio aeróbico com impacto', dupGroup: 'cardio-impacto', muscles: ['Cardio'], anim: 'cardio_run', tip: 'Postura ereta, olhar à frente e evite segurar nas laterais quando usar inclinação.', error: 'Apoiar o peso nos corrimãos diminuindo o esforço real.' },
  { id: 'bicicleta-ergometrica', name: 'Bicicleta ergométrica', category: 'Cardio', subArea: 'Cardio contínuo — baixo impacto', dupGroup: 'cardio-baixo-impacto', muscles: ['Cardio'], anim: 'cardio_bike', tip: 'Ajuste o banco para que o joelho fique levemente dobrado no ponto mais baixo do pedal.', error: 'Selim baixo demais sobrecarregando a frente do joelho.' },
  { id: 'eliptico', name: 'Elíptico / Transport', category: 'Cardio', subArea: 'Cardio contínuo — baixo impacto', dupGroup: 'cardio-baixo-impacto', muscles: ['Cardio'], anim: 'cardio_step', tip: 'Mantenha toda a sola dos pés apoiada e use os braços de forma fluida junto ao tronco.', error: 'Inclinar demais o peito sobre o painel.' },
  { id: 'escada', name: 'Escada (StairMaster)', category: 'Cardio', subArea: 'Cardio contínuo — subida', dupGroup: 'cardio-baixo-impacto', muscles: ['Cardio', 'Glúteos', 'Quadríceps'], anim: 'cardio_step', tip: 'Passadas firmes usando a sola toda, tronco levemente inclinado sem apoiar o peso nos braços.', error: 'Pendurar-se no aparelho descarregando a força nos ombros.' },
  { id: 'remo-ergometrico', name: 'Remo ergométrico', category: 'Cardio', subArea: 'Cardio completo — baixo impacto', dupGroup: 'cardio-baixo-impacto', muscles: ['Cardio', 'Costas'], anim: 'cardio_row', tip: 'Sequência: pernas empurram → tronco inclina → braços puxam. Volte na ordem inversa.', error: 'Puxar com os braços antes de estender as pernas.' },
  { id: 'pular-corda', name: 'Pular corda', category: 'Cardio', subArea: 'Cardio aeróbico com impacto', dupGroup: 'cardio-impacto', muscles: ['Cardio', 'Panturrilha'], anim: 'cardio_rope', tip: 'Saltos curtos na ponta dos pés, cotovelos próximos e giro feito principalmente pelos punhos.', error: 'Saltar alto demais ou abrir muito os braços.' }
];

window.GYM_SPLITS = [
  {
    id: 'full-body',
    name: 'Full Body (Corpo inteiro)',
    freq: '2x a 3x / sem.',
    level: 'Iniciante / Agenda corrida',
    summary: 'Treina todos os grandes grupos em cada sessão com menor volume diário. Sempre intercale com dias de descanso.',
    pattern: [0, null, 0, null, 0, null, null],
    exampleLabels: ['Full Body', 'Descanso', 'Full Body', 'Descanso', 'Full Body', 'Descanso', 'Descanso']
  },
  {
    id: 'ab',
    name: 'AB — Superior / Inferior (Upper/Lower)',
    freq: '4x / sem.',
    level: 'Iniciante a intermediário',
    summary: 'Divide em A (superiores) e B (inferiores), gerando ~72h de recuperação entre sessões iguais e ótima frequência semanal.',
    pattern: [0, 1, null, 0, 1, null, null],
    exampleLabels: ['Treino A (Sup.)', 'Treino B (Inf.)', 'Descanso', 'Treino A (Sup.)', 'Treino B (Inf.)', 'Descanso', 'Descanso']
  },
  {
    id: 'abc-3',
    name: 'ABC — Push / Pull / Legs (1x)',
    freq: '3x / sem.',
    level: 'Iniciante a intermediário',
    summary: 'A = empurrar (peito, ombro, tríceps), B = puxar (costas, bíceps), C = pernas. Ótimo para treinar dia sim, dia não.',
    pattern: [0, null, 1, null, 2, null, null],
    exampleLabels: ['A (Empurrar)', 'Descanso', 'B (Puxar)', 'Descanso', 'C (Pernas)', 'Descanso', 'Descanso']
  },
  {
    id: 'abc-6',
    name: 'ABC 2x — Push / Pull / Legs (6x)',
    freq: '6x / sem.',
    level: 'Intermediário a avançado',
    summary: 'Repete o ciclo ABC duas vezes com 1 dia de descanso total (ex.: domingo). Exige bom sono e volume controlado por sessão.',
    pattern: [0, 1, 2, 0, 1, 2, null],
    exampleLabels: ['A', 'B', 'C', 'A', 'B', 'C', 'Descanso']
  },
  {
    id: 'abcd',
    name: 'ABCD (4 dias)',
    freq: '4x / sem.',
    level: 'Intermediário',
    summary: 'Permite dedicar um dia a cada bloco (ex.: Peito/Tríceps, Costas/Bíceps, Pernas, Ombros/Core) com descanso no meio.',
    pattern: [0, 1, null, 2, 3, null, null],
    exampleLabels: ['Treino A', 'Treino B', 'Descanso', 'Treino C', 'Treino D', 'Descanso', 'Descanso']
  },
  {
    id: 'abcde',
    name: 'ABCDE (5 dias)',
    freq: '5x / sem.',
    level: 'Intermediário a avançado',
    summary: 'Foco bem isolado por dia (ex.: Peito, Costas, Pernas, Ombros, Braços) de segunda a sexta, deixando o fim de semana livre.',
    pattern: [0, 1, 2, 3, 4, null, null],
    exampleLabels: ['Treino A', 'Treino B', 'Treino C', 'Treino D', 'Treino E', 'Descanso', 'Descanso']
  }
];

/* ---------- MOTOR DE ANIMAÇÕES SVG ---------- */
(function () {
  const L = (a, b, t) => a + (b - a) * t;
  const f = (n) => Number(n).toFixed(1);

  const floor = () => `<line x1="20" y1="178" x2="300" y2="178" stroke="#e4e4e7" stroke-width="2" stroke-linecap="round"/>`;
  const seg = (x1, y1, x2, y2, c = '#18181b', w = 5.5) =>
    `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const circ = (x, y, r, fill = '#18181b', stroke = 'none', sw = 0) =>
    `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const rect = (x, y, w, h, fill = '#d4d4d8', rx = 3) =>
    `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${rx}" fill="${fill}"/>`;
  const pulse = (x, y, p, base = 8) => {
    const r = base + 5 * p;
    const op = 0.22 + 0.38 * p;
    return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#2563eb" opacity="${op.toFixed(2)}"/>` +
           `<circle cx="${f(x)}" cy="${f(y)}" r="3.2" fill="#2563eb"/>`;
  };
  const bar = (x, y, r = 7) =>
    circ(x, y, r, '#2563eb', '#1d4ed8', 1.2) + circ(x, y, 2.5, '#ffffff');
  const label = (txt) =>
    `<text x="160" y="198" text-anchor="middle" fill="#71717a" font-size="11" font-family="system-ui, sans-serif">${txt}</text>`;

  const RIGS = {
    bench_flat: (p) => {
      const hy = L(120, 74, p), ex = L(120, 125, p), ey = L(134, 100, p);
      return floor() +
        rect(78, 134, 108, 10, '#a1a1aa', 4) + seg(98, 144, 98, 178, '#71717a', 5) + seg(168, 144, 168, 178, '#71717a', 5) +
        seg(186, 128, 212, 128) + seg(212, 128, 216, 176) + seg(112, 126, 186, 126, '#18181b', 7) +
        circ(96, 122, 9) + seg(120, 125, ex, ey) + seg(ex, ey, 120, hy) + bar(120, hy, 8) +
        pulse(128, 122, p) + label(p > 0.5 ? 'Empurre para cima' : 'Desça controlado');
    },
    bench_incline: (p) => {
      const sx = 122, sy = 104, wx = L(122, 134, p), wy = L(100, 56, p);
      const ex = L(110, 128, p), ey = L(122, 80, p);
      return floor() +
        seg(94, 96, 162, 144, '#a1a1aa', 9) + seg(162, 144, 192, 144, '#a1a1aa', 9) +
        seg(108, 114, 108, 178, '#71717a', 5) + seg(176, 146, 176, 178, '#71717a', 5) +
        seg(168, 136, 200, 136) + seg(200, 136, 204, 176) + seg(sx, sy, 168, 136, '#18181b', 7) +
        circ(110, 88, 9) + seg(sx, sy, ex, ey) + seg(ex, ey, wx, wy) + bar(wx, wy, 7.5) +
        pulse(132, 102, p) + label('Banco ~30° · Empurre em linha');
    },
    bench_decline: (p) => {
      const sx = 124, sy = 140, wy = L(134, 86, p), ex = L(106, 124, p), ey = L(148, 112, p);
      return floor() +
        seg(94, 148, 172, 124, '#a1a1aa', 9) + seg(110, 146, 110, 178, '#71717a', 5) + seg(162, 130, 162, 178, '#71717a', 5) +
        seg(170, 118, 204, 110) + seg(204, 110, 212, 152) + seg(sx, sy, 170, 118, '#18181b', 7) +
        circ(108, 146, 9) + seg(sx, sy, ex, ey) + seg(ex, ey, 124, wy) + bar(124, wy, 7.5) +
        pulse(132, 134, p) + label('Foco inferior · Desça com controle');
    },
    fly_flat: (p) => {
      const armX = L(88, 152, p), armY = L(114, 72, p), armX2 = L(232, 168, p);
      return floor() +
        rect(142, 124, 36, 54, '#d4d4d8', 5) +
        circ(160, 102, 11) + rect(145, 114, 30, 34, '#18181b', 8) +
        seg(146, 124, L(116, 152, p), L(128, 92, p)) + seg(L(116, 152, p), L(128, 92, p), armX, armY) + bar(armX, armY, 5.5) +
        seg(174, 124, L(204, 168, p), L(128, 92, p)) + seg(L(204, 168, p), L(128, 92, p), armX2, armY) + bar(armX2, armY, 5.5) +
        pulse(160, 124, p, 9) + label('Cotovelos semiflexionados · Abra e feche');
    },
    peck_deck: (p) => {
      const hx = L(96, 150, p), hx2 = L(224, 170, p), hy = 98;
      return floor() +
        rect(144, 78, 32, 74, '#d4d4d8', 5) + seg(160, 152, 160, 178, '#71717a', 6) +
        circ(160, 68, 10) + rect(146, 82, 28, 46, '#18181b', 7) +
        seg(148, 94, L(112, 146, p), hy + 10) + seg(L(112, 146, p), hy + 10, hx, hy) + bar(hx, hy, 5) +
        seg(172, 94, L(208, 174, p), hy + 10) + seg(L(208, 174, p), hy + 10, hx2, hy) + bar(hx2, hy, 5) +
        seg(148, 126, 134, 174) + seg(172, 126, 186, 174) +
        pulse(160, 96, p, 9) + label('Aproxime os braços sem encolher os ombros');
    },
    crossover: (p) => {
      const hx = L(96, 156, p), hx2 = L(224, 164, p), hy = L(88, 134, p);
      return floor() +
        seg(54, 24, 54, 178, '#a1a1aa', 5) + seg(266, 24, 266, 178, '#a1a1aa', 5) +
        seg(54, 46, hx, hy, '#71717a', 1.8) + seg(266, 46, hx2, hy, '#71717a', 1.8) +
        circ(160, 64, 10) + seg(160, 74, 160, 124, '#18181b', 7) +
        seg(160, 124, 142, 176) + seg(160, 124, 178, 176) +
        seg(148, 84, hx, hy) + seg(172, 84, hx2, hy) + bar(hx, hy, 4.5) + bar(hx2, hy, 4.5) +
        pulse(160, 94, p, 8.5) + label('Junte as mãos mantendo tensão no cabo');
    },
    pushup: (p) => {
      const dy = L(34, 0, p);
      const sx = 122, sy = 132 + dy, hx = 178, hy = 148 + dy * 0.65, fx = 228, fy = 172;
      const ex = 104, ey = L(162, 148, p);
      return floor() +
        seg(fx, fy, hx, hy, '#18181b', 6) + seg(hx, hy, sx, sy, '#18181b', 7) + circ(sx - 18, sy - 6, 8.5) +
        seg(sx, sy, ex, ey) + seg(ex, ey, 118, 176) +
        pulse(sx + 8, sy + 4, 1 - p) + label('Corpo reto · Desça até o peito perto do chão');
    },
    dip: (p) => {
      const dy = L(0, 30, p);
      const sx = 152, sy = 68 + dy, hx = 160, hy = 114 + dy;
      return floor() +
        seg(112, 102, 198, 102, '#71717a', 5) + seg(118, 102, 118, 178, '#a1a1aa', 4) +
        seg(sx, sy, hx, hy, '#18181b', 7) + circ(sx - 2, sy - 14, 9) +
        seg(hx, hy, hx + 8, hy + 36) + seg(hx + 8, hy + 36, hx - 4, hy + 52) +
        seg(sx, sy + 4, 134, 88 + dy * 0.5) + seg(134, 88 + dy * 0.5, 146, 102) +
        pulse(sx + 2, sy + 14, 1 - p) + label('Controle a descida · Empurre para o topo');
    },
    lat_pulldown: (p) => {
      const by = L(42, 92, p), ex = L(144, 134, p), ey = L(68, 108, p);
      return floor() +
        seg(168, 18, 168, 178, '#d4d4d8', 4) + seg(120, 18, 172, 18, '#a1a1aa', 4) +
        rect(136, 138, 48, 8, '#a1a1aa', 3) + seg(160, 146, 160, 178, '#71717a', 5) +
        seg(142, 18, 142, by, '#71717a', 2) +
        seg(156, 134, 196, 134) + seg(196, 134, 198, 176) +
        seg(156, 134, 144, 84, '#18181b', 7) + circ(142, 68, 9) +
        seg(144, 84, ex, ey) + seg(ex, ey, 142, by) + seg(128, by, 156, by, '#2563eb', 4) +
        pulse(150, 96, p) + label('Puxe os cotovelos para baixo até o peito');
    },
    pullup: (p) => {
      const dy = L(0, -34, p);
      const sy = 96 + dy, hy = 136 + dy;
      return floor() +
        seg(112, 34, 208, 34, '#71717a', 5) +
        seg(160, sy, 160, hy, '#18181b', 7) + circ(160, sy - 14, 9) +
        seg(160, hy, 152, hy + 30) + seg(160, hy, 168, hy + 30) +
        seg(148, sy + 2, L(132, 128, p), L(64, 52, p)) + seg(L(132, 128, p), L(64, 52, p), 140, 34) +
        seg(172, sy + 2, L(188, 192, p), L(64, 52, p)) + seg(L(188, 192, p), L(64, 52, p), 180, 34) +
        pulse(160, sy + 14, p, 9) + label('Suba o peito em direção à barra');
    },
    row_bent: (p) => {
      const hy = L(140, 108, p), hx = L(178, 166, p), ey = L(118, 92, p);
      return floor() +
        seg(148, 176, 156, 140) + seg(156, 140, 134, 110) + seg(134, 110, 174, 88, '#18181b', 7) +
        circ(188, 80, 9) + seg(174, 88, hx - 12, ey) + seg(hx - 12, ey, hx, hy) + bar(hx, hy, 7.5) +
        pulse(148, 96, p) + label('Coluna reta · Puxe até o abdômen');
    },
    row_single: (p) => {
      const hy = L(144, 108, p), ex = L(162, 144, p), ey = L(118, 86, p);
      return floor() +
        rect(112, 130, 88, 8, '#a1a1aa', 3) + seg(124, 138, 124, 178, '#71717a', 4) + seg(186, 138, 186, 178, '#71717a', 4) +
        seg(132, 128, 134, 102) + seg(182, 128, 182, 102) + seg(134, 102, 182, 102, '#18181b', 6.5) +
        circ(198, 98, 8.5) + seg(166, 104, ex, ey) + seg(ex, ey, 166, hy) + bar(166, hy, 6) +
        pulse(156, 102, p) + label('Puxe em arco para o quadril sem girar');
    },
    row_seated: (p) => {
      const hx = L(104, 150, p), ex = L(140, 190, p);
      return floor() +
        seg(62, 32, 62, 178, '#a1a1aa', 5) + rect(138, 144, 54, 8, '#a1a1aa', 3) + seg(62, 114, hx, 114, '#71717a', 2) +
        seg(168, 138, 118, 138) + seg(118, 138, 88, 154) +
        seg(168, 138, 166, 86, '#18181b', 7) + circ(166, 70, 9) +
        seg(166, 92, ex, 118) + seg(ex, 118, hx, 114) + bar(hx, 114, 5) +
        pulse(168, 98, p) + label('Peito firme · Aperte as escápulas');
    },
    row_upright: (p) => {
      const hy = L(132, 86, p), ey = L(106, 74, p);
      return floor() +
        seg(160, 122, 146, 176) + seg(160, 122, 174, 176) + seg(160, 74, 160, 122, '#18181b', 7) + circ(160, 60, 9) +
        seg(148, 80, L(138, 118, p), ey) + seg(L(138, 118, p), ey, 146, hy) +
        seg(172, 80, L(182, 202, p), ey) + seg(L(182, 202, p), ey, 174, hy) +
        seg(138, hy, 182, hy, '#2563eb', 4) +
        pulse(160, 76, p) + label('Suba guiando pelos cotovelos');
    },
    pulldown_straight: (p) => {
      const ang = L(-0.8, 1.0, p);
      const hx = 166 - 46 * Math.cos(ang), hy = 90 + 46 * Math.sin(ang);
      return floor() +
        seg(72, 26, 72, 178, '#a1a1aa', 5) + seg(72, 42, hx, hy, '#71717a', 2) +
        seg(184, 126, 198, 176) + seg(184, 126, 168, 84, '#18181b', 7) + circ(168, 68, 9) +
        seg(166, 90, hx, hy) + bar(hx, hy, 5) +
        pulse(176, 102, p) + label('Braços quase retos · Desça em arco');
    },
    back_ext: (p) => {
      const ang = L(0.85, -0.05, p);
      const sx = 152 + 48 * Math.cos(ang), sy = 128 + 48 * Math.sin(ang);
      return floor() +
        seg(104, 168, 154, 126, '#a1a1aa', 8) + seg(128, 148, 128, 178, '#71717a', 5) +
        seg(106, 170, 152, 128, '#18181b', 6) + seg(152, 128, sx, sy, '#18181b', 7) + circ(sx + 12 * Math.cos(ang), sy + 12 * Math.sin(ang), 8.5) +
        pulse(156, 124, p) + label('Suba até alinhar o tronco às pernas');
    },
    ohp: (p) => {
      const wy = L(84, 34, p), ey = L(104, 62, p);
      return floor() +
        rect(144, 124, 32, 8, '#a1a1aa', 3) + seg(160, 132, 160, 178, '#71717a', 5) +
        seg(160, 122, 146, 176) + seg(160, 122, 174, 176) + seg(160, 74, 160, 122, '#18181b', 7) + circ(160, 58, 9) +
        seg(146, 80, 128, ey) + seg(128, ey, 132, wy) + bar(132, wy, 5.5) +
        seg(174, 80, 192, ey) + seg(192, ey, 188, wy) + bar(188, wy, 5.5) +
        pulse(146, 78, p, 6) + pulse(174, 78, p, 6) + label('Empurre vertical sem arquear a lombar');
    },
    lat_raise: (p) => {
      const ang = L(1.38, 0.05, p);
      const lx = 146 - 48 * Math.cos(ang), ly = 82 + 48 * Math.sin(ang);
      const rx = 174 + 48 * Math.cos(ang), ry = 82 + 48 * Math.sin(ang);
      return floor() +
        seg(160, 126, 148, 176) + seg(160, 126, 172, 176) + seg(160, 74, 160, 126, '#18181b', 7) + circ(160, 58, 9) +
        seg(146, 82, lx, ly) + bar(lx, ly, 5) + seg(174, 82, rx, ry) + bar(rx, ry, 5) +
        pulse(144, 79, p, 6) + pulse(176, 79, p, 6) + label('Eleve até a linha dos ombros');
    },
    front_raise: (p) => {
      const ang = L(1.4, -0.05, p);
      const hx = 156 + 50 * Math.cos(ang), hy = 80 + 50 * Math.sin(ang);
      return floor() +
        seg(156, 128, 152, 176) + seg(156, 128, 162, 176) + seg(156, 74, 156, 128, '#18181b', 7) + circ(156, 58, 9) +
        seg(156, 80, hx, hy) + bar(hx, hy, 5.5) +
        pulse(162, 79, p) + label('Suba à frente até a altura dos ombros');
    },
    reverse_fly: (p) => {
      const hx = L(152, 108, p), hx2 = L(168, 212, p), hy = L(136, 98, p);
      return floor() +
        seg(142, 176, 154, 134) + seg(178, 176, 166, 134) +
        rect(144, 92, 32, 42, '#18181b', 8) + circ(160, 78, 9) +
        seg(146, 100, hx, hy) + bar(hx, hy, 5) + seg(174, 100, hx2, hy) + bar(hx2, hy, 5) +
        pulse(148, 96, p, 6) + pulse(172, 96, p, 6) + label('Abra lateralmente · Foco posterior');
    },
    face_pull: (p) => {
      const hx = L(104, 150, p), hy = L(64, 62, p), ex = L(140, 192, p);
      return floor() +
        seg(58, 26, 58, 178, '#a1a1aa', 5) + seg(58, 52, hx, hy, '#71717a', 2) +
        seg(168, 126, 154, 176) + seg(168, 126, 182, 176) + seg(168, 74, 168, 126, '#18181b', 7) + circ(166, 58, 9) +
        seg(166, 80, ex, 68) + seg(ex, 68, hx, hy) + bar(hx, hy, 5) +
        pulse(172, 76, p) + label('Puxe na direção do rosto rodando os punhos');
    },
    shrug: (p) => {
      const sy = L(84, 66, p);
      return floor() +
        seg(160, 126, 146, 176) + seg(160, 126, 174, 176) + seg(160, 76, 160, 126, '#18181b', 7) + circ(160, 56, 9) +
        seg(142, sy, 178, sy, '#18181b', 6) +
        seg(142, sy, 136, sy + 48) + bar(136, sy + 48, 6) +
        seg(178, sy, 184, sy + 48) + bar(184, sy + 48, 6) +
        pulse(152, sy - 4, p, 6) + pulse(168, sy - 4, p, 6) + label('Eleve vertical · Sem girar os ombros');
    },
    curl_stand: (p) => {
      const ang = L(1.38, -1.18, p);
      const ex = 158, ey = 108;
      const hx = ex + 34 * Math.cos(ang), hy = ey + 34 * Math.sin(ang);
      return floor() +
        seg(156, 126, 150, 176) + seg(156, 126, 162, 176) + seg(156, 72, 156, 126, '#18181b', 7) + circ(156, 56, 9) +
        seg(156, 78, ex, ey) + seg(ex, ey, hx, hy) + bar(hx, hy, 5.5) +
        pulse(164, 96, p) + label('Cotovelo fixo ao lado do tronco');
    },
    curl_scott: (p) => {
      const ang = L(0.75, -1.05, p);
      const ex = 178, ey = 114;
      const hx = ex + 34 * Math.cos(ang), hy = ey + 34 * Math.sin(ang);
      return floor() +
        seg(156, 128, 188, 102, '#a1a1aa', 8) + seg(166, 120, 166, 178, '#71717a', 5) +
        seg(128, 134, 154, 134) + seg(154, 134, 156, 176) +
        seg(132, 134, 152, 82, '#18181b', 7) + circ(156, 66, 9) +
        seg(152, 88, ex, ey) + seg(ex, ey, hx, hy) + bar(hx, hy, 5.5) +
        pulse(166, 98, p) + label('Braço apoiado · Desça controlando');
    },
    curl_incline: (p) => {
      const ang = L(1.5, -1.0, p);
      const sx = 148, sy = 96, ex = 142, ey = 128;
      const hx = ex + 32 * Math.cos(ang), hy = ey + 32 * Math.sin(ang);
      return floor() +
        seg(128, 86, 168, 138, '#a1a1aa', 8) + seg(168, 138, 198, 138, '#a1a1aa', 8) + seg(142, 108, 142, 178, '#71717a', 4) +
        seg(170, 134, 200, 134) + seg(200, 134, 204, 176) +
        seg(sx, sy, 170, 134, '#18181b', 7) + circ(138, 80, 9) +
        seg(sx, sy, ex, ey) + seg(ex, ey, hx, hy) + bar(hx, hy, 5.5) +
        pulse(146, 114, p) + label('Cotovelo atrás do tronco para alongar mais');
    },
    tri_pushdown: (p) => {
      const ang = L(-0.2, 1.32, p);
      const ex = 164, ey = 104;
      const hx = ex - 34 * Math.cos(ang), hy = ey + 34 * Math.sin(ang);
      return floor() +
        seg(94, 22, 94, 178, '#a1a1aa', 5) + seg(94, 34, 118, 34, '#a1a1aa', 4) + seg(118, 34, hx, hy, '#71717a', 1.8) +
        seg(176, 128, 166, 176) + seg(176, 128, 186, 176) + seg(176, 74, 176, 128, '#18181b', 7) + circ(174, 58, 9) +
        seg(174, 78, ex, ey) + seg(ex, ey, hx, hy) + bar(hx, hy, 5) +
        pulse(172, 92, p) + label('Mantenha cotovelo travado e estenda para baixo');
    },
    tri_overhead: (p) => {
      const ang = L(2.6, -1.55, p);
      const ex = 160, ey = 46;
      const hx = ex + 30 * Math.cos(ang), hy = ey + 30 * Math.sin(ang);
      return floor() +
        seg(160, 126, 148, 176) + seg(160, 126, 172, 176) + seg(160, 76, 160, 126, '#18181b', 7) + circ(160, 62, 9) +
        seg(160, 78, ex, ey) + seg(ex, ey, hx, hy) + bar(hx, hy, 5.5) +
        pulse(160, 62, p, 6) + label('Desça atrás da cabeça e estenda para cima');
    },
    tri_skull: (p) => {
      const ang = L(2.3, 1.55, p);
      const sx = 126, sy = 124, ex = 126, ey = 88;
      const hx = ex - 30 * Math.cos(ang), hy = ey + 30 * Math.sin(ang) * -1;
      return floor() +
        rect(80, 132, 108, 10, '#a1a1aa', 4) + seg(100, 142, 100, 178, '#71717a', 5) + seg(170, 142, 170, 178, '#71717a', 5) +
        seg(186, 126, 214, 126) + seg(214, 126, 218, 176) + seg(sx, sy, 186, 126, '#18181b', 7) + circ(104, 120, 9) +
        seg(sx, sy, ex, ey) + seg(ex, ey, hx, L(110, 56, p)) + bar(hx, L(110, 56, p), 6) +
        pulse(126, 106, p) + label('Flexione só os cotovelos · Braços estáveis');
    },
    tri_kickback: (p) => {
      const ang = L(1.55, 3.08, p);
      const ex = 148, ey = 96;
      const hx = ex + 32 * Math.cos(ang), hy = ey + 32 * Math.sin(ang);
      return floor() +
        seg(142, 176, 150, 132) + seg(150, 132, 178, 94, '#18181b', 7) + circ(192, 84, 8.5) +
        seg(174, 98, ex, ey) + seg(ex, ey, hx, hy) + bar(hx, hy, 5.5) +
        pulse(160, 94, p) + label('Cotovelo alto e parado · Estenda para trás');
    },
    bench_dip: (p) => {
      const dy = L(0, 26, p);
      const hx = 148, hy = 128 + dy;
      return floor() +
        rect(68, 128, 48, 50, '#d4d4d8', 4) +
        seg(hx, hy, 198, 138 + dy * 0.4) + seg(198, 138 + dy * 0.4, 218, 174) +
        seg(hx, hy, 124, 94 + dy) + circ(122, 80 + dy, 8.5) +
        seg(124, 98 + dy, 114, 116 + dy * 0.4) + seg(114, 116 + dy * 0.4, 110, 128) +
        pulse(120, 104 + dy * 0.6, 1 - p) + label('Costas rentes ao banco · Controle a descida');
    },
    wrist_curl: (p) => {
      const ang = L(0.6, -0.65, p);
      const wx = 186, wy = 116;
      const hx = wx + 28 * Math.cos(ang), hy = wy + 28 * Math.sin(ang);
      return floor() +
        rect(88, 122, 100, 14, '#a1a1aa', 4) + seg(106, 136, 106, 178, '#71717a', 5) + seg(170, 136, 170, 178, '#71717a', 5) +
        seg(106, 116, wx, wy, '#18181b', 9) + seg(wx, wy, hx, hy, '#18181b', 6) + bar(hx, hy, 7) +
        pulse(160, 116, p, 8) + label('Mova apenas o punho · Antebraço apoiado');
    },
    farmer_walk: (p) => {
      const step = Math.sin(p * Math.PI * 2 - Math.PI / 2) * 12;
      return floor() +
        seg(160, 122, 160 + step, 176) + seg(160, 122, 160 - step, 176) +
        seg(160, 74, 160, 122, '#18181b', 7) + circ(160, 58, 9) +
        seg(144, 80, 140, 136) + bar(140, 136, 7) + seg(176, 80, 180, 136) + bar(180, 136, 7) +
        pulse(140, 122, p, 6) + pulse(180, 122, p, 6) + label('Postura ereta · Segure firme caminhando');
    },
    squat: (p) => {
      const hy = L(100, 138, p), hx = L(152, 118, p);
      const kx = L(158, 184, p), ky = L(138, 142, p);
      const sx = L(156, 144, p), sy = L(56, 98, p);
      return floor() +
        seg(154, 176, kx, ky) + seg(kx, ky, hx, hy) +
        seg(hx, hy, sx, sy, '#18181b', 7) + circ(sx + 4, sy - 14, 9) +
        bar(sx - 6, sy + 2, 7.5) +
        pulse(kx - 4, ky - 2, p, 8) + label('Desça controlando · Joelhos alinhados aos pés');
    },
    hack_squat: (p) => {
      const dy = p * 34;
      const sx = 128 + dy * 0.45, sy = 70 + dy;
      const hx = 148 + dy * 0.45, hy = 110 + dy;
      return floor() +
        seg(94, 52, 196, 178, '#d4d4d8', 8) + seg(186, 168, 224, 140, '#a1a1aa', 5) +
        seg(sx, sy, hx, hy, '#18181b', 7) + circ(sx - 4, sy - 14, 9) +
        seg(hx, hy, 200, L(136, 118, p)) + seg(200, L(136, 118, p), 206, 152) +
        pulse(184, 126, p) + label('Costas sempre apoiadas no encosto');
    },
    leg_press: (p) => {
      const dx = p * 36;
      const fx = 218 - dx, fy = 90 + dx * 0.55;
      const kx = 176 - dx * 0.5, ky = 110 + dx * 0.1;
      return floor() +
        seg(96, 118, 134, 156, '#a1a1aa', 9) + seg(134, 156, 168, 142, '#a1a1aa', 7) +
        seg(108, 114, 140, 142, '#18181b', 7) + circ(98, 102, 8.5) +
        seg(140, 142, kx, ky) + seg(kx, ky, fx, fy) +
        seg(fx - 10, fy + 26, fx + 20, fy - 18, '#2563eb', 7) +
        pulse(kx, ky + 6, 1 - p) + label('Não trave o joelho no topo · Quadril fixo');
    },
    lunge: (p) => {
      const dy = p * 30;
      const hx = 152, hy = 104 + dy, sx = 154, sy = 62 + dy;
      return floor() +
        seg(186, 176, 188, 140 + dy * 0.3) + seg(188, 140 + dy * 0.3, hx, hy) +
        seg(hx, hy, 124, 144 + dy * 0.8) + seg(124, 144 + dy * 0.8, 102, 166) +
        seg(hx, hy, sx, sy, '#18181b', 7) + circ(sx, sy - 14, 9) +
        seg(sx, sy + 6, sx, sy + 42) + bar(sx, sy + 42, 5.5) +
        pulse(184, 136, p) + label('Desça vertical · Peso na perna da frente');
    },
    leg_ext: (p) => {
      const ang = L(1.48, 0.08, p);
      const kx = 172, ky = 132;
      const fx = kx + 44 * Math.cos(ang), fy = ky + 44 * Math.sin(ang);
      return floor() +
        rect(118, 96, 12, 52, '#a1a1aa', 4) + rect(126, 140, 50, 8, '#a1a1aa', 3) + seg(146, 148, 146, 178, '#71717a', 5) +
        seg(138, 132, kx, ky) + seg(kx, ky, fx, fy) + bar(fx, fy, 6) +
        seg(138, 132, 134, 84, '#18181b', 7) + circ(134, 68, 9) +
        pulse(156, 126, p) + label('Estenda até o topo e segure 1 segundo');
    },
    leg_curl_lying: (p) => {
      const ang = L(0.05, -1.55, p);
      const kx = 186, ky = 128;
      const fx = kx + 42 * Math.cos(ang), fy = ky + 42 * Math.sin(ang);
      return floor() +
        rect(86, 136, 114, 10, '#a1a1aa', 4) + seg(106, 146, 106, 178, '#71717a', 5) + seg(180, 146, 180, 178, '#71717a', 5) +
        seg(104, 128, 144, 128, '#18181b', 7) + circ(90, 124, 9) +
        seg(144, 128, kx, ky) + seg(kx, ky, fx, fy) + bar(fx, fy, 6) +
        pulse(168, 124, p) + label('Traga os calcanhares · Quadril colado no banco');
    },
    leg_curl_seated: (p) => {
      const ang = L(0.15, 1.55, p);
      const kx = 176, ky = 132;
      const fx = kx + 42 * Math.cos(ang), fy = ky + 42 * Math.sin(ang);
      return floor() +
        rect(118, 96, 12, 52, '#a1a1aa', 4) + rect(126, 140, 52, 8, '#a1a1aa', 3) + seg(148, 148, 148, 178, '#71717a', 5) +
        seg(138, 132, kx, ky) + seg(kx, ky, fx, fy) + bar(fx, fy, 6) +
        seg(138, 132, 136, 84, '#18181b', 7) + circ(136, 68, 9) +
        pulse(156, 138, p) + label('Puxe para baixo controlando o retorno');
    },
    hinge: (p) => {
      const ang = L(-1.42, -0.1, p);
      const hx = 148 - 18 * p, hy = 104 + 6 * p;
      const sx = hx + 48 * Math.cos(ang), sy = hy + 48 * Math.sin(ang);
      const wx = sx + 6, wy = sy + 44;
      return floor() +
        seg(156, 176, 158, 140) + seg(158, 140, hx, hy) +
        seg(hx, hy, sx, sy, '#18181b', 7) + circ(sx + 14 * Math.cos(ang), sy + 14 * Math.sin(ang), 9) +
        seg(sx, sy + 2, wx, wy) + bar(wx, wy, 7.5) +
        pulse(hx + 8, hy + 18, p, 8.5) + label('Empurre o quadril para trás · Coluna neutra');
    },
    hip_thrust: (p) => {
      const hy = L(158, 124, p);
      return floor() +
        rect(62, 128, 48, 50, '#d4d4d8', 4) +
        seg(104, 124, 162, hy, '#18181b', 7) + circ(90, 118, 9) +
        seg(162, hy, 208, 124) + seg(208, 124, 212, 176) + bar(162, hy - 8, 8) +
        pulse(156, hy + 2, p, 9) + label('Suba contraindo glúteos · Pause no topo');
    },
    abduction: (p) => {
      const spread = L(10, 52, p);
      return floor() +
        rect(142, 126, 36, 48, '#d4d4d8', 5) +
        circ(160, 74, 10) + rect(146, 86, 28, 40, '#18181b', 7) +
        seg(150, 124, 160 - spread, 156) + seg(170, 124, 160 + spread, 156) +
        circ(160 - spread, 156, 5, '#2563eb') + circ(160 + spread, 156, 5, '#2563eb') +
        pulse(140, 122, p, 6) + pulse(180, 122, p, 6) + label('Abra as pernas sem balançar o tronco');
    },
    adduction: (p) => {
      const spread = L(54, 10, p);
      return floor() +
        rect(142, 126, 36, 48, '#d4d4d8', 5) +
        circ(160, 74, 10) + rect(146, 86, 28, 40, '#18181b', 7) +
        seg(150, 124, 160 - spread, 156) + seg(170, 124, 160 + spread, 156) +
        circ(160 - spread, 156, 5, '#2563eb') + circ(160 + spread, 156, 5, '#2563eb') +
        pulse(154, 134, p, 6) + pulse(166, 134, p, 6) + label('Feche com controle até aproximar os joelhos');
    },
    glute_kick: (p) => {
      const ang = L(1.5, 2.55, p);
      const kx = 170 + 48 * Math.cos(ang), ky = 114 + 48 * Math.sin(ang);
      return floor() +
        seg(102, 28, 102, 178, '#a1a1aa', 5) +
        seg(170, 114, 176, 176) + seg(170, 114, 154, 82, '#18181b', 7) + circ(144, 72, 8.5) +
        seg(156, 86, 120, 98) +
        seg(170, 114, kx, ky) + circ(kx, ky, 5, '#2563eb') +
        pulse(176, 110, p, 8.5) + label('Chute para trás sem arquear a lombar');
    },
    calf_stand: (p) => {
      const dy = p * 16;
      return floor() +
        rect(128, 166, 64, 12, '#a1a1aa', 3) +
        seg(160, 166 - dy, 160, 116 - dy) + seg(160, 116 - dy, 160, 68 - dy, '#18181b', 7) + circ(160, 52 - dy, 9) +
        seg(150, 166 - dy, 168, 166) +
        pulse(160, 148 - dy, p, 7) + label('Amplitude completa · Desça alongando bem');
    },
    calf_seated: (p) => {
      const dy = p * 14;
      return floor() +
        rect(112, 126, 38, 10, '#a1a1aa', 3) + seg(130, 136, 130, 178, '#71717a', 5) +
        rect(176, 166, 40, 12, '#a1a1aa', 3) +
        seg(132, 122, 186, 122 - dy) + seg(186, 122 - dy, 186, 166 - dy) +
        seg(132, 122, 130, 76, '#18181b', 7) + circ(130, 60, 9) +
        pulse(186, 148 - dy, p, 7) + label('Pause embaixo e suba o máximo possível');
    },
    crunch: (p) => {
      const ang = L(-0.08, -0.78, p);
      const sx = 172 - 44 * Math.cos(ang), sy = 166 + 44 * Math.sin(ang);
      return floor() +
        seg(172, 166, 206, 140) + seg(206, 140, 224, 174) +
        seg(172, 166, sx, sy, '#18181b', 7) + circ(sx - 12 * Math.cos(ang), sy + 12 * Math.sin(ang), 8.5) +
        pulse(154, 158, p, 8.5) + label('Enrole a coluna · Não puxe o pescoço');
    },
    leg_raise: (p) => {
      const ang = L(-0.06, -1.25, p);
      const fx = 160 + 56 * Math.cos(ang), fy = 168 + 56 * Math.sin(ang);
      return floor() +
        circ(98, 164, 8.5) + seg(110, 168, 160, 168, '#18181b', 7) +
        seg(160, 168, fx, fy) +
        pulse(156, 164, p, 8.5) + label('Mantenha a lombar firme no chão na descida');
    },
    plank: (p) => {
      const br = Math.sin(p * Math.PI * 2) * 1.5;
      return floor() +
        circ(96, 134 + br, 8.5) + seg(108, 138 + br, 168, 144 + br, '#18181b', 7) + seg(168, 144 + br, 228, 172) +
        seg(112, 140 + br, 112, 174) + seg(112, 174, 92, 174) +
        pulse(156, 144 + br, p, 9) + label('Prancha reta · Contraia abdômen e glúteos');
    },
    side_plank: (p) => {
      const br = Math.sin(p * Math.PI * 2) * 1.5;
      return floor() +
        circ(112, 120 + br, 8.5) + seg(124, 128 + br, 174, 146 + br, '#18181b', 7) + seg(174, 146 + br, 226, 172) +
        seg(124, 130 + br, 120, 174) + seg(120, 174, 102, 174) +
        pulse(158, 142 + br, p, 8) + label('Alinhe o quadril sem deixar cair');
    },
    ab_wheel: (p) => {
      const dx = p * 54;
      const wx = 172 - dx, wy = 166;
      const sx = 176 - dx * 0.72, sy = 112 + dx * 0.56;
      return floor() +
        circ(wx, wy, 10, '#2563eb', '#1d4ed8', 2) + circ(wx, wy, 3, '#fff') +
        seg(206, 174, 218, 152) + seg(218, 152, sx, sy, '#18181b', 7) + circ(sx - 12, sy - 6, 8.5) +
        seg(sx, sy + 2, wx, wy) +
        pulse(186 - dx * 0.35, 134 + dx * 0.25, p, 8) + label('Estenda até o limite sem curvar a lombar');
    },
    russian_twist: (p) => {
      const ox = (p - 0.5) * 44;
      return floor() +
        seg(160, 158, 198, 140) + seg(198, 140, 218, 168) +
        seg(160, 158, 138, 114, '#18181b', 7) + circ(132, 98, 8.5) +
        seg(144, 120, 160 + ox, 126) + bar(160 + ox, 126, 6.5) +
        pulse(150, 136, p, 8) + label('Gire os ombros com controle de um lado ao outro');
    },
    cardio_run: (p) => {
      const s = Math.sin(p * Math.PI * 2) * 20;
      return floor() +
        seg(94, 168, 224, 168, '#71717a', 6) + seg(212, 168, 218, 106, '#a1a1aa', 4) +
        seg(156, 116, 156 + s, 162) + seg(156, 116, 156 - s, 162) +
        seg(156, 116, 162, 72, '#18181b', 7) + circ(164, 56, 9) +
        seg(160, 78, 160 - s * 0.6, 104) +
        pulse(158, 92, p, 7) + label('Ritmo constante · Postura ereta');
    },
    cardio_bike: (p) => {
      const ang = p * Math.PI * 2;
      const px = 166 + 14 * Math.cos(ang), py = 152 + 14 * Math.sin(ang);
      return floor() +
        circ(166, 152, 22, 'none', '#a1a1aa', 4) + seg(136, 126, 166, 152, '#a1a1aa', 4) + seg(192, 102, 166, 152, '#a1a1aa', 4) +
        seg(138, 120, 164, 132) + seg(164, 132, px, py) +
        seg(138, 120, 160, 78, '#18181b', 7) + circ(164, 62, 9) + seg(158, 82, 192, 100) +
        pulse(166, 152, p, 6) + label('Pedalada contínua · Ajuste correto do selim');
    },
    cardio_step: (p) => {
      const dy = Math.sin(p * Math.PI * 2) * 14;
      return floor() +
        rect(112, 156, 42, 10, '#a1a1aa', 2) + rect(154, 144, 42, 10, '#a1a1aa', 2) +
        seg(156, 114, 134, 154 + dy * 0.5) + seg(156, 114, 174, 142 - dy * 0.5) +
        seg(156, 114, 160, 70, '#18181b', 7) + circ(162, 54, 9) +
        seg(160, 78, 184, 98) +
        pulse(156, 134, p, 7) + label('Passadas firmes sem descarregar o peso nos braços');
    },
    cardio_row: (p) => {
      const dx = p * 34;
      const hx = 148 + dx, sx = 148 + dx * 0.9;
      return floor() +
        seg(84, 156, 224, 156, '#a1a1aa', 5) + seg(84, 112, 84, 156, '#a1a1aa', 5) + seg(84, 118, 116 + dx * 0.8, 118, '#71717a', 2) +
        seg(hx, 142, 114, 148) + seg(hx, 142, sx, 94, '#18181b', 7) + circ(sx, 78, 9) +
        seg(sx, 98, 116 + dx * 0.8, 118) + bar(116 + dx * 0.8, 118, 4.5) +
        pulse(154 + dx * 0.5, 116, p, 7) + label('Pernas → Tronco → Braços');
    },
    cardio_rope: (p) => {
      const jump = Math.abs(Math.sin(p * Math.PI * 2)) * 12;
      const ropeY = 178 - Math.sin(p * Math.PI * 2) * 140;
      return floor() +
        `<path d="M 134 ${f(106 - jump)} Q 160 ${f(Math.max(18, Math.min(190, ropeY)))} 186 ${f(106 - jump)}" fill="none" stroke="#2563eb" stroke-width="2" opacity="0.7"/>` +
        seg(160, 122 - jump, 152, 174 - jump) + seg(160, 122 - jump, 168, 174 - jump) +
        seg(160, 72 - jump, 160, 122 - jump, '#18181b', 7) + circ(160, 56 - jump, 9) +
        seg(146, 78 - jump, 134, 106 - jump) + seg(174, 78 - jump, 186, 106 - jump) +
        pulse(160, 156 - jump, p, 6) + label('Saltos curtos · Gire a corda com os punhos');
    }
  };

  window.GYM_ANIM = {
    mount(container, animKey) {
      let running = true;
      let speed = 1;
      let rafId = null;
      let start = performance.now();
      let pausedAt = 0;

      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 320 210');
      svg.style.width = '100%';
      svg.style.maxWidth = '380px';
      svg.style.display = 'block';
      svg.style.margin = '0 auto';
      container.innerHTML = '';
      container.appendChild(svg);

      const drawFn = RIGS[animKey] || RIGS.squat;

      function tick(now) {
        if (!running) return;
        const elapsed = ((now - start) / 1000) * speed;
        const phase = (1 - Math.cos(elapsed * 2.15)) / 2;
        svg.innerHTML = drawFn(phase);
        rafId = requestAnimationFrame(tick);
      }

      svg.innerHTML = drawFn(0.15);
      rafId = requestAnimationFrame(tick);

      return {
        play() {
          if (running) return;
          start += performance.now() - pausedAt;
          running = true;
          rafId = requestAnimationFrame(tick);
        },
        pause() {
          if (!running) return;
          running = false;
          pausedAt = performance.now();
          if (rafId) cancelAnimationFrame(rafId);
        },
        setSpeed(s) {
          const now = performance.now();
          const curElapsed = ((now - start) / 1000) * speed;
          speed = s;
          start = now - (curElapsed / speed) * 1000;
        },
        isRunning: () => running,
        destroy() {
          running = false;
          if (rafId) cancelAnimationFrame(rafId);
        }
      };
    }
  };
})();

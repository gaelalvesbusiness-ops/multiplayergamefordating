import type { ActivityPack } from '../types.ts'

/**
 * The first pack: connection, affection, communication, trust, comfort and romance, at levels 1
 * and 2. Nothing explicit, nothing that needs more than the two of you and what's at home.
 */
export default {
  id: 'essentials',
  restricted: false,
  name: { 'pt-BR': 'Essenciais', en: 'Essentials', es: 'Esenciales' },
  description: {
    'pt-BR': 'Conexão, carinho, conversa e romance, para fazer juntos agora.',
    en: 'Connection, affection, conversation and romance, to do together now.',
    es: 'Conexión, cariño, conversación y romance, para hacer juntos ahora.',
  },
  activities: [
    // Connection ------------------------------------------------------------------------------
    {
      id: 'essentials.three_good_things',
      focus: 'connection',
      level: 1,
      difficulty: 1,
      minutes: 10,
      needs: [],
      title: { 'pt-BR': 'Três coisas boas', en: 'Three good things', es: 'Tres cosas buenas' },
      text: {
        'pt-BR':
          'Cada um conta três coisas boas da sua semana, quanto menores melhor. Depois, escolham uma para comemorar juntos.',
        en: 'Each of you shares three good things from your week, the smaller the better. Then choose one to celebrate together.',
        es: 'Cada uno cuenta tres cosas buenas de su semana, cuanto más pequeñas mejor. Después, elijan una para celebrar juntos.',
      },
    },
    {
      id: 'essentials.eye_contact_minute',
      focus: 'connection',
      level: 1,
      difficulty: 2,
      minutes: 3,
      needs: [],
      title: {
        'pt-BR': 'Um minuto de olhar',
        en: 'One minute of eye contact',
        es: 'Un minuto de mirada',
      },
      text: {
        'pt-BR':
          'Sentem-se de frente e olhem nos olhos um do outro por um minuto, sem falar. Rir vale; se acontecer, comecem de novo.',
        en: 'Sit facing each other and look into each other’s eyes for one minute, without talking. Laughing is allowed; if it happens, start again.',
        es: 'Siéntense frente a frente y mírense a los ojos durante un minuto, sin hablar. Reírse está permitido; si pasa, empiecen de nuevo.',
      },
    },
    {
      id: 'essentials.first_impressions',
      focus: 'connection',
      level: 1,
      difficulty: 1,
      minutes: 10,
      needs: [],
      title: { 'pt-BR': 'Primeira impressão', en: 'First impressions', es: 'Primera impresión' },
      text: {
        'pt-BR':
          'Contem o que cada um pensou do outro na primeira vez que se viram, e uma coisa que acabou sendo bem diferente.',
        en: 'Tell each other what you thought the first time you met, and one thing that turned out completely different.',
        es: 'Cuéntense qué pensó cada uno del otro la primera vez que se vieron, y una cosa que resultó ser muy distinta.',
      },
    },
    {
      id: 'essentials.breathing_together',
      focus: 'connection',
      level: 2,
      difficulty: 2,
      minutes: 5,
      needs: [],
      title: { 'pt-BR': 'Respirar juntos', en: 'Breathing together', es: 'Respirar juntos' },
      text: {
        'pt-BR':
          'Sentem-se encostados de costas e respirem devagar até a respiração dos dois entrar no mesmo ritmo. Fiquem assim por dois minutos.',
        en: 'Sit back to back and breathe slowly until your breathing falls into the same rhythm. Stay like that for two minutes.',
        es: 'Siéntense espalda con espalda y respiren despacio hasta que su respiración tome el mismo ritmo. Quédense así dos minutos.',
      },
    },
    {
      id: 'essentials.soundtrack_for_two',
      focus: 'connection',
      level: 2,
      difficulty: 2,
      minutes: 15,
      needs: ['music'],
      title: { 'pt-BR': 'Trilha a dois', en: 'A soundtrack for two', es: 'Banda sonora para dos' },
      text: {
        'pt-BR':
          'Cada um escolhe uma música que lembra o outro. Ouçam as duas juntos, lado a lado, sem celular na mão, e contem o porquê de cada escolha.',
        en: 'Each choose a song that reminds you of the other. Listen to both together, side by side, phones down, and explain each choice.',
        es: 'Cada uno elige una canción que le recuerde al otro. Escúchenlas juntos, uno al lado del otro, sin el celular en la mano, y expliquen cada elección.',
      },
    },
    {
      id: 'essentials.map_of_us',
      focus: 'connection',
      level: 2,
      difficulty: 2,
      minutes: 15,
      needs: ['paper'],
      title: { 'pt-BR': 'O mapa de vocês', en: 'The map of us', es: 'El mapa de ustedes' },
      text: {
        'pt-BR':
          'Juntos, listem os lugares que marcam a história de vocês: onde se conheceram, uma viagem, um cantinho preferido. Escolham o próximo lugar para entrar no mapa.',
        en: 'Together, list the places that mark your story: where you met, a trip, a favourite spot. Choose the next place to add to the map.',
        es: 'Juntos, hagan una lista de los lugares que marcan su historia: donde se conocieron, un viaje, un rincón favorito. Elijan el próximo lugar del mapa.',
      },
    },

    // Affection -------------------------------------------------------------------------------
    {
      id: 'essentials.long_hug',
      focus: 'affection',
      level: 1,
      difficulty: 1,
      minutes: 2,
      needs: [],
      title: { 'pt-BR': 'Abraço demorado', en: 'A long hug', es: 'Un abrazo largo' },
      text: {
        'pt-BR':
          'Abracem-se por vinte segundos, mais do que o normal. Reparem como é ficar um pouquinho mais.',
        en: 'Hug for twenty seconds, longer than usual. Notice what it’s like to stay a little longer.',
        es: 'Abrácense durante veinte segundos, más de lo habitual. Noten cómo se siente quedarse un poquito más.',
      },
    },
    {
      id: 'essentials.compliment_exchange',
      focus: 'affection',
      level: 1,
      difficulty: 1,
      minutes: 5,
      needs: [],
      title: {
        'pt-BR': 'Troca de elogios',
        en: 'Trading compliments',
        es: 'Intercambio de halagos',
      },
      text: {
        'pt-BR':
          'Revezem-se fazendo três elogios bem específicos, um de cada vez. Quem recebe só pode responder “obrigado”.',
        en: 'Take turns giving three very specific compliments, one at a time. Whoever receives one may only say “thank you”.',
        es: 'Túrnense para hacer tres halagos muy concretos, uno a la vez. Quien lo recibe solo puede responder “gracias”.',
      },
    },
    {
      id: 'essentials.hand_lines',
      focus: 'affection',
      level: 1,
      difficulty: 1,
      minutes: 5,
      needs: [],
      title: {
        'pt-BR': 'As linhas da mão',
        en: 'The lines of a hand',
        es: 'Las líneas de la mano',
      },
      text: {
        'pt-BR':
          'Segure a mão do outro e percorra devagar as linhas dela com a ponta do dedo, sem pressa. Depois, troquem.',
        en: 'Hold your partner’s hand and slowly trace its lines with a fingertip, unhurried. Then switch.',
        es: 'Toma la mano del otro y recorre despacio sus líneas con la punta del dedo, sin prisa. Después, cambien.',
      },
    },
    {
      id: 'essentials.forehead_to_forehead',
      focus: 'affection',
      level: 2,
      difficulty: 1,
      minutes: 2,
      needs: [],
      title: { 'pt-BR': 'Testa com testa', en: 'Forehead to forehead', es: 'Frente con frente' },
      text: {
        'pt-BR': 'Encostem as testas, fechem os olhos e fiquem paradinhos assim por um minuto.',
        en: 'Rest your foreheads together, close your eyes and stay perfectly still for a minute.',
        es: 'Junten las frentes, cierren los ojos y quédense quietos así durante un minuto.',
      },
    },
    {
      id: 'essentials.head_in_your_lap',
      focus: 'affection',
      level: 2,
      difficulty: 1,
      minutes: 10,
      needs: ['cushions'],
      title: { 'pt-BR': 'Cafuné', en: 'Head in your lap', es: 'Caricias en el pelo' },
      text: {
        'pt-BR':
          'Um deita a cabeça no colo do outro e ganha alguns minutos de cafuné. Depois, troquem, se os dois quiserem.',
        en: 'One of you lays their head in the other’s lap for a few minutes of gentle hair stroking. Then switch, if you both want to.',
        es: 'Uno apoya la cabeza en el regazo del otro y recibe unos minutos de caricias en el pelo. Después, cambien, si los dos quieren.',
      },
    },
    {
      id: 'essentials.kitchen_slow_dance',
      focus: 'affection',
      level: 2,
      difficulty: 1,
      minutes: 5,
      needs: ['music', 'space'],
      title: { 'pt-BR': 'Dança na cozinha', en: 'A kitchen slow dance', es: 'Baile en la cocina' },
      text: {
        'pt-BR':
          'Coloquem uma música lenta e dancem onde estiverem, cozinha incluída. Técnica não é necessária.',
        en: 'Put on a slow song and dance wherever you are, kitchen included. No technique required.',
        es: 'Pongan una canción lenta y bailen donde estén, cocina incluida. No hace falta técnica.',
      },
    },

    // Communication ---------------------------------------------------------------------------
    {
      id: 'essentials.best_and_hardest',
      focus: 'communication',
      level: 1,
      difficulty: 2,
      minutes: 15,
      needs: [],
      title: {
        'pt-BR': 'O melhor e o mais difícil',
        en: 'The best and the hardest',
        es: 'Lo mejor y lo más difícil',
      },
      text: {
        'pt-BR':
          'Cada um conta a melhor e a parte mais difícil do seu dia. Quem ouve não dá conselho: só pergunta como foi se sentir assim.',
        en: 'Each tell the best and the hardest part of your day. Whoever listens gives no advice, only asks how it felt.',
        es: 'Cada uno cuenta la mejor y la parte más difícil de su día. Quien escucha no da consejos: solo pregunta cómo se sintió.',
      },
    },
    {
      id: 'essentials.mirror_listening',
      focus: 'communication',
      level: 1,
      difficulty: 2,
      minutes: 10,
      needs: [],
      title: { 'pt-BR': 'Escuta espelho', en: 'Mirror listening', es: 'Escucha espejo' },
      text: {
        'pt-BR':
          'Um fala por um minuto sobre algo que está na cabeça; o outro repete com as próprias palavras o que entendeu. Depois, troquem.',
        en: 'One talks for a minute about something on their mind; the other repeats it back in their own words. Then switch.',
        es: 'Uno habla durante un minuto de algo que tiene en mente; el otro repite con sus propias palabras lo que entendió. Después, cambien.',
      },
    },
    {
      id: 'essentials.one_wish_this_week',
      focus: 'communication',
      level: 1,
      difficulty: 1,
      minutes: 5,
      needs: ['planning'],
      title: {
        'pt-BR': 'Um pedido da semana',
        en: 'One wish for this week',
        es: 'Un deseo para esta semana',
      },
      text: {
        'pt-BR':
          'Cada um pede uma coisa pequena para esta semana: uma ligação, um passeio, uma ajuda com algo. Combinem quando.',
        en: 'Each ask for one small thing this week: a call, a walk, a hand with something. Agree on when.',
        es: 'Cada uno pide algo pequeño para esta semana: una llamada, un paseo, una ayuda con algo. Acuerden cuándo.',
      },
    },
    {
      id: 'essentials.feeling_loved',
      focus: 'communication',
      level: 2,
      difficulty: 2,
      minutes: 15,
      needs: [],
      title: {
        'pt-BR': 'Como você se sente amado',
        en: 'How you feel loved',
        es: 'Cómo te sientes querido',
      },
      text: {
        'pt-BR':
          'Contem o que mais faz cada um se sentir amado: palavras, tempo juntos, toque, ajuda ou presentes. Deem um exemplo de algo que o outro já fez.',
        en: 'Tell each other what makes you feel most loved: words, time together, touch, help or gifts. Give an example of something the other has done.',
        es: 'Cuéntense qué los hace sentir más queridos: palabras, tiempo juntos, contacto, ayuda o regalos. Den un ejemplo de algo que el otro ya hizo.',
      },
    },
    {
      id: 'essentials.note_read_aloud',
      focus: 'communication',
      level: 2,
      difficulty: 3,
      minutes: 15,
      needs: ['paper'],
      title: {
        'pt-BR': 'Bilhete em voz alta',
        en: 'A note read aloud',
        es: 'Una nota en voz alta',
      },
      text: {
        'pt-BR':
          'Cada um escreve três linhas sobre o que admira no outro e lê em voz alta, olhando nos olhos.',
        en: 'Each write three lines about what you admire in the other, then read them aloud, looking at each other.',
        es: 'Cada uno escribe tres líneas sobre lo que admira del otro y las lee en voz alta, mirándose a los ojos.',
      },
    },
    {
      id: 'essentials.zero_to_ten',
      focus: 'communication',
      level: 2,
      difficulty: 3,
      minutes: 10,
      needs: [],
      title: { 'pt-BR': 'De zero a dez', en: 'From zero to ten', es: 'De cero a diez' },
      text: {
        'pt-BR':
          'Cada um diz, de 0 a 10, o quanto se sente próximo hoje e o que faria a nota subir um ponto. Não precisam resolver nada agora.',
        en: 'Each say, from 0 to 10, how close you feel today and what would add one point. There’s no need to fix anything now.',
        es: 'Cada uno dice, del 0 al 10, qué tan cerca se siente hoy y qué haría subir un punto. No hace falta resolver nada ahora.',
      },
    },

    // Trust -----------------------------------------------------------------------------------
    {
      id: 'essentials.guided_walk',
      focus: 'trust',
      level: 1,
      difficulty: 2,
      minutes: 10,
      needs: ['space'],
      title: { 'pt-BR': 'Passeio guiado', en: 'A guided walk', es: 'Paseo guiado' },
      text: {
        'pt-BR':
          'Um fecha os olhos e o outro o guia pela mão pelo cômodo, devagar e com cuidado. Depois, troquem.',
        en: 'One closes their eyes and the other guides them by the hand around the room, slowly and carefully. Then switch.',
        es: 'Uno cierra los ojos y el otro lo guía de la mano por la habitación, despacio y con cuidado. Después, cambien.',
      },
    },
    {
      id: 'essentials.few_people_know',
      focus: 'trust',
      level: 1,
      difficulty: 2,
      minutes: 10,
      needs: [],
      title: { 'pt-BR': 'Pouca gente sabe', en: 'Few people know', es: 'Poca gente lo sabe' },
      text: {
        'pt-BR': 'Cada um conta uma coisa sobre si que pouca gente sabe. Pode ser algo leve.',
        en: 'Each tell one thing about yourself that few people know. Something light is fine.',
        es: 'Cada uno cuenta algo de sí mismo que poca gente sabe. Puede ser algo ligero.',
      },
    },
    {
      id: 'essentials.small_promise',
      focus: 'trust',
      level: 1,
      difficulty: 2,
      minutes: 5,
      needs: ['planning'],
      title: { 'pt-BR': 'Uma pequena promessa', en: 'A small promise', es: 'Una pequeña promesa' },
      text: {
        'pt-BR':
          'Cada um faz uma promessa pequena que dá para cumprir nesta semana, e diz como o outro vai saber que foi cumprida.',
        en: 'Each make a small promise you can keep this week, and say how the other will know you kept it.',
        es: 'Cada uno hace una pequeña promesa que pueda cumplir esta semana, y dice cómo sabrá el otro que la cumplió.',
      },
    },
    {
      id: 'essentials.lean_back',
      focus: 'trust',
      level: 2,
      difficulty: 3,
      minutes: 5,
      needs: ['space'],
      title: { 'pt-BR': 'Pode se apoiar', en: 'Lean on me', es: 'Apóyate en mí' },
      text: {
        'pt-BR':
          'Fique bem perto, atrás do outro, que se inclina devagar para trás até os seus braços. Bem baixinho e com calma. Troquem quando quiserem.',
        en: 'Stand close behind your partner as they lean back slowly into your arms. Keep it low and gentle. Switch when you’re ready.',
        es: 'Ponte muy cerca, detrás del otro, que se inclina despacio hacia atrás hasta tus brazos. Bien bajito y con calma. Cambien cuando quieran.',
      },
    },
    {
      id: 'essentials.share_a_worry',
      focus: 'trust',
      level: 2,
      difficulty: 3,
      minutes: 15,
      needs: ['privacy'],
      title: { 'pt-BR': 'Uma preocupação', en: 'One worry', es: 'Una preocupación' },
      text: {
        'pt-BR':
          'Cada um divide uma preocupação que vem carregando. O outro só escuta e diz uma coisa que pode ajudar.',
        en: 'Each share a worry you’ve been carrying. The other just listens, then says one thing that might help.',
        es: 'Cada uno comparte una preocupación que viene cargando. El otro solo escucha y dice una cosa que podría ayudar.',
      },
    },
    {
      id: 'essentials.felt_safe',
      focus: 'trust',
      level: 2,
      difficulty: 2,
      minutes: 10,
      needs: [],
      title: {
        'pt-BR': 'Quando me senti seguro',
        en: 'When I felt safe',
        es: 'Cuando me sentí seguro',
      },
      text: {
        'pt-BR':
          'Contem um momento em que cada um se sentiu completamente seguro com o outro, e por quê.',
        en: 'Tell each other about a moment when you felt completely safe with the other, and why.',
        es: 'Cuéntense un momento en que cada uno se sintió completamente seguro con el otro, y por qué.',
      },
    },

    // Comfort ---------------------------------------------------------------------------------
    {
      id: 'essentials.cosy_corner',
      focus: 'comfort',
      level: 1,
      difficulty: 2,
      minutes: 15,
      needs: ['cushions'],
      title: {
        'pt-BR': 'Cantinho aconchegante',
        en: 'The cosiest corner',
        es: 'El rincón más acogedor',
      },
      text: {
        'pt-BR':
          'Juntos, montem o cantinho mais aconchegante que conseguirem, com mantas e almofadas, e fiquem ali por cinco minutos.',
        en: 'Together, build the cosiest corner you can with blankets and pillows, and stay there for five minutes.',
        es: 'Juntos, armen el rincón más acogedor que puedan, con mantas y cojines, y quédense ahí cinco minutos.',
      },
    },
    {
      id: 'essentials.drink_just_right',
      focus: 'comfort',
      level: 1,
      difficulty: 1,
      minutes: 10,
      needs: ['drinks'],
      title: {
        'pt-BR': 'Do jeitinho que gosta',
        en: 'Just how you like it',
        es: 'Justo como te gusta',
      },
      text: {
        'pt-BR':
          'Um prepara uma bebida quentinha do jeito que o outro gosta, sem perguntar nada. Descubram o quanto acertou.',
        en: 'One makes a warm drink exactly the way the other likes it, without asking. Find out how close you got.',
        es: 'Uno prepara una bebida caliente justo como le gusta al otro, sin preguntar. Descubran qué tanto acertó.',
      },
    },
    {
      id: 'essentials.comfort_signal',
      focus: 'comfort',
      level: 1,
      difficulty: 1,
      minutes: 5,
      needs: [],
      title: { 'pt-BR': 'O sinal de vocês', en: 'Your signal', es: 'Su señal' },
      text: {
        'pt-BR':
          'Combinem uma palavra ou um gesto que queira dizer “preciso de um abraço” ou “preciso de um tempo”, para usar em qualquer dia.',
        en: 'Agree on a word or gesture that means “I need a hug” or “I need a moment”, to use any day.',
        es: 'Acuerden una palabra o un gesto que signifique “necesito un abrazo” o “necesito un momento”, para usar cualquier día.',
      },
    },
    {
      id: 'essentials.hand_massage',
      focus: 'comfort',
      level: 2,
      difficulty: 1,
      minutes: 10,
      needs: ['lotion'],
      title: { 'pt-BR': 'Massagem nas mãos', en: 'A hand massage', es: 'Masaje de manos' },
      text: {
        'pt-BR':
          'Faça uma massagem lenta nas mãos do outro, palma e dedos, perguntando se a pressão está boa. Depois, troquem.',
        en: 'Give your partner a slow hand massage, palm and fingers, asking how the pressure feels. Then switch.',
        es: 'Hazle al otro un masaje lento en las manos, palma y dedos, preguntando si la presión está bien. Después, cambien.',
      },
    },
    {
      id: 'essentials.feet_in_your_lap',
      focus: 'comfort',
      level: 2,
      difficulty: 1,
      minutes: 10,
      needs: ['cushions', 'lotion'],
      title: { 'pt-BR': 'Pés no colo', en: 'Feet in your lap', es: 'Pies en el regazo' },
      text: {
        'pt-BR':
          'Um apoia os pés no colo do outro para uma massagem suave, com creme se quiserem. Depois, troquem, se os dois quiserem.',
        en: 'One rests their feet in the other’s lap for a gentle rub, with lotion if you like. Then switch, if you both want to.',
        es: 'Uno apoya los pies en el regazo del otro para un masaje suave, con crema si quieren. Después, cambien, si los dos quieren.',
      },
    },
    {
      id: 'essentials.quiet_together',
      focus: 'comfort',
      level: 2,
      difficulty: 1,
      minutes: 3,
      needs: ['cushions'],
      title: { 'pt-BR': 'Silêncio a dois', en: 'Quiet, together', es: 'Silencio para dos' },
      text: {
        'pt-BR':
          'Deitem lado a lado, de mãos dadas, por três minutos de silêncio. Sem celular e sem conversa.',
        en: 'Lie side by side, holding hands, for three minutes of quiet. No phones and no talking.',
        es: 'Acuéstense uno al lado del otro, tomados de la mano, durante tres minutos de silencio. Sin celular y sin hablar.',
      },
    },

    // Romance ---------------------------------------------------------------------------------
    {
      id: 'essentials.first_date_again',
      focus: 'romance',
      level: 1,
      difficulty: 3,
      minutes: 20,
      needs: ['planning'],
      title: {
        'pt-BR': 'Primeiro encontro, de novo',
        en: 'First date, again',
        es: 'Primera cita, otra vez',
      },
      text: {
        'pt-BR':
          'Planejem juntos uma versão pequena do primeiro encontro para repetir este mês: a mesma comida, a mesma música ou o mesmo lugar.',
        en: 'Plan together a small version of your first date to recreate this month: the same food, the same song or the same place.',
        es: 'Planeen juntos una versión pequeña de su primera cita para repetir este mes: la misma comida, la misma canción o el mismo lugar.',
      },
    },
    {
      id: 'essentials.toast_to_us',
      focus: 'romance',
      level: 1,
      difficulty: 1,
      minutes: 3,
      needs: ['drinks'],
      title: { 'pt-BR': 'Um brinde a nós', en: 'A toast to us', es: 'Un brindis por nosotros' },
      text: {
        'pt-BR': 'Levantem qualquer copo e cada um faz um brinde curtinho aos dois.',
        en: 'Raise any glass and each make a short toast to the two of you.',
        es: 'Levanten cualquier vaso y cada uno hace un brindis cortito por los dos.',
      },
    },
    {
      id: 'essentials.photo_with_a_story',
      focus: 'romance',
      level: 1,
      difficulty: 1,
      minutes: 10,
      needs: ['photo'],
      title: { 'pt-BR': 'Foto com história', en: 'A photo with a story', es: 'Foto con historia' },
      text: {
        'pt-BR':
          'Procurem uma foto dos dois e contem o que cada um lembra daquele dia que a foto não mostra.',
        en: 'Find a photo of the two of you and tell each other what you remember of that day that the photo doesn’t show.',
        es: 'Busquen una foto de los dos y cuéntense lo que cada uno recuerda de ese día que la foto no muestra.',
      },
    },
    {
      id: 'essentials.by_candlelight',
      focus: 'romance',
      level: 2,
      difficulty: 2,
      minutes: 15,
      needs: ['candle'],
      title: { 'pt-BR': 'À luz de velas', en: 'By candlelight', es: 'A la luz de las velas' },
      text: {
        'pt-BR':
          'Diminuam a luz, acendam uma vela se puderem e perguntem um ao outro: “quando você soube que gostava de mim?”',
        en: 'Dim the lights, light a candle if you can, and ask each other: “When did you know you liked me?”',
        es: 'Bajen la luz, enciendan una vela si pueden y pregúntense: “¿cuándo supiste que te gustaba?”',
      },
    },
    {
      id: 'essentials.hidden_love_note',
      focus: 'romance',
      level: 2,
      difficulty: 2,
      minutes: 10,
      needs: ['paper', 'planning'],
      title: { 'pt-BR': 'Bilhete escondido', en: 'A hidden love note', es: 'Una nota escondida' },
      text: {
        'pt-BR':
          'Cada um escreve um bilhete de amor curto e esconde num lugar onde o outro vai encontrar nesta semana.',
        en: 'Each write a short love note and hide it somewhere the other will find it this week.',
        es: 'Cada uno escribe una nota de amor corta y la esconde en un lugar donde el otro la encuentre esta semana.',
      },
    },
    {
      id: 'essentials.kiss_on_the_hand',
      focus: 'romance',
      level: 2,
      difficulty: 1,
      minutes: 2,
      needs: [],
      title: { 'pt-BR': 'Beijo na mão', en: 'A kiss on the hand', es: 'Un beso en la mano' },
      text: {
        'pt-BR':
          'Beije a mão do outro e depois a testa, devagar e com intenção. Depois, é a vez do outro.',
        en: 'Kiss your partner’s hand, then their forehead, slowly and with intention. Then it’s their turn.',
        es: 'Besa la mano del otro y después la frente, despacio y con intención. Luego es su turno.',
      },
    },
  ],
} satisfies ActivityPack

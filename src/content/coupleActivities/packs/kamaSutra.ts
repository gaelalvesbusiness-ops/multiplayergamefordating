import type { ActivityIllustration, ActivityPack, Texts } from '../types.ts'

/**
 * A DRAFT, awaiting the client's review: nothing here is approved. Activities adapted from the
 * Kama Sutra (Vatsyayana, public domain), from its chapter on embraces, the 64 arts, and its
 * advice on trust and on lovers' quarrels: retold in our own words, for two partners in the same
 * place, clothed, at levels 1 and 2, with nothing explicit. Its sexual chapters, positions
 * included, aren't adapted: that needs the client's, the lawyer's and each store's decision.
 *
 * A draft pack (types.ts): shown only in the builds that show drafts, marked as a draft, and off
 * in the database (20270101120000_add_couple_activity_catalogue.sql), so it's never drawn.
 *
 * Its pictures are drafts too, drawn in code (scripts/couple-activity-drafts.ts), never approved:
 * src/assets/couple-activities-drafts/kama_sutra/.
 */

const CREDIT =
  'Original draft drawn in code for the project (scripts/couple-activity-drafts.ts); awaiting the client’s review'

function draftPicture(alt: Texts): ActivityIllustration {
  return { alt, credit: CREDIT, approved: false }
}

export default {
  id: 'kama_sutra',
  restricted: false,
  draft: true,
  name: { 'pt-BR': 'Kama Sutra', en: 'Kama Sutra', es: 'Kama Sutra' },
  description: {
    'pt-BR': 'Abraços, as 64 artes e a confiança sem pressa, adaptados com delicadeza.',
    en: 'Embraces, the 64 arts and unhurried trust, gently adapted.',
    es: 'Abrazos, las 64 artes y la confianza sin prisa, adaptados con delicadeza.',
  },
  activities: [
    // Connection ------------------------------------------------------------------------------
    {
      id: 'kama_sutra.two_minute_portrait',
      focus: 'connection',
      level: 1,
      difficulty: 1,
      minutes: 10,
      needs: ['paper'],
      title: {
        'pt-BR': 'Retrato em dois minutos',
        en: 'Two-minute portrait',
        es: 'Retrato en dos minutos',
      },
      text: {
        'pt-BR':
          'Desenhem o rosto um do outro em dois minutos, sem tirar a caneta do papel. Troquem os retratos e digam o que cada desenho captou de verdade.',
        en: 'Draw each other’s face in two minutes without lifting the pen from the paper. Swap portraits and say what each drawing really caught.',
        es: 'Dibujen la cara del otro en dos minutos, sin levantar el bolígrafo del papel. Intercambien los retratos y digan qué captó de verdad cada dibujo.',
      },
      steps: [
        {
          'pt-BR': 'Sentem-se de frente, cada um com papel e caneta.',
          en: 'Sit facing each other, each with pen and paper.',
          es: 'Siéntense frente a frente, cada uno con papel y bolígrafo.',
        },
        {
          'pt-BR':
            'Marquem dois minutos e desenhem sem tirar a caneta do papel, quase sem olhar para ele.',
          en: 'Set two minutes and draw without lifting the pen, hardly looking at the paper.',
          es: 'Marquen dos minutos y dibujen sin levantar el bolígrafo, casi sin mirar el papel.',
        },
        {
          'pt-BR': 'Troquem os desenhos e digam um detalhe que o outro notou em vocês.',
          en: 'Swap drawings and each name one detail the other noticed in you.',
          es: 'Intercambien los dibujos y digan un detalle que el otro notó en ustedes.',
        },
      ],
      inspiration: {
        'pt-BR': 'Inspirado nas 64 artes do Kama Sutra, entre elas o desenho.',
        en: 'Inspired by the Kama Sutra’s 64 arts, drawing among them.',
        es: 'Inspirado en las 64 artes del Kama Sutra, entre ellas el dibujo.',
      },
      illustration: draftPicture({
        'pt-BR':
          'Dois perfis em linha dourada, um de frente para o outro, desenhados num traço só.',
        en: 'Two profiles in a single gold line, facing each other.',
        es: 'Dos perfiles en una sola línea dorada, uno frente al otro.',
      }),
    },
    {
      id: 'kama_sutra.milk_and_water',
      focus: 'connection',
      level: 2,
      difficulty: 2,
      minutes: 10,
      needs: ['cushions'],
      title: { 'pt-BR': 'Leite e água', en: 'Milk and water', es: 'Leche y agua' },
      text: {
        'pt-BR':
          'Sentem-se bem juntos, num abraço tranquilo, e cada um conta algo que pegou do outro: um jeito, uma palavra, um gosto. Como leite e água, que se misturam.',
        en: 'Sit close together in a calm embrace and each name something you’ve picked up from the other: a habit, a word, a taste. Like milk and water, you blend.',
        es: 'Siéntense muy juntos, en un abrazo tranquilo, y cada uno cuente algo que tomó del otro: un gesto, una palabra, un gusto. Como leche y agua, que se mezclan.',
      },
      steps: [
        {
          'pt-BR': 'Escolham um lugar confortável e sentem-se lado a lado, bem perto.',
          en: 'Choose a comfortable spot and sit side by side, very close.',
          es: 'Elijan un lugar cómodo y siéntense lado a lado, muy cerca.',
        },
        {
          'pt-BR': 'Abracem-se com calma e respirem juntos por um minuto.',
          en: 'Hold each other calmly and breathe together for a minute.',
          es: 'Abrácense con calma y respiren juntos durante un minuto.',
        },
        {
          'pt-BR': 'Cada um conta três coisas que pegou do outro desde que se conhecem.',
          en: 'Each name three things you’ve picked up from the other since you met.',
          es: 'Cada uno cuente tres cosas que tomó del otro desde que se conocen.',
        },
      ],
      inspiration: {
        'pt-BR':
          'Inspirado no abraço “leite e água” do capítulo sobre abraços do Kama Sutra, adaptado sem nada explícito.',
        en: 'Inspired by the “milk and water” embrace in the Kama Sutra’s chapter on embraces, adapted with nothing explicit.',
        es: 'Inspirado en el abrazo “leche y agua” del capítulo sobre los abrazos del Kama Sutra, adaptado sin nada explícito.',
      },
      illustration: draftPicture({
        'pt-BR':
          'Duas correntes, uma marfim e uma rubi, girando juntas dentro de um círculo dourado.',
        en: 'Two streams, one ivory and one ruby, swirling together inside a gold circle.',
        es: 'Dos corrientes, una marfil y una rubí, girando juntas dentro de un círculo dorado.',
      }),
    },
    // Affection -------------------------------------------------------------------------------
    {
      id: 'kama_sutra.twining_creeper',
      focus: 'affection',
      level: 2,
      difficulty: 1,
      minutes: 3,
      needs: ['space'],
      title: {
        'pt-BR': 'Abraço da trepadeira',
        en: 'The twining creeper',
        es: 'El abrazo de la enredadera',
      },
      text: {
        'pt-BR':
          'De pé, um envolve o outro como a trepadeira envolve a árvore, com os braços em volta dos ombros, e fica olhando nos olhos do outro. Depois, troquem.',
        en: 'Standing, one of you wraps around the other the way a creeper wraps a tree, arms around the shoulders, holding the other’s gaze. Then switch.',
        es: 'De pie, uno envuelve al otro como la enredadera envuelve al árbol, con los brazos sobre los hombros, sosteniendo la mirada. Después, cambien.',
      },
      steps: [
        {
          'pt-BR': 'Fiquem de pé, de frente, bem perto um do outro.',
          en: 'Stand facing each other, very close.',
          es: 'Pónganse de pie, frente a frente, muy cerca.',
        },
        {
          'pt-BR':
            'Quem é a trepadeira envolve o outro com os braços e encosta o rosto no peito ou no ombro.',
          en: 'Whoever is the creeper wraps their arms around the other and rests their face on the chest or shoulder.',
          es: 'Quien es la enredadera envuelve al otro con los brazos y apoya la cara en el pecho o el hombro.',
        },
        {
          'pt-BR':
            'Depois de um minuto, levantem o olhar e fiquem assim, em silêncio. Troquem os papéis.',
          en: 'After a minute, look up and stay like that in silence. Swap roles.',
          es: 'Después de un minuto, levanten la mirada y quédense así, en silencio. Cambien los papeles.',
        },
      ],
      inspiration: {
        'pt-BR': 'Inspirado no abraço da trepadeira, um dos abraços de pé do Kama Sutra.',
        en: 'Inspired by the twining creeper, one of the Kama Sutra’s standing embraces.',
        es: 'Inspirado en el abrazo de la enredadera, uno de los abrazos de pie del Kama Sutra.',
      },
      illustration: draftPicture({
        'pt-BR': 'Uma trepadeira rubi subindo em espiral por um tronco dourado, com folhas.',
        en: 'A ruby vine spiralling up a slender gold trunk, with leaves.',
        es: 'Una enredadera rubí que sube en espiral por un tronco dorado, con hojas.',
      }),
    },
    {
      id: 'kama_sutra.climbing_the_tree',
      focus: 'affection',
      level: 2,
      difficulty: 2,
      minutes: 3,
      needs: ['space'],
      title: { 'pt-BR': 'Subir na árvore', en: 'Climbing the tree', es: 'Subir al árbol' },
      text: {
        'pt-BR':
          'De pé, um apoia um pé de leve sobre o pé do outro, fica na ponta do outro pé e se ergue num abraço, como quem sobe numa árvore para alcançar um beijo.',
        en: 'Standing, one of you rests a foot lightly on the other’s foot, rises on tiptoe and climbs into a hug, as if climbing a tree to reach a kiss.',
        es: 'De pie, uno apoya suavemente un pie sobre el pie del otro, se pone de puntillas y sube a un abrazo, como quien trepa a un árbol para alcanzar un beso.',
      },
      steps: [
        {
          'pt-BR': 'Fiquem de pé, de frente, num chão firme e sem nada por perto.',
          en: 'Stand facing each other on firm ground, with nothing in the way.',
          es: 'Pónganse de pie, frente a frente, en un suelo firme y sin nada cerca.',
        },
        {
          'pt-BR':
            'Quem sobe apoia um pé de leve sobre o pé do outro e segura nos ombros do outro com cuidado.',
          en: 'Whoever climbs rests one foot lightly on the other’s and holds on to the shoulders carefully.',
          es: 'Quien sube apoya un pie suavemente sobre el del otro y se sujeta de los hombros con cuidado.',
        },
        {
          'pt-BR':
            'Na ponta do pé, aproximem os rostos para um beijo no rosto ou na testa. Troquem, se os dois quiserem.',
          en: 'On tiptoe, bring your faces together for a kiss on the cheek or forehead. Switch, if you both want to.',
          es: 'De puntillas, acerquen las caras para un beso en la mejilla o la frente. Cambien, si los dos quieren.',
        },
      ],
      inspiration: {
        'pt-BR': 'Inspirado no abraço “subir na árvore” do capítulo sobre abraços do Kama Sutra.',
        en: 'Inspired by the “climbing a tree” embrace in the Kama Sutra’s chapter on embraces.',
        es: 'Inspirado en el abrazo “subir al árbol” del capítulo sobre los abrazos del Kama Sutra.',
      },
      illustration: draftPicture({
        'pt-BR': 'Uma árvore dourada cujos dois galhos se curvam e se encontram num abraço.',
        en: 'A gold tree whose two branches curve towards each other and meet in an embrace.',
        es: 'Un árbol dorado cuyas dos ramas se curvan y se encuentran en un abrazo.',
      }),
    },
    // Communication ---------------------------------------------------------------------------
    {
      id: 'kama_sutra.completing_the_verse',
      focus: 'communication',
      level: 1,
      difficulty: 2,
      minutes: 10,
      needs: ['paper'],
      title: { 'pt-BR': 'Completar o verso', en: 'Finish the verse', es: 'Completar el verso' },
      text: {
        'pt-BR':
          'Um começa um verso sobre o outro, uma linha só, e o outro completa com a segunda. Façam quatro versos, alternando quem começa, e leiam o poema no fim.',
        en: 'One of you starts a verse about the other, a single line, and the other finishes it. Write four, taking turns to start, and read the poem at the end.',
        es: 'Uno empieza un verso sobre el otro, una sola línea, y el otro lo completa con la segunda. Escriban cuatro, turnándose para empezar, y lean el poema al final.',
      },
      steps: [
        {
          'pt-BR': 'Peguem papel e caneta, ou o bloco de notas do celular.',
          en: 'Take pen and paper, or a notes app.',
          es: 'Tomen papel y bolígrafo, o las notas del celular.',
        },
        {
          'pt-BR': 'Um escreve a primeira linha; o outro escreve a segunda, sem pensar demais.',
          en: 'One writes the first line; the other writes the second, without overthinking.',
          es: 'Uno escribe la primera línea; el otro escribe la segunda, sin pensarlo demasiado.',
        },
        {
          'pt-BR': 'Depois de quatro versos, leiam o poema em voz alta, um verso cada.',
          en: 'After four verses, read the poem aloud, a verse each.',
          es: 'Después de cuatro versos, lean el poema en voz alta, un verso cada uno.',
        },
      ],
      inspiration: {
        'pt-BR':
          'Inspirado nas 64 artes do Kama Sutra, entre elas completar versos começados por outra pessoa.',
        en: 'Inspired by the Kama Sutra’s 64 arts, among them finishing verses someone else began.',
        es: 'Inspirado en las 64 artes del Kama Sutra, entre ellas completar versos que otra persona empezó.',
      },
      illustration: draftPicture({
        'pt-BR':
          'Um livro aberto com duas linhas, uma dourada e uma rubi, que se encontram no meio.',
        en: 'An open book with two lines, one gold and one ruby, meeting in the middle.',
        es: 'Un libro abierto con dos líneas, una dorada y una rubí, que se encuentran en el centro.',
      }),
    },
    {
      id: 'kama_sutra.mending_a_quarrel',
      focus: 'communication',
      level: 2,
      difficulty: 3,
      minutes: 20,
      needs: ['privacy'],
      title: { 'pt-BR': 'Fazer as pazes', en: 'Making up', es: 'Hacer las paces' },
      text: {
        'pt-BR':
          'Lembrem uma briga pequena, já passada. Cada um diz o que sentiu e uma coisa que faria diferente, sem interromper. Terminem com um abraço, se os dois quiserem.',
        en: 'Recall a small argument that’s behind you. Each say what you felt and one thing you’d do differently, without interrupting. End with a hug, if you both want to.',
        es: 'Recuerden una pelea pequeña, ya pasada. Cada uno diga qué sintió y una cosa que haría distinto, sin interrumpir. Terminen con un abrazo, si los dos quieren.',
      },
      steps: [
        {
          'pt-BR': 'Escolham juntos uma briga pequena, já resolvida, nada que ainda doa.',
          en: 'Choose together a small argument that’s settled, nothing that still hurts.',
          es: 'Elijan juntos una pelea pequeña, ya resuelta, nada que todavía duela.',
        },
        {
          'pt-BR': 'Cada um fala por dois minutos enquanto o outro só escuta.',
          en: 'Each talk for two minutes while the other only listens.',
          es: 'Cada uno habla dos minutos mientras el otro solo escucha.',
        },
        {
          'pt-BR':
            'Digam uma coisa que vão fazer da próxima vez. Se algo pesar, parem e deixem para outro dia.',
          en: 'Each name one thing you’ll do next time. If it gets heavy, stop and leave it for another day.',
          es: 'Digan una cosa que harán la próxima vez. Si algo pesa, paren y déjenlo para otro día.',
        },
      ],
      inspiration: {
        'pt-BR': 'Inspirado no que o Kama Sutra diz sobre as brigas dos amantes e a reconciliação.',
        en: 'Inspired by what the Kama Sutra says about lovers’ quarrels and making peace.',
        es: 'Inspirado en lo que el Kama Sutra dice sobre las peleas de los amantes y la reconciliación.',
      },
      illustration: draftPicture({
        'pt-BR': 'Um círculo rubi partido em duas metades, unidas de novo por uma linha de ouro.',
        en: 'A ruby circle broken in two halves, joined again by a line of gold.',
        es: 'Un círculo rubí partido en dos mitades, unidas de nuevo por una línea de oro.',
      }),
    },
    // Trust -----------------------------------------------------------------------------------
    {
      id: 'kama_sutra.scents_eyes_closed',
      focus: 'trust',
      level: 1,
      difficulty: 1,
      minutes: 10,
      needs: ['scents'],
      title: {
        'pt-BR': 'Aromas de olhos fechados',
        en: 'Scents, eyes closed',
        es: 'Aromas con los ojos cerrados',
      },
      text: {
        'pt-BR':
          'Um fecha os olhos; o outro oferece três aromas da cozinha, um de cada vez. Adivinhe cada um e conte a lembrança que ele traz. Depois, troquem.',
        en: 'One of you closes their eyes; the other offers three kitchen scents, one at a time. Guess each one and share the memory it brings back. Then switch.',
        es: 'Uno cierra los ojos; el otro le ofrece tres aromas de la cocina, uno por vez. Adivine cada uno y cuente el recuerdo que le trae. Después, cambien.',
      },
      steps: [
        {
          'pt-BR':
            'Quem oferece separa três aromas sem o outro ver: café, canela, uma fruta, uma erva.',
          en: 'Whoever offers picks three scents unseen: coffee, cinnamon, a fruit, a herb.',
          es: 'Quien ofrece elige tres aromas sin que el otro vea: café, canela, una fruta, una hierba.',
        },
        {
          'pt-BR': 'Aproxime cada um devagar, sem encostar no rosto, e espere o palpite.',
          en: 'Bring each one close slowly, without touching the face, and wait for the guess.',
          es: 'Acerque cada uno despacio, sin tocar la cara, y espere la respuesta.',
        },
        {
          'pt-BR': 'Contem a lembrança que cada aroma trouxe. Troquem os papéis.',
          en: 'Share the memory each scent brought back. Swap roles.',
          es: 'Cuenten el recuerdo que trajo cada aroma. Cambien los papeles.',
        },
      ],
      inspiration: {
        'pt-BR': 'Inspirado nas 64 artes do Kama Sutra, entre elas o preparo de perfumes.',
        en: 'Inspired by the Kama Sutra’s 64 arts, perfume-making among them.',
        es: 'Inspirado en las 64 artes del Kama Sutra, entre ellas la preparación de perfumes.',
      },
      illustration: draftPicture({
        'pt-BR': 'Uma xícara de onde sobem três fios de aroma: dourado, rubi e marfim.',
        en: 'A cup with three wisps of scent rising from it: gold, ruby and ivory.',
        es: 'Una taza de la que suben tres hilos de aroma: dorado, rubí y marfil.',
      }),
    },
    {
      id: 'kama_sutra.three_evenings',
      focus: 'trust',
      level: 2,
      difficulty: 3,
      minutes: 20,
      needs: ['planning', 'privacy'],
      title: { 'pt-BR': 'Confiança sem pressa', en: 'Trust, unhurried', es: 'Confianza sin prisa' },
      text: {
        'pt-BR':
          'Combinem três noites desta semana. Em cada uma, um pequeno passo de proximidade escolhido pelos dois: conversar, dar as mãos, um abraço longo. Qualquer um pode pausar.',
        en: 'Pick three evenings this week. On each, take one small step closer that you both choose: talking, holding hands, a long hug. Either of you can pause at any time.',
        es: 'Acuerden tres noches de esta semana. En cada una, un pequeño paso de cercanía que elijan los dos: conversar, tomarse de las manos, un abrazo largo. Cualquiera puede pausar.',
      },
      steps: [
        {
          'pt-BR': 'Escolham juntos as três noites e o passo de cada uma.',
          en: 'Choose the three evenings together, and the step for each.',
          es: 'Elijan juntos las tres noches y el paso de cada una.',
        },
        {
          'pt-BR': 'Em cada noite, façam só o passo combinado, sem pressa.',
          en: 'On each evening, do only the step you agreed, unhurried.',
          es: 'Cada noche, hagan solo el paso acordado, sin prisa.',
        },
        {
          'pt-BR':
            'No fim de cada noite, digam um ao outro como foi. Mudar ou parar o plano é sempre possível.',
          en: 'At the end of each evening, tell each other how it went. Changing or stopping the plan is always fine.',
          es: 'Al final de cada noche, cuéntense cómo fue. Cambiar o detener el plan siempre está bien.',
        },
      ],
      inspiration: {
        'pt-BR':
          'Inspirado nos conselhos do Kama Sutra sobre criar confiança aos poucos, sem pressa.',
        en: 'Inspired by the Kama Sutra’s advice on building trust little by little, without hurry.',
        es: 'Inspirado en los consejos del Kama Sutra sobre crear confianza poco a poco, sin prisa.',
      },
      illustration: draftPicture({
        'pt-BR': 'Três luas douradas, cada uma um pouco mais cheia, sobre um horizonte rubi.',
        en: 'Three gold moons, each a little fuller, above a ruby horizon.',
        es: 'Tres lunas doradas, cada una un poco más llena, sobre un horizonte rubí.',
      }),
    },
    // Comfort ---------------------------------------------------------------------------------
    {
      id: 'kama_sutra.sesame_and_rice',
      focus: 'comfort',
      level: 2,
      difficulty: 1,
      minutes: 5,
      needs: ['cushions'],
      title: { 'pt-BR': 'Gergelim e arroz', en: 'Sesame and rice', es: 'Sésamo y arroz' },
      text: {
        'pt-BR':
          'Deitem-se lado a lado no sofá, de roupa e bem confortáveis, braços e pernas entrelaçados como gergelim misturado ao arroz. Fiquem assim cinco minutos, em silêncio.',
        en: 'Lie side by side on the sofa, fully clothed and comfortable, arms and legs entwined like sesame mixed with rice. Stay that way for five quiet minutes.',
        es: 'Recuéstense lado a lado en el sofá, vestidos y cómodos, con brazos y piernas entrelazados como sésamo mezclado con arroz. Quédense así cinco minutos, en silencio.',
      },
      steps: [
        {
          'pt-BR': 'Ajeitem almofadas ou uma manta para os dois ficarem confortáveis.',
          en: 'Arrange cushions or a blanket so you’re both comfortable.',
          es: 'Acomoden cojines o una manta para que los dos estén a gusto.',
        },
        {
          'pt-BR': 'Entrelacem braços e pernas sem apertar: ninguém deve ficar desconfortável.',
          en: 'Entwine arms and legs without squeezing: nobody should be uncomfortable.',
          es: 'Entrelacen brazos y piernas sin apretar: nadie debe quedar incómodo.',
        },
        {
          'pt-BR': 'Fiquem cinco minutos em silêncio. Se alguém quiser se mexer, tudo bem.',
          en: 'Stay five minutes in silence. If either of you wants to move, that’s fine.',
          es: 'Quédense cinco minutos en silencio. Si alguien quiere moverse, está bien.',
        },
      ],
      inspiration: {
        'pt-BR':
          'Inspirado no abraço “gergelim e arroz” do capítulo sobre abraços do Kama Sutra, adaptado sem nada explícito.',
        en: 'Inspired by the “sesame and rice” embrace in the Kama Sutra’s chapter on embraces, adapted with nothing explicit.',
        es: 'Inspirado en el abrazo “sésamo y arroz” del capítulo sobre los abrazos del Kama Sutra, adaptado sin nada explícito.',
      },
      illustration: draftPicture({
        'pt-BR':
          'Grãos de arroz marfim e sementes escuras de gergelim misturados em forma de coração.',
        en: 'Ivory grains of rice and dark sesame seeds mixed together in the shape of a heart.',
        es: 'Granos de arroz marfil y semillas oscuras de sésamo mezclados en forma de corazón.',
      }),
    },
    {
      id: 'kama_sutra.combing_hair',
      focus: 'comfort',
      level: 2,
      difficulty: 2,
      minutes: 10,
      needs: ['comb'],
      title: { 'pt-BR': 'Pentear com calma', en: 'Slow hair brushing', es: 'Peinar con calma' },
      text: {
        'pt-BR':
          'Um se senta; o outro penteia ou acaricia o cabelo com calma, perguntando se está bom. Se quiserem, uma trança ou um penteado simples. Depois, troquem.',
        en: 'One of you sits; the other slowly brushes or strokes the hair, asking how it feels. Try a braid or a simple style, if you like. Then switch.',
        es: 'Uno se sienta; el otro le peina o acaricia el pelo con calma, preguntando si está bien. Si quieren, una trenza o un peinado sencillo. Después, cambien.',
      },
      steps: [
        {
          'pt-BR': 'Quem recebe se senta confortável; quem penteia fica atrás.',
          en: 'Whoever receives sits comfortably; whoever brushes sits or stands behind.',
          es: 'Quien recibe se sienta a gusto; quien peina se coloca detrás.',
        },
        {
          'pt-BR': 'Penteie devagar, das pontas para a raiz, perguntando sobre a força.',
          en: 'Brush slowly, from the ends up, asking about the pressure.',
          es: 'Peine despacio, de las puntas a la raíz, preguntando por la fuerza.',
        },
        {
          'pt-BR': 'Com cabelo curto, vale um carinho na cabeça. Troquem os papéis.',
          en: 'With short hair, a gentle head rub works too. Swap roles.',
          es: 'Con pelo corto, vale una caricia en la cabeza. Cambien los papeles.',
        },
      ],
      inspiration: {
        'pt-BR': 'Inspirado nas 64 artes do Kama Sutra, entre elas cuidar do cabelo e enfeitá-lo.',
        en: 'Inspired by the Kama Sutra’s 64 arts, among them dressing and adorning the hair.',
        es: 'Inspirado en las 64 artes del Kama Sutra, entre ellas cuidar y adornar el pelo.',
      },
      illustration: draftPicture({
        'pt-BR': 'Mechas de cabelo em linhas douradas e onduladas, com um pente rubi.',
        en: 'Strands of hair in flowing gold lines, with a ruby comb.',
        es: 'Mechones de pelo en líneas doradas y onduladas, con un peine rubí.',
      }),
    },
    // Romance ---------------------------------------------------------------------------------
    {
      id: 'kama_sutra.moon_and_stars',
      focus: 'romance',
      level: 1,
      difficulty: 1,
      minutes: 15,
      needs: ['sky'],
      title: { 'pt-BR': 'Lua e estrelas', en: 'Moon and stars', es: 'Luna y estrellas' },
      text: {
        'pt-BR':
          'Olhem o céu juntos, de uma janela ou lá fora. Cada um aponta uma estrela, a lua ou uma nuvem e inventa uma pequena história sobre vocês dois a partir dela.',
        en: 'Look at the sky together, from a window or outside. Each point out a star, the moon or a cloud and make up a little story about the two of you from it.',
        es: 'Miren el cielo juntos, desde una ventana o afuera. Cada uno señale una estrella, la luna o una nube e invente una pequeña historia sobre ustedes dos.',
      },
      steps: [
        {
          'pt-BR': 'Escolham um lugar com vista do céu e apaguem as luzes de perto, se puderem.',
          en: 'Find a spot with a view of the sky and dim the lights nearby, if you can.',
          es: 'Busquen un lugar con vista al cielo y apaguen las luces cercanas, si pueden.',
        },
        {
          'pt-BR': 'Cada um escolhe algo no céu e dá um nome para ele.',
          en: 'Each choose something in the sky and give it a name.',
          es: 'Cada uno elige algo en el cielo y le pone un nombre.',
        },
        {
          'pt-BR': 'Contem a história que esse nome lembra: um sonho, uma viagem, um plano a dois.',
          en: 'Tell the story the name brings to mind: a dream, a trip, a plan for two.',
          es: 'Cuenten la historia que ese nombre les recuerda: un sueño, un viaje, un plan para dos.',
        },
      ],
      inspiration: {
        'pt-BR':
          'Inspirado no Kama Sutra, que descreve amantes olhando a lua juntos e conversando com carinho.',
        en: 'Inspired by the Kama Sutra, which describes lovers gazing at the moon together and talking tenderly.',
        es: 'Inspirado en el Kama Sutra, que describe a los amantes mirando la luna juntos y conversando con cariño.',
      },
      illustration: draftPicture({
        'pt-BR': 'Uma lua crescente dourada e estrelas, vistas por uma janela em arco.',
        en: 'A gold crescent moon and stars, seen through an arched window.',
        es: 'Una luna creciente dorada y estrellas, vistas por una ventana en arco.',
      }),
    },
    {
      id: 'kama_sutra.garland_gift',
      focus: 'romance',
      level: 1,
      difficulty: 2,
      minutes: 20,
      needs: ['small_things'],
      title: {
        'pt-BR': 'Guirlanda de presente',
        en: 'A garland gift',
        es: 'Una guirnalda de regalo',
      },
      text: {
        'pt-BR':
          'Cada um faz para o outro um pequeno enfeite com o que tiver em casa: flores, fitas, papel dobrado. Entreguem juntos, cada um com uma frase sobre o que ele quer dizer.',
        en: 'Each make the other a small garland or keepsake from whatever is at home: flowers, ribbon, folded paper. Exchange them, each with a sentence about what it means.',
        es: 'Cada uno hace para el otro un pequeño adorno con lo que tenga en casa: flores, cintas, papel doblado. Entréguenlos juntos, con una frase sobre lo que significa.',
      },
      steps: [
        {
          'pt-BR': 'Combinem quinze minutos, cada um num canto da casa.',
          en: 'Agree on fifteen minutes, each in a different corner of the home.',
          es: 'Acuerden quince minutos, cada uno en un rincón de la casa.',
        },
        {
          'pt-BR': 'Façam o enfeite com o que houver: não precisa ficar perfeito.',
          en: 'Make the keepsake from whatever there is: it needn’t be perfect.',
          es: 'Hagan el adorno con lo que haya: no hace falta que quede perfecto.',
        },
        {
          'pt-BR': 'Entreguem ao mesmo tempo e digam o que cada detalhe significa.',
          en: 'Exchange them at the same time and say what each detail means.',
          es: 'Entréguenlos al mismo tiempo y digan qué significa cada detalle.',
        },
      ],
      inspiration: {
        'pt-BR': 'Inspirado nas 64 artes do Kama Sutra, entre elas fazer guirlandas de flores.',
        en: 'Inspired by the Kama Sutra’s 64 arts, garland-making among them.',
        es: 'Inspirado en las 64 artes del Kama Sutra, entre ellas hacer guirnaldas de flores.',
      },
      illustration: draftPicture({
        'pt-BR': 'Uma guirlanda redonda de flores rubi e folhas douradas.',
        en: 'A round garland of ruby flowers and gold leaves.',
        es: 'Una guirnalda redonda de flores rubí y hojas doradas.',
      }),
    },
  ],
} satisfies ActivityPack

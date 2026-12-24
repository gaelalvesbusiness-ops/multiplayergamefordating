import { act, ask } from '../build.ts'
import type { StandardCard } from '../types.ts'

/**
 * Provocative: teasing, desire and daring, always suggestive and never explicit or graphic. Every
 * card has a Provocante (+3) option, so they're dealt only in level 3 games, between two players
 * who can both enter the 18+ area. Kisses are talked about or described, never asked for.
 */
export default [
  {
    id: 'provocative.unshared_wish',
    category: 'provocative',
    options: {
      a: act(
        1,
        'Faça um elogio inesperado ao seu par.',
        'Pay your partner an unexpected compliment.',
        'Hazle un cumplido inesperado a tu pareja.',
      ),
      b: act(
        3,
        'Conte ao seu par uma vontade que você ainda não compartilhou.',
        'Tell your partner about a desire you haven’t shared yet.',
        'Cuéntale a tu pareja un deseo que aún no has compartido.',
      ),
    },
  },
  {
    id: 'provocative.weak_spot',
    category: 'provocative',
    options: {
      a: ask(
        2,
        'Qual é o seu maior ponto fraco quando alguém quer te seduzir?',
        'What’s your biggest weakness when someone tries to seduce you?',
        '¿Cuál es tu mayor debilidad cuando alguien intenta seducirte?',
      ),
      b: ask(
        3,
        'Que lugar inesperado você acha que tem o clima perfeito para um momento a dois?',
        'Which unexpected place do you think has the perfect mood for a moment for two?',
        '¿Qué lugar inesperado crees que tiene el ambiente perfecto para un momento a solas?',
      ),
    },
  },
  {
    id: 'provocative.perfect_kiss',
    category: 'provocative',
    options: {
      a: ask(
        2,
        'Como seria, para você, o primeiro beijo perfeito?',
        'What would the perfect first kiss be like for you?',
        '¿Cómo sería para ti el primer beso perfecto?',
      ),
      b: act(
        3,
        'Descreva ao seu par, em detalhes, como seria um beijo inesquecível.',
        'Describe to your partner, in detail, what an unforgettable kiss would be like.',
        'Describe a tu pareja, con detalle, cómo sería un beso inolvidable.',
      ),
    },
  },
  {
    id: 'provocative.slowly',
    category: 'provocative',
    options: {
      a: act(
        2,
        'Diga ao seu par, bem devagar, algo que você nunca disse em voz alta.',
        'Tell your partner, very slowly, something you’ve never said out loud.',
        'Dile a tu pareja, muy despacio, algo que nunca has dicho en voz alta.',
      ),
      b: act(
        3,
        'Diga baixinho ao seu par o que você faria num encontro só de vocês dois.',
        'Softly tell your partner what you’d do on a date with just the two of you.',
        'Dile bajito a tu pareja lo que harías en una cita solo para ustedes dos.',
      ),
    },
  },
  {
    id: 'provocative.boldest_date',
    category: 'provocative',
    options: {
      a: ask(
        3,
        'Qual é a ideia de encontro mais ousada que você ainda não viveu?',
        'What’s the boldest date idea you’ve never tried?',
        '¿Cuál es la idea de cita más atrevida que aún no has vivido?',
      ),
      b: ask(
        3,
        'O que deixa você sem graça e com vontade ao mesmo tempo?',
        'What makes you blush and want more at the same time?',
        '¿Qué te sonroja y te deja con ganas al mismo tiempo?',
      ),
    },
  },
  {
    id: 'provocative.seduction_style',
    category: 'provocative',
    options: {
      a: ask(
        2,
        'Na sedução, você é mais de olhares, de palavras ou de atitude?',
        'When seducing, are you more about looks, words or attitude?',
        'Al seducir, ¿eres más de miradas, de palabras o de actitud?',
      ),
      b: act(
        3,
        'Seduza o seu par só com palavras, por 30 segundos.',
        'Seduce your partner with words alone, for 30 seconds.',
        'Seduce a tu pareja solo con palabras, durante 30 segundos.',
      ),
    },
  },
  {
    id: 'provocative.daring_secret',
    category: 'provocative',
    options: {
      a: ask(
        3,
        'Qual é o segredo mais provocante que você poderia contar agora?',
        'What’s the most daring secret you could tell right now?',
        '¿Cuál es el secreto más atrevido que podrías contar ahora?',
      ),
      b: ask(
        3,
        'Em que momento você se sentiu mais irresistível?',
        'When have you felt most irresistible?',
        '¿Cuándo te has sentido más irresistible?',
      ),
    },
  },
  {
    id: 'provocative.double_meaning',
    category: 'provocative',
    options: {
      a: act(
        2,
        'Provoque o seu par com uma frase de duplo sentido, sem perder a elegância.',
        'Tease your partner with a double entendre, without losing your class.',
        'Provoca a tu pareja con una frase de doble sentido, sin perder la elegancia.',
      ),
      b: act(
        3,
        'Diga ao seu par três coisas que te dão vontade de chegar mais perto.',
        'Tell your partner three things that make you want to get closer.',
        'Dile a tu pareja tres cosas que te dan ganas de acercarte más.',
      ),
    },
  },
  {
    id: 'provocative.beyond_looks',
    category: 'provocative',
    options: {
      a: ask(
        3,
        'Que tipo de conversa atrai você mais do que qualquer aparência?',
        'What kind of conversation attracts you more than any looks could?',
        '¿Qué tipo de conversación te atrae más que cualquier apariencia?',
      ),
      b: ask(
        3,
        'Qual é o elogio mais ousado que você gostaria de receber?',
        'What’s the boldest compliment you’d like to receive?',
        '¿Cuál es el cumplido más atrevido que te gustaría recibir?',
      ),
    },
  },
  {
    id: 'provocative.unforgettable_night',
    category: 'provocative',
    options: {
      a: ask(
        2,
        'Como começa uma noite que você nunca vai esquecer?',
        'How does a night you’ll never forget begin?',
        '¿Cómo empieza una noche que nunca olvidarás?',
      ),
      b: act(
        3,
        'Conte ao seu par o clima de uma noite perfeita a dois: luz, música e cenário.',
        'Tell your partner the mood of a perfect night for two: lighting, music and setting.',
        'Cuéntale a tu pareja el ambiente de una noche perfecta para dos: luz, música y escenario.',
      ),
    },
  },
  {
    id: 'provocative.confession',
    category: 'provocative',
    options: {
      a: act(
        3,
        'Confesse um pensamento ousado que você teve durante este jogo.',
        'Confess a daring thought you’ve had during this game.',
        'Confiesa un pensamiento atrevido que hayas tenido durante este juego.',
      ),
      b: ask(
        3,
        'O que o seu par poderia fazer agora que deixaria você sem palavras?',
        'What could your partner do right now that would leave you speechless?',
        '¿Qué podría hacer tu pareja ahora mismo que te dejaría sin palabras?',
      ),
    },
  },
  {
    id: 'provocative.rule_to_break',
    category: 'provocative',
    options: {
      a: ask(
        3,
        'Que regra de encontro você adoraria quebrar?',
        'Which dating rule would you love to break?',
        '¿Qué regla de las citas te encantaría romper?',
      ),
      b: ask(
        3,
        'Qual é a coisa mais espontânea que você faria por uma noite inesquecível?',
        'What’s the most spontaneous thing you’d do for an unforgettable night?',
        '¿Qué es lo más espontáneo que harías por una noche inolvidable?',
      ),
    },
  },
  {
    id: 'provocative.slow_burn',
    category: 'provocative',
    options: {
      a: ask(
        2,
        'Devagar e com suspense ou intenso desde o começo? Por quê?',
        'Slow and suspenseful or intense from the start? Why?',
        '¿Despacio y con suspense o intenso desde el principio? ¿Por qué?',
      ),
      b: act(
        3,
        'Descreva ao seu par o momento exato em que você sentiu que havia clima entre vocês.',
        'Describe to your partner the exact moment you felt there was something between you.',
        'Describe a tu pareja el momento exacto en que sentiste que había química entre ustedes.',
      ),
    },
  },
  {
    id: 'provocative.seductive_line',
    category: 'provocative',
    options: {
      a: act(
        3,
        'Diga ao seu par a frase mais sedutora que conseguir, olhando nos olhos.',
        'Say the most seductive line you can to your partner, looking them in the eye.',
        'Dile a tu pareja la frase más seductora que se te ocurra, mirándola a los ojos.',
      ),
      b: act(
        3,
        'Revele ao seu par o que você imaginou na primeira vez que conversaram.',
        'Tell your partner what you imagined the first time you talked.',
        'Revela a tu pareja lo que imaginaste la primera vez que hablaron.',
      ),
    },
  },
  {
    id: 'provocative.look_as_invitation',
    category: 'provocative',
    options: {
      a: ask(
        3,
        'O que transforma um simples olhar em um convite?',
        'What turns a simple look into an invitation?',
        '¿Qué convierte una simple mirada en una invitación?',
      ),
      b: ask(
        3,
        'Que parte de um encontro você faria durar a noite toda?',
        'Which part of a date would you stretch out all night?',
        '¿Qué parte de una cita alargarías toda la noche?',
      ),
    },
  },
] satisfies StandardCard[]

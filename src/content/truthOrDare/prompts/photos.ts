import type { Prompt } from '../types.ts'

/**
 * Photos, for the view-once photo segment: an ordinary picture the player whose turn it is takes
 * and sends, which the other player can see once (add_view_once_photos.sql). Places, things and a
 * funny face, never anyone else and never anything intimate. Only levels 1 and 2, whatever the
 * game's level: the database refuses a photo prompt above Divertido.
 */
export default [
  {
    id: 'photo.view_from_where_you_are',
    level: 1,
    text: {
      'pt-BR': 'Tire uma foto da vista de onde você está agora, do jeito que ela está.',
      en: 'Take a photo of the view from where you are right now, just as it is.',
      es: 'Toma una foto de la vista desde donde estás ahora, tal como está.',
    },
  },
  {
    id: 'photo.something_that_made_you_smile',
    level: 1,
    text: {
      'pt-BR': 'Mande uma foto de algo perto de você que te fez sorrir hoje.',
      en: 'Send a photo of something near you that made you smile today.',
      es: 'Manda una foto de algo cerca de ti que te hizo sonreír hoy.',
    },
  },
  {
    id: 'photo.mug_you_use_most',
    level: 1,
    text: {
      'pt-BR': 'Fotografe a caneca ou o copo que você mais usa.',
      en: 'Take a photo of the mug or cup you use the most.',
      es: 'Fotografía la taza o el vaso que más usas.',
    },
  },
  {
    id: 'photo.something_in_your_favourite_colour',
    level: 1,
    text: {
      'pt-BR': 'Encontre por perto algo da sua cor favorita e mande uma foto.',
      en: 'Find something nearby in your favourite colour and send a photo of it.',
      es: 'Encuentra cerca algo de tu color favorito y manda una foto.',
    },
  },
  {
    id: 'photo.sky_right_now',
    level: 1,
    text: {
      'pt-BR': 'Tire uma foto do céu agora, pela janela ou lá fora.',
      en: 'Take a photo of the sky right now, through a window or outside.',
      es: 'Toma una foto del cielo ahora, por la ventana o afuera.',
    },
  },
  {
    id: 'photo.object_with_a_story',
    level: 1,
    text: {
      'pt-BR': 'Fotografe um objeto que tem uma história e conte essa história em voz alta.',
      en: 'Take a photo of an object with a story behind it, then tell the story out loud.',
      es: 'Fotografía un objeto que tenga una historia y cuéntala en voz alta.',
    },
  },
  {
    id: 'photo.most_dramatic_face',
    level: 2,
    text: {
      'pt-BR': 'Faça a sua cara mais dramática de novela e mande a foto.',
      en: 'Pull your most dramatic soap-opera face and send the photo.',
      es: 'Pon tu cara más dramática de telenovela y manda la foto.',
    },
  },
  {
    id: 'photo.strangest_thing_within_reach',
    level: 2,
    text: {
      'pt-BR': 'Mande uma foto da coisa mais estranha que está ao seu alcance agora.',
      en: 'Send a photo of the strangest thing within reach right now.',
      es: 'Manda una foto de lo más raro que tengas al alcance ahora.',
    },
  },
  {
    id: 'photo.copy_an_emoji',
    level: 2,
    text: {
      'pt-BR': 'Imite um emoji com o rosto e tire a foto: a outra pessoa adivinha qual é.',
      en: 'Copy an emoji with your face and take the photo: the other person guesses which.',
      es: 'Imita un emoji con la cara y toma la foto: la otra persona adivina cuál es.',
    },
  },
  {
    id: 'photo.tiny_work_of_art',
    level: 2,
    text: {
      'pt-BR': 'Monte uma pequena obra de arte com três coisas por perto e fotografe.',
      en: 'Make a tiny work of art from three things nearby, then take a photo of it.',
      es: 'Arma una pequeña obra de arte con tres cosas cercanas y fotografíala.',
    },
  },
  {
    id: 'photo.shoes_as_film_characters',
    level: 2,
    text: {
      'pt-BR': 'Fotografe os seus sapatos como se fossem personagens de um filme.',
      en: 'Take a photo of your shoes as if they were characters in a film.',
      es: 'Fotografía tus zapatos como si fueran personajes de una película.',
    },
  },
  {
    id: 'photo.mystery_close_up',
    level: 2,
    text: {
      'pt-BR':
        'Tire uma foto bem de perto de algo da casa: a outra pessoa tenta adivinhar o que é.',
      en: 'Take a close-up photo of something at home: the other person tries to guess what it is.',
      es: 'Toma una foto muy de cerca de algo de casa: la otra persona intenta adivinar qué es.',
    },
  },
] satisfies Prompt[]

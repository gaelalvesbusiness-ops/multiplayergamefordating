-- The cards in English and Spanish, beside the Portuguese.
--
-- Each card keeps one id and one place in the deck, so both players in a room
-- draw the same card and each reads it in their own language. `body` stays the
-- Brazilian Portuguese text; `translations` holds the others, by language code.
-- A language that isn't there falls back to English, then to the Portuguese.
--
-- Same rules as before: for adults, but never explicit, and written to work
-- whatever the players' genders. The other player is "your partner" in English
-- and "tu pareja" in Spanish, as "seu par" is in Portuguese. Players can read a
-- card's translations only while it's in play in one of their games, as with
-- its body.
--
-- To undo this:
--   alter table public.game_cards drop column translations;
--   drop function private.card_translations_are_valid(jsonb);

-- Language codes that may be added later are allowed now, so adding one is only
-- a data change. Each text follows the same length rule as `body`.
create function private.card_translations_are_valid(translations jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select jsonb_typeof(translations) = 'object'
    and not exists (
      select 1
      from jsonb_each(translations) as translation (language, text)
      where translation.language not in ('en', 'es', 'ja', 'fr', 'de', 'it')
        or jsonb_typeof(translation.text) <> 'string'
        or char_length(translation.text #>> '{}') not between 1 and 200
    );
$$;

revoke execute on function private.card_translations_are_valid(jsonb) from public;
-- The check below runs with the rights of whoever changes a card, whichever
-- column they change. The owner always can. The secret key (service_role) has to
-- be allowed to, or it couldn't change any card at all. Players can't change
-- cards, so they don't need it.
grant execute on function private.card_translations_are_valid(jsonb) to service_role;

alter table public.game_cards
  add column translations jsonb not null default '{}'
  constraint game_cards_translations_valid check (
    private.card_translations_are_valid(translations)
  );

grant select (translations) on public.game_cards to authenticated;

update public.game_cards as card
set translations = jsonb_build_object('en', translated.en, 'es', translated.es)
from (
  values
    ('q01',
      'What small thing can turn your whole day around?',
      '¿Qué cosa pequeña puede cambiarte el día entero?'),
    ('q02',
      'Which of your opinions has changed the most in the last five years?',
      '¿Qué opinión tuya ha cambiado más en los últimos cinco años?'),
    ('q03',
      'What did you believe for far too long before finding out it wasn’t true?',
      '¿Qué creíste durante demasiado tiempo antes de descubrir que no era verdad?'),
    ('q04',
      'If you could relive one ordinary day, which would you choose?',
      'Si pudieras volver a vivir un día cualquiera, ¿cuál elegirías?'),
    ('q05',
      'What talent of yours does hardly anyone know about?',
      '¿Qué talento tuyo casi nadie conoce?'),
    ('q06',
      'What would the people close to you say you never back down on? Are they right?',
      '¿En qué dirían las personas cercanas a ti que no das el brazo a torcer? ¿Tienen razón?'),
    ('q07',
      'What compliment have you never forgotten?',
      '¿Qué cumplido nunca has olvidado?'),
    ('q08',
      'What’s the best bad decision you’ve ever made?',
      '¿Cuál ha sido la mejor mala decisión que has tomado?'),
    ('q09',
      'What do you wish people asked you about more often?',
      '¿Sobre qué te gustaría que la gente te preguntara más a menudo?'),
    ('q10',
      'A free evening, no spending limit and no alarm tomorrow. What do you do?',
      'Una noche libre, sin límite de gastos y sin despertador mañana. ¿Qué haces?'),
    ('q11',
      'What was your first impression of your partner? How has it changed?',
      '¿Cuál fue tu primera impresión de tu pareja? ¿Cómo ha cambiado?'),
    ('q12',
      'What would you like to be braver about?',
      '¿En qué te gustaría tener más valor?'),
    ('c01',
      'Describe your day so far in the voice of a film trailer.',
      'Describe tu día hasta ahora con la voz de un tráiler de cine.'),
    ('c02',
      'Give your partner three honest compliments. None of them can be about looks.',
      'Hazle tres cumplidos sinceros a tu pareja. Ninguno puede ser sobre su aspecto.'),
    ('c03',
      'Sell your partner the object nearest to you. You have 30 seconds.',
      'Véndele a tu pareja el objeto que tengas más cerca. Tienes 30 segundos.'),
    ('c04',
      'Hum a song until your partner guesses it. If they can’t, switch songs.',
      'Tararea una canción hasta que tu pareja la adivine. Si no lo logra, cambia de canción.'),
    ('c05',
      'Raise a glass of whatever’s nearby and toast your partner.',
      'Levanta un vaso de lo que tengas a mano y haz un brindis por tu pareja.'),
    ('c06',
      'Say the alphabet backwards, starting at Z. See how far you get.',
      'Di el abecedario al revés, empezando por la Z. A ver hasta dónde llegas.'),
    ('c07',
      'Tell a story together, one word at a time, until someone laughs.',
      'Cuenten una historia entre los dos, una palabra cada vez, hasta que alguien se ría.'),
    ('c08',
      'Draw your partner in 30 seconds without looking at the paper. Then show them the drawing.',
      'Dibuja a tu pareja en 30 segundos sin mirar el papel. Después muéstrale el dibujo.'),
    ('c09',
      'Keep a straight face for 30 seconds while your partner tries to make you laugh.',
      'Aguanta la risa durante 30 segundos mientras tu pareja intenta hacerte reír.'),
    ('c10',
      'Invent a secret sign just for the two of you. Use it before the game ends.',
      'Inventen una señal secreta solo de ustedes. Úsenla antes de que termine el juego.'),
    ('c11',
      'Give a one-minute tour of wherever you are, as if it were a famous museum.',
      'Haz un recorrido de un minuto por el lugar donde estás, como si fuera un museo famoso.'),
    ('c12',
      'Teach your partner something in one minute: a word, a trick or a useless fact.',
      'Enséñale algo a tu pareja en un minuto: una palabra, un truco o un dato inútil.')
) as translated (id, en, es)
where card.id = translated.id;

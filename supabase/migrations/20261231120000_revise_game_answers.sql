-- Respostas na rodada, revised (Milestone 3, final review of 24 December 2026). Content only: no
-- table, function or right changes.
--
--   * Verdade ou Desafio. Answers are hidden until both players have answered (reveal_together)
--     only for the activities made to be answered at the same moment: a countdown, a word said
--     "on three", rock, paper, scissors, a race and a guess whose answers are compared. Every
--     other prompt both players answer ("Cada um responde", and the surprises done together)
--     shows each answer as soon as it's sent, like the quiz. As in
--     src/content/truthOrDare/responses.ts; tests/gameResponses.test.ts checks the two agree.
--   * Cartas da Sedução. The challenges done with words, though they don't say "tell" or
--     "describe" (a love letter, a chat-up line, a compliment, an invitation, a promise, a plan),
--     can have a written answer too, as in src/content/seductionCards/responses.ts. The answer is
--     optional, as before: turns, points and "done" don't change.
--
-- An answer already sent and still hidden, in a round on screen when this is applied, is shown at
-- once if its prompt is no longer one answered at the same moment: the same as if it had been sent
-- after. Nothing else changes for games being played.

update public.truth_or_dare_prompts
set reveal_together = false
where reveal_together
  and id not in (
    'special.guess_the_other_persons_habit',
    'surprise.countdown_favourite_time_of_day',
    'surprise.rock_paper_scissors_best_of_three',
    'surprise.three_things_in_common_race',
    'surprise.one_word_for_the_mood'
  );

update public.truth_or_dare_prompts
set reveal_together = true
where id in (
  'special.guess_the_other_persons_habit',
  'surprise.countdown_favourite_time_of_day',
  'surprise.rock_paper_scissors_best_of_three',
  'surprise.three_things_in_common_race',
  'surprise.one_word_for_the_mood'
);

update public.seduction_cards
set option_a_answer = true
where kind = 'standard'
  and id in (
    'romance.love_letter',
    'provocative.unshared_wish',
    'provocative.double_meaning',
    'couples.thank_you',
    'couples.promises',
    'couples.date_night'
  );

update public.seduction_cards
set option_b_answer = true
where kind = 'standard'
  and id in (
    'flirt.pickup_line',
    'flirt.wink',
    'flirt.unforgettable_compliment',
    'flirt.first_move',
    'provocative.seduction_style',
    'couples.how_we_met',
    'couples.promises'
  );

-- Flirting replaces friendly gestures (Milestone 3, Step 1).
--
-- The client asked for "Flerte" in place of "Gestos amigáveis": tasteful, playful gestures between
-- two matched players instead of a wave or a thumbs up. The interaction itself doesn't change. It
-- is still the 'social' kind of public.interactions, its gestures are still the 'gestures'
-- category of public.predefined_messages, and everything that guards it stays as it is: both
-- players must say yes, either can stop, blocking and reporting work as before, the limits are the
-- same, and a request waits 48 hours (let_match_invitations_wait_two_days.sql).
--
-- Only the list of gestures changes:
--
--   * Ten flirting gestures are added, after the old ones. Like every message, only the id is
--     sent and stored; each app shows it in its own player's language (src/i18n/locales/*/
--     messages.ts), with the action's name on the button (interactions.flirt.actions).
--   * The eight friendly gestures are switched off, not deleted (add_message_catalog.sql: ids
--     never change and are never reused). They can't be sent any more, here or in a themed
--     experience, but those already sent keep their meaning in every history.
--   * The one 18+ theme whose description promised "friendly gestures" now says flirting. The
--     other themes that offer gestures don't name them.
--
-- Every gesture stays 'general': a wink, a blown kiss or a compliment, nothing explicit. Matches,
-- and so flirting, exist only between verified adults while discovery is switched on.
--
-- To undo this: switch the friendly gestures back on and these ten off (is_active), and put the
-- theme's description back (add_themed_experiences.sql). The ten can't be deleted once sent:
-- interaction_messages and experience messages refer to them.

insert into public.predefined_messages (id, category, interaction_kind, sort_order) values
  ('gestures.glances', 'gestures', 'social', 9),
  ('gestures.wink', 'gestures', 'social', 10),
  ('gestures.kiss', 'gestures', 'social', 11),
  ('gestures.teasing_smile', 'gestures', 'social', 12),
  ('gestures.compliment', 'gestures', 'social', 13),
  ('gestures.interest', 'gestures', 'social', 14),
  ('gestures.hint', 'gestures', 'social', 15),
  ('gestures.dare', 'gestures', 'social', 16),
  ('gestures.curiosity', 'gestures', 'social', 17),
  ('gestures.surprise', 'gestures', 'social', 18);

update public.predefined_messages
set is_active = false
where id in (
  'gestures.wave', 'gestures.fist_bump', 'gestures.thumbs_up', 'gestures.smile',
  'gestures.laugh', 'gestures.celebrate', 'gestures.good_luck', 'gestures.cheer'
);

-- The relaxed hangout theme keeps its name; only its description changes, in each language. The
-- themes come with the 18+ area (add_themed_experiences.sql), which a project may not have yet,
-- such as the live project while it has only Steps 1-5: there's nothing to change there then. If
-- the area is added to such a project later, run this update there once it is.
do $$
begin
  if to_regclass('public.experience_themes') is not null then
    update public.experience_themes
    set labels = labels
      || jsonb_build_object('pt-BR', (labels -> 'pt-BR') || jsonb_build_object('description',
        'Sem pressa e sem pressão: conversa leve, um pouco de flerte e um jogo rápido se der vontade.'))
      || jsonb_build_object('en', (labels -> 'en') || jsonb_build_object('description',
        'No rush, no pressure: easy conversation, a little flirting and a quick game if you feel like it.'))
      || jsonb_build_object('es', (labels -> 'es') || jsonb_build_object('description',
        'Sin prisa y sin presión: conversación ligera, un poco de coqueteo y una partida rápida si les apetece.'))
    where id = 'relaxed_social';
  end if;
end;
$$;

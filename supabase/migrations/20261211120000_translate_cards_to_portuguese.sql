-- The game is now in Brazilian Portuguese, so the cards are too.
--
-- Same cards, same ids and same rules as before: for adults, but never explicit.
-- They're written so they work whatever the players' genders, and they call the
-- other player "seu par". Games in progress keep their place, because they only
-- hold the cards' ids.

update public.game_cards as card
set body = translated.body
from (
  values
    ('q01', 'Que coisa pequena consegue mudar o seu dia inteiro?'),
    ('q02', 'Qual opinião sua mais mudou nos últimos cinco anos?'),
    ('q03', 'Em que você acreditou por tempo demais antes de descobrir que não era verdade?'),
    ('q04', 'Se pudesse reviver um dia comum, qual você escolheria?'),
    ('q05', 'Que talento seu quase ninguém conhece?'),
    ('q06', 'Em que as pessoas próximas diriam que você não dá o braço a torcer? Elas têm razão?'),
    ('q07', 'Qual elogio você nunca esqueceu?'),
    ('q08', 'Qual foi a melhor má decisão que você já tomou?'),
    ('q09', 'Sobre o que você queria que as pessoas te perguntassem mais vezes?'),
    ('q10', 'Uma noite livre, sem limite de gastos e sem despertador amanhã. O que você faz?'),
    ('q11', 'Qual foi sua primeira impressão do seu par? Como ela mudou?'),
    ('q12', 'Em que você gostaria de ter mais coragem?'),
    ('c01', 'Descreva seu dia até agora com a voz de um trailer de cinema.'),
    ('c02', 'Faça três elogios sinceros ao seu par. Nenhum pode ser sobre aparência.'),
    ('c03', 'Venda para o seu par o objeto mais próximo de você. Você tem 30 segundos.'),
    ('c04', 'Cantarole uma música até seu par adivinhar. Se não rolar, troque de música.'),
    ('c05', 'Erga um copo do que tiver por perto e faça um brinde ao seu par.'),
    ('c06', 'Diga o alfabeto de trás para a frente, começando pelo Z. Veja até onde você chega.'),
    ('c07', 'Contem uma história a dois, uma palavra de cada vez, até alguém rir.'),
    ('c08', 'Desenhe seu par em 30 segundos sem olhar para o papel. Depois mostre o desenho.'),
    ('c09', 'Segure o riso por 30 segundos enquanto seu par tenta fazer você rir.'),
    ('c10', 'Inventem um sinal secreto só de vocês. Usem antes de o jogo acabar.'),
    ('c11', 'Faça um tour de um minuto pelo lugar onde você está, como se fosse um museu famoso.'),
    ('c12', 'Ensine algo ao seu par em um minuto: uma palavra, um truque ou uma curiosidade inútil.')
) as translated (id, body)
where card.id = translated.id;

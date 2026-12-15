# Platform compliance

Milestone 2, Step 6. Written on 15 December 2026, for the client and their lawyer, and for whoever submits the apps to the stores.

What the app stores, Brazilian law and the AI providers say about an 18+ area like this one, and what that means for each way the app reaches players. **This is not legal advice, and it doesn't establish that the app complies with anything.** The stores decide at review, and some questions can only be answered by a lawyer in Brazil ([below](#questions-for-the-lawyer)). Nothing in the app hides the area, or behaves differently for reviewers.

The official sources were read on 15 December 2026 ([sources](#sources)). Each point is marked:

- **Verified:** read in the official source on 15 December 2026.
- **Unchanged:** as Step 1 found, and checked again.
- **New:** changed since Step 1, or missed by it.
- **Not verified:** the source couldn't be read in full.

## In short

- **What's built fits the stores' rules as far as can be told before review:**
  - adults only, after a strong check;
  - only between two players who matched;
  - six non-explicit themes;
  - predefined messages;
  - consent each time;
  - blocking, reporting and published guidelines.

  It also needs the right age ratings, the area described in full in the review notes, and a real age-verification provider.

- **What the client may have wanted beyond it can't be in the store apps:** explicit content, suggestive art, erotic AI. See [what can't be built](themed-experiences.md#what-the-client-asked-for-that-cant-be-built).
- **The biggest open question is Brazilian law.** The ECA Digital's decree lists, among services barred to minors, those "whose main purpose is to arrange meetings or start relationships of a sexual nature". If the app, or its area, falls under that, the law asks for highly reliable age checks and effective blocking of minors, under the data protection authority's rules. Only a lawyer can say.
- **The dates:** the authority (ANPD) gives platforms until **17 March 2027** to adapt, and says enforcement starts on **18 March 2027**. Apple wants new age-rating answers from every app by **12 January 2027**. Google's Age Signals start returning age information for players in Brazil "on a mandatory basis" in **January 2027**.

## What changed since Step 1

- **New:** Decree 12.880, Art. 15, §1, X lists as barred to children and adolescents "serviços ou aplicações com finalidade precípua de marcar encontros ou iniciar relacionamentos de cunho sexual". §2 requires preventing minors from creating accounts, and finding and removing accounts they run. The ANPD's guide treats everything in Art. 15, §1 as high risk, needing "mecanismos eficazes de verificação de idade, independentemente do sinal de idade recebido". Step 1 didn't cover this article. Its text hasn't changed since March 2026.
- **New:** Decree Art. 16, §4 treats "interação com sistemas que permitam diálogos … de forma artificial ou automatizada, de teor sexualmente explícito … ou em contexto erótico" as pornographic content.
- **New:** the ANPD's deadline. Its pages say platforms "têm até 17 de março de 2027 para se adaptar às orientações e aos parâmetros estabelecidos pela ANPD" (government news, 10 December 2026), and "Ações de fiscalização: A partir de 18 de março/2027" (the ANPD's ECA Digital page). _Not verified:_ the text of the decision itself (Despacho Decisório 35/2026) in the official gazette.
- **New:** Google Play's Age Signals. The strongest levels are returned "only in the regulated regions where age verification is mandatory (for example, US-TX)". Brazil gets age information "on a mandatory basis" from January 2027, but that isn't said to be verified. For the level most Brazilian adults would get, "Google may or may not have confirmed this information." So treat it as declared.
- **New:** Apple says an 18+ app must still check ages "in regions where legally required … with the Declared Age Range API". Brazil is one (Apple's news of 24 February 2026).
- **Unchanged:** Apple's App Review Guidelines (last updated 16 October 2026), Google Play's policies, the ECA Digital itself, and the AI providers' terms.

## Apple App Store

**Verified.** The rules that matter:

- **1.1.4:** bars "overtly sexual or pornographic material", defined as "explicit descriptions or displays of sexual organs or activities intended to stimulate erotic rather than aesthetic or emotional feelings", and "This includes 'hookup' apps".
- **1.2, user-generated content:** "A method for filtering objectionable material", "A mechanism to report offensive content and timely responses to concerns", "The ability to block abusive users", and "Published contact information". It bars apps used "primarily for pornographic content, Chatroulette-style experiences, random or anonymous chat, objectification of real people (such as 'hot-or-not' voting)".
- **1.2.1(a):** apps must "use an age restriction mechanism based on verified or declared age". 4.7.5 says the same of chatbots.
- **2.3.1(a):** "All new features… must be described with specificity in the Notes for Review".
- **2.3.6:** "Answer the age rating questions… honestly".
- **2.3.8:** icons and screenshots must "adhere to a 4+ age rating even if your app is rated higher".
- **2.5.19:** "Don't include any hidden, dormant, or undocumented features". Apple's note of 16 October 2026 extends this to "adding features or functionality that weren't included in the version of the app that was submitted to App Review".
- **4.3(b):** dating is "well established… we will not accept new submissions unless they offer a meaningfully different or improved experience".
- **5.1.1:** a privacy policy, and account deletion. **5.1.2(i):** "clearly disclose where personal data will be shared with third parties, including with third-party AI, and obtain explicit permission".
- **Age ratings** (news of 2 November 2026):
  - **Dating and Relationships:** "Features that enable dating or relationship connections between real people and/or a virtual companion that engages a user in sexual or romantic content." It has "a minimum age rating of 18+", and in Brazil "an A18 rating for Dating and Relationships". "All apps must have these declarations completed by January 12, 2027."
  - **Sexual Content or Nudity:** "Non-explicit" may include "mild romantic intimacy, implied sexual activity, or erotic or sensual dialog". Graphic content leaves an app "Unrated", and "An Unrated app can't be published on the App Store."
  - **New, in the questionnaire:** "Age Assurance". May include the Declared Age Range API, age estimation, or verification with a government ID.
- **Brazil** (24 February 2026): Apple will "block users in Australia, Brazil, and Singapore from downloading apps rated 18+ unless they have been confirmed to be adults through reasonable methods", and "developers may have separate obligations to independently confirm that their users are adults".
- **Declared Age Range** is "based on information declared by a person, or their parent or guardian, and may be confirmed using a method like a credit card or government ID. You are solely responsible for ensuring compliance". _Not verified:_ the documentation's web page wouldn't display, so its data file and the FAQ were read instead.

**How Step 6 fits:**

- matched adults only;
- six non-explicit themes, with no pictures of people;
- predefined messages, so there's nothing to filter;
- blocking and reporting in the room;
- guidelines;
- no random or anonymous rooms;
- no rating of people.

**Before submitting:**

- answer the questionnaire honestly: Dating and Relationships (18+, A18 in Brazil), and whatever the themes count as under Sexual Content, which for these is at most "mild romantic intimacy";
- describe the 18+ area in full in the review notes, with how to reach it and a test account that can;
- add Declared Age Range as one layer, and the real verification provider as the check;
- keep icons and screenshots at 4+;
- publish contact information.

**Unresolved:**

- whether 4.3(b) accepts the app as "meaningfully different";
- how Apple treats a feature that's present but switched off at review (2.5.19). The area must be in the reviewed build, described, and reachable by the reviewer, and must never be switched on in a build that wasn't reviewed with it.

## Google Play

**Verified.** The Developer Program Policy is effective 9 December 2026. Nothing relevant changed in Google's timeline since then.

- **Sexual content:** "We don't allow apps that contain or promote sexual content or profanity, including pornography", or "any content or services intended to be sexually gratifying". Its examples include "sexually suggestive poses in which the subject is nude, blurred or minimally clothed" and "illustrations of sex acts, or sexually suggestive poses". There's no exception for dating apps.
- **User-generated content:**
  - terms players accept before creating content;
  - moderation;
  - "an in-app system for reporting and blocking objectionable UGC and users", including blocking for "1:1 user interaction with specific users";
  - incidental sexual content "hidden by default behind filters that require at least two user actions";
  - "Apps whose primary purpose is featuring objectionable UGC will be removed".
- **Age-restricted features:** apps whose core is dating must use "Play Console functionality and tools to block minors". "Simple age gates that can be easily circumvented may not be considered reasonable."
- **Restrict Minor Access:** users "determined to be under 18 will not be able to search for, download or purchase the app". That's a store filter, based on the Google account's age, not a verification.
- **Child Safety Standards**, for "apps in the Social and Dating categories":
  - published standards against child sexual abuse and exploitation;
  - "an in-app mechanism for user feedback";
  - acting on child sexual abuse material;
  - complying with the law;
  - a named point of contact.
- **AI-generated content:** prevent "the generation of Restricted Content"; "Apps that generate content using AI must contain in-app user reporting or flagging features". Its examples of a violation include "Generative AI applications primarily intended to be sexually gratifying".
- **Brazil:** "Google Play is blocking or filtering 18+ rated apps and games for users in Brazil that are determined to be minors". And "You are responsible for determining how the Digital ECA applies to your app".
- **Age Signals** (beta): mandatory in Brazil from January 2027. Data from it may be used "only… to provide age-appropriate content and experiences", not for "advertising, marketing, user profiling, or analytics".

**How Step 6 fits:**

- nothing suggestive: the theme looks are gradients and icons, the avatars are Milestone 1's, and the messages are general;
- blocking and reporting in each room;
- predefined messages only;
- strong checks before entry.

Google's rule is stricter than Apple's: no theme, gesture or picture may be "intended to be sexually gratifying".

**Before submitting:**

- turn on Restrict Minor Access;
- publish Child Safety Standards with a point of contact;
- answer the content rating honestly;
- describe the area in the review notes, with a test account;
- add Age Signals as one layer from January 2027, not as the check.

**Unresolved:** how a reviewer would read "Romantic atmosphere" and "Couples' conversation". The client should approve the themes' texts and looks against Google's wording.

## The web app

The same app, at the same address, with the same 18+ area and the same rules. No store reviews it. Brazilian law applies the same way, and the decree (Art. 26, §2) says websites must also "aferir a idade". The web app depends on the provider's check just as the store apps do. No web build is deployed.

## Brazilian law

**The ECA Digital** (Lei 15.211/2025) has been in force since 17 March 2026. **Unchanged:**

- **Art. 9:** keep minors away from content and services barred to them, with "mecanismos confiáveis de verificação de idade a cada acesso do usuário ao conteúdo, produto ou serviço…, vedada a autodeclaração" (§1). The app's design follows this: a strong check, never self-declaration, and a recent one for each use ([age eligibility](age-eligibility.md#how-long-a-check-counts)).
- **Art. 1, sole paragraph, III:** "acesso provável" by minors includes services with a "significativo grau de risco", "especialmente no caso de produtos ou serviços que tenham por finalidade permitir a interação social". **For the lawyer.**

**Decree 12.880** (18 March 2026), not amended. **Verified:**

- **Art. 2:** age checks "de alto grau de confiabilidade, nos termos estabelecidos pela ANPD" (V). Self-declaration means "sem evidências adicionais para confirmar a veracidade ou a titularidade" (VII).
- **Art. 11:** chatbots must be "transparentes… quanto a seu caráter sintético e automatizado". Rubi is always labelled an AI.
- **Art. 15:** for barred content and services, "implementar mecanismos eficazes de verificação de idade" and "impedir efetivamente o acesso". §1 VIII is pornography, IX escort services, X sexual dating ([above](#what-changed-since-step-1)).
- **Art. 16, §1:** this covers previews, images, titles and captions too. §4 covers erotic AI dialogue.
- **Art. 24:** age-check data must not be traceable, and (§3) document images must be "eliminada de modo imediato e irreversível".
- **Art. 25, §4:** where rules differ, "a alternativa mais protetiva".
- **Art. 26, §2:** websites must also check ages.
- **Art. 47:** a child safety impact assessment, with a published summary.

**The ANPD's guide on age assurance**, version 3 (December 2026). **Unchanged:**

- self-declaration "é vedada nos casos de produtos, serviços, funcionalidades e conteúdos proibidos";
- a CPF or RG number "equipara-se à autodeclaração";
- Art. 15, §1 is high risk, needing "verificação de idade com alto grau de robustez, acurácia e confiabilidade";
- facial estimation needs an age buffer (its example is 5 years) and liveness, tied to the "conta ou sessão do usuário";
- "each access" isn't defined. It suggests a "credencial verificável ou atributo etário reutilizável", and asking for a password or code "inclusive após determinado período de inatividade".

**How Step 6 fits:**

- **High assurance:** only a document, or a CPF with a face, counts, recorded by the provider.
- **No self-declaration:** neither a date of birth nor a CPF on its own counts.
- **Recency:** a check no more than 24 hours old.
- **Minors kept out:** a report that someone seems under 18 pauses them at once.
- **No images kept:** none would be stored.

**Missing:**

- the provider itself;
- the lawyer's view of whether Art. 15, §1, X applies;
- the impact assessment;
- the privacy notice.

## AI providers

**Unchanged.** The area has no AI in it, and the companion isn't part of it.

- **Anthropic's usage policy** (effective 8 December 2026) applies "to all users and use cases". "Do Not Generate Sexually Explicit Content" includes "Engage in erotic chats". Companion bots must disclose that they're AI "at the beginning of each chat session or in the product interface".
- **OpenAI** (usage policies effective 20 November 2026; Model Spec of 29 October 2026): "should not generate erotica… except in scientific, historical, news, artistic or other contexts". OpenAI is "exploring how to let developers and users generate erotica… through the API and ChatGPT". _Not verified:_ no adult mode has launched, according to its official pages.
- **Google Gemini:** bars "Sexually explicit content — for example, content created for the purpose of pornography or sexual gratification". Its API terms require users to "be 18", and bar apps "directed towards or… likely to be accessed by individuals under the age of 18".

So an erotic or romantic-sexual companion isn't possible with these providers, and in Brazil would count as pornography under the decree. The companion stays as Step 5 built it.

## What stays out, everywhere

From the rules above. None of these is built, and none should be:

- explicit or erotic rooms, gestures, messages or AI;
- framing the app or the area as "hookup";
- random or anonymous rooms;
- rating people;
- image or video uploads;
- hidden or dormant features, or features switched on remotely without having been reviewed;
- links to adult sites.

## Not disguising anything

As the brief said, and as Apple (2.5.19) and Google (Deceptive Behavior) require:

- **The area is in the app's code, in every build, and named for what it is:** "18+ area" / "Área 18+" / "Área +18".
- **The switch exists so that nothing is offered before the age checks, the lawyer and the stores allow it.** It's not there to hide anything from reviewers. A build submitted for review must have the area described in the review notes, and a reviewer must be able to reach it. It must not be switched on in a build that wasn't reviewed with it.
- **The app doesn't check who is looking.** It behaves the same for reviewers, testers and players. There's no hidden route into the area, and nothing in it that the store's review wouldn't see.

## Questions for the lawyer

1. Does Decree 12.880, Art. 15, §1, X ("finalidade precípua de marcar encontros ou iniciar relacionamentos de cunho sexual") apply to the app, or to its 18+ area as built? Is the answer different for the area and for the rest of the app?
2. What does "a cada acesso" (ECA Digital, Art. 9, §1) require in practice: a check at each session, after inactivity, or a reusable credential? Is 24 hours acceptable?
3. Can Apple's confirmed age range, or Google's age signals, be one layer of the check, alongside the provider?
4. Do Art. 1, sole paragraph, III (likely access), Decree Art. 11 (chatbots) and Art. 47 (impact assessment) apply, and what do they require?
5. Is 17 March 2027 the deadline for every duty, or only the start of enforcement?
6. Is a player's choice of themes, or any future preference ([consent and boundaries](consent-and-boundaries.md#preference-categories-that-would-need-approval)), sensitive personal data under the LGPD? What does that require?
7. The wording of the guidelines, the consent notice and the privacy notes, and how long each record is kept ([D17](../step-1/decisions-required.md#d17-how-long-data-is-kept)).

## Decisions for the client

- Approve the six themes, their texts and looks against Google's wording, or ask for changes.
- Accept that the store apps can't have explicit features or an erotic AI, with any mainstream provider ([D2](../step-1/decisions-required.md#d2-whether-to-build-explicit-adult-content-at-all-and-when), [D14](../step-1/decisions-required.md#d14-sexually-explicit-ai)).
- Choose the age-verification provider ([D5](../step-1/decisions-required.md#d5-age-assurance-method-and-provider)).
- Decide who moderates, and how ([D16](../step-1/decisions-required.md#d16-moderation)).

## Sources

All read on 15 December 2026.

**Apple:**

- [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [Developer news](https://developer.apple.com/news/), including [92th7e5i](https://developer.apple.com/news/?id=92th7e5i), [vvzx6cul](https://developer.apple.com/news/?id=vvzx6cul), [yxkh08us](https://developer.apple.com/news/?id=yxkh08us) and [f5zj08ey](https://developer.apple.com/news/?id=f5zj08ey)
- [Age ratings values and definitions](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions)
- [Age assurance](https://developer.apple.com/support/age-assurance/)
- [Declared Age Range](https://developer.apple.com/documentation/declaredagerange/) ([data file](https://developer.apple.com/tutorials/data/documentation/declaredagerange.json))

**Google:**

- Play Console Help, [18977446](https://support.google.com/googleplay/android-developer/answer/18977446), [9878810](https://support.google.com/googleplay/android-developer/answer/9878810), [9876937](https://support.google.com/googleplay/android-developer/answer/9876937), [16302250](https://support.google.com/googleplay/android-developer/answer/16302250), [16838200](https://support.google.com/googleplay/android-developer/answer/16838200), [9867159](https://support.google.com/googleplay/android-developer/answer/9867159), [14747720](https://support.google.com/googleplay/android-developer/answer/14747720), [13985936](https://support.google.com/googleplay/android-developer/answer/13985936), [14094294](https://support.google.com/googleplay/android-developer/answer/14094294) and [6223646](https://support.google.com/googleplay/android-developer/answer/6223646)
- [Policy timeline](https://support.google.com/googleplay/android-developer/table/12921780)
- [Regional protections](https://developer.android.com/distribute/age-appropriate-experiences/regional-protections)
- Age Signals: [overview](https://developer.android.com/google/play/age-signals/overview) and [responses](https://developer.android.com/google/play/age-signals/understand-age-signals-responses)

**Brazil:**

- [Lei 15.211/2025 (ECA Digital)](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15211.htm)
- [Decreto 12.880/2026](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/D12880.htm)
- [ANPD, Guia de mecanismos de aferição de idade](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-mecanismos-de-afericao-de-idade.pdf/@@display-file/file)
- [ANPD, ECA Digital](https://www.gov.br/anpd/pt-br/assuntos/eca-digital)
- [Secom, 10 December 2026](https://www.gov.br/secom/pt-br/acompanhe-a-secom/noticias/2026/12/anpd-publica-guia-sobre-mecanismos-de-afericao-de-idade-e-estende-prazo-para-plataformas-se-adaptarem)
- [ANPD, Conselho Diretor, CD 38/2026](https://www.gov.br/anpd/pt-br/assuntos/deliberacoes-do-conselho-diretor/circuitos-deliberativos-ano-2026/cd-38-2026-votos.pdf/@@display-file/file)

**AI providers:**

- [Anthropic Usage Policy](https://www.anthropic.com/legal/aup)
- [OpenAI usage policies](https://openai.com/policies/usage-policies/)
- [OpenAI Model Spec, 29 October 2026](https://model-spec.openai.com/2026-10-29.html)
- [Google generative AI prohibited use policy](https://policies.google.com/terms/generative-ai/use-policy)
- [Google AI Studio terms](https://aistudio.google.com/docs/terms)

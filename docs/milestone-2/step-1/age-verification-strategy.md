# Age verification strategy

Milestone 2, Step 1. Written on 13 December 2026. Sources read on the same day.

**Today the app only screens age.** At sign-up a player types a date of birth and ticks "I'm 18 or over"; the database refuses anyone younger and then discards the date ([audit](existing-system-audit.md#authentication-and-sessions)). That's self-declaration. Brazilian law now bans self-declaration for services restricted to adults, and the planned features make this app one. So the app needs real age verification.

**Everything below is proposed.** The client chooses the method, the provider and when checks happen (D5, D6, D7), with a Brazilian lawyer's advice (D18). This isn't legal advice.

## What Brazil now requires

### The law: [Lei 15.211/2025 (ECA Digital)](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15211.htm)

In force since 17 March 2026.

| Article                  | What it says                                                                                                                                                                                                     |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Art. 9, caput            | Any provider whose content, products or services are "impróprio, inadequado ou proibido para menores de 18 (dezoito) anos" must "adotar medidas eficazes para impedir o seu acesso por crianças e adolescentes". |
| Art. 9 §1                | "mecanismos confiáveis de verificação de idade **a cada acesso do usuário** … **vedada a autodeclaração**." Reliable checks on each access; self-declaration banned.                                             |
| Art. 9 §2, §3            | Pornographic material counts as unsuitable for minors. Its providers must stop minors creating accounts.                                                                                                         |
| Art. 13                  | Data collected for age checks "poderão ser utilizados unicamente para essa finalidade": only for that purpose.                                                                                                   |
| Art. 14, parágrafo único | "Independentemente das medidas adotadas pelos sistemas operacionais e pelas lojas de aplicações", providers must have "mecanismos próprios". **Store-level checks don't excuse the app.**                        |
| Art. 35                  | Fines up to 10% of the group's revenue in Brazil, or R$10 to R$1,000 per registered user, capped at R$50 million per infraction. Courts can suspend the activity.                                                |

### The regulation: [Decreto 12.880/2026](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/D12880.htm)

In force since 18 March 2026.

- **Definitions:** "verificação de idade" means a check "de alto grau de confiabilidade".
- **No previews for minors:** they must not reach restricted content "ainda que em forma de prévias, imagens, títulos ou legendas" (Art. 16 §1).
- **Adult content starts hidden:** blurred or hidden by default, or unlocked only after verification, "vedada a mera autodeclaração" (Art. 17).
- **Criteria for methods (Art. 24):** proportionality, data minimisation, no traceability, interoperability and auditability.
- **App stores** must send age signals to apps for free, without the exact date of birth (Art. 25).

### The regulator's guide

The ANPD is the authority for ECA Digital ([Decreto 12.622/2025](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/decreto/D12622.htm)). Its [guide to age-assurance mechanisms](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-mecanismos-de-afericao-de-idade.pdf/@@display-file/file) (Despacho Decisório CD/ANPD nº 36/2026, final version December 2026) says:

- **Risk levels.** Services prohibited to under-18s are "alto risco". They need "verificação de idade com alto grau de robustez, acurácia e confiabilidade".
- **Self-declaration** "é vedada" for prohibited content.
- **A typed CPF or RG number** "equipara-se à autodeclaração" (counts as self-declaration), even if the number is checked to exist. A CPF can be one layer only when other evidence confirms the person is its owner.
- **Facial age estimation** counts only when:
  - its performance is tested and documented, including across demographic groups;
  - it gives an immediate result;
  - it uses a **margin above 18 with a fallback check** for anyone inside it (the guide's example uses five years);
  - it includes liveness detection.
    Biometric data "devem ser eliminados imediatamente", and the result must be tied to the logged-in account.
- **Behavioural inference** may only be an extra layer.
- **The ideal result** is a token or credential that shows only "meets the age requirement".
- **Timing:** news and law firms report that providers have until 17 March 2027 to adapt (not confirmed on an official page).

### What this means for this app

(A reading for the lawyer to confirm, not legal advice.)

| Part of the product                                                                | Likely classification                                                                                        | Check needed                                                                          |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| Adult rooms with explicit content, explicit AI, explicit scenarios (if ever built) | Pornographic: **high risk**                                                                                  | High-assurance verification, on each access, nothing visible before                   |
| Discovery, matching, chat between adults, suggestive content                       | Restricted to adults: probably **moderate risk**. Whether Art. 9 applies is the key question for the lawyer. | Verification proportionate to the risk; self-declaration not enough if Art. 9 applies |
| Games with friends by invitation, the standard AI companion                        | Not adult content in itself                                                                                  | Depends on whether the whole app is classed as 18+ only                               |

**The main legal question (D6, D18):** if the lawyer concludes the whole product is "proibido para menores" because it's an 18+ dating app, then reliable verification is needed **for every access to the app**, not only before discovery. The design supports either answer: the checks are the same, only where they're required changes.

### The stores

| Source                                                                                 | What it requires                                                                                                                                                                                                                 |
| -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Google Play](https://support.google.com/googleplay/android-developer/answer/16302250) | Apps whose core is dating must block minors with Restrict Minor Access. For age gates: "Simple age gates that can be easily circumvented may not be considered reasonable."                                                      |
| [Apple](https://developer.apple.com/news/?id=f5zj08ey)                                 | Since 24 Feb 2026, 18+ apps can't be downloaded in Brazil by users not "confirmed to be adults through reasonable methods", but "developers may have separate obligations to independently confirm that their users are adults." |

The stores' checks also don't cover the website, where anyone can register.

## What a CPF can and can't prove

- **A valid CPF proves that the number exists,** not that the person typing it owns it or is an adult. The ANPD treats typing one as self-declaration.
- **Serpro's [Consulta CPF](https://www.serpro.gov.br/menu/noticias/noticias-2026/nova-versao-da-consulta-cpf)** (version 3, October 2026):
  - takes a CPF **and** a date of birth, and confirms whether they match the tax register;
  - doesn't return the date of birth;
  - is only for companies with an e-CNPJ certificate.
  - A match still only proves that the CPF's owner is an adult.
- **A CPF becomes evidence when paired with the face.** [Datavalid](https://www.gov.br/pt-br/servicos/obter-solucao-digital-para-validacao-de-identidade-datavalid) checks submitted details, such as the date of birth, against government records (true or false per field). It also compares a face with the driving-licence (CNH) photo database.
  - **Limit:** adults without a CNH can't be face-matched this way.
  - **Liveness:** confirm in the contract whether it's included or must come from elsewhere.
  - **Cost:** a free trial, then paid per check. Several international providers resell CPF-plus-face checks against Serpro's data, which avoids a direct contract.
- **gov.br login can't be used.** Integration is only for public bodies ([gov.br FAQ](https://www.gov.br/governodigital/pt-br/identidade/identidade-digital-para-gestores-publicos/duvidas-frequentes-do-ecossistema-da-identidade-digital-gov-br)).
- **The app never stores a CPF.** If a check uses one, it goes to the provider for that check and is forgotten. Only the outcome is kept.

## Methods

| Method                                  | How it works                                                                            | Strength                                                                                            | Friction and privacy                                                      |
| --------------------------------------- | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Self-declaration (today)                | Type a date of birth                                                                    | **Banned** for restricted services in Brazil; not "highly effective" in the UK                      | None                                                                      |
| Typed CPF                               | Type a CPF, perhaps checked against the register                                        | Counts as self-declaration (ANPD)                                                                   | Collects a lifelong identifier for nothing                                |
| Facial age estimation with liveness     | A short selfie; a model estimates age; nobody is identified                             | Acceptable with a margin above 18 and a fallback, tested accuracy, liveness, and immediate deletion | Seconds, no document. Biometric processing, but no identity               |
| Document + liveness (photo ID matching) | Photo of a CNH, RG or passport plus a live selfie, compared                             | High                                                                                                | A minute or two; documents are sensitive; some people give up             |
| CPF + face against government records   | Datavalid, directly or through a provider                                               | High for Brazilians with a CNH                                                                      | Brazil only; needs the CPF briefly                                        |
| Platform signals                        | Apple Declared Age Range (`confirmed`), Google Play Age Signals (TIER_C or TIER_D)      | Depends on how the store confirmed it; `selfDeclared` and TIER_A are still self-declaration         | Free; native apps only; Google's is mandatory in Brazil from January 2027 |
| Reusable credential                     | Verified once, then shows only "over 18" again: a provider's credential or the EU's app | As strong as the first check; the ANPD favours age-only tokens                                      | Quickest for "each access"                                                |

## Providers

From the providers' own pages, read on 13 December 2026. "Quote" means no published price. Confirm everything in a proposal.

| Provider                                                    | Methods                                                       | Brazil                                                    | Web and Capacitor                                                                         | Published price                                               | Notes                                                                                |
| ----------------------------------------------------------- | ------------------------------------------------------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| [Didit](https://didit.me/pricing)                           | Facial estimation, document + liveness, CPF + face via Serpro | 13 Brazilian document types, pt-BR; built for ECA Digital | Web SDK, web view guide                                                                   | Estimation US$0.10; CPF + face US$0.45; CNH QR + face US$0.62 | ISO 27001, SOC 2, iBeta; age-only result mode; retention configurable                |
| [Persona](https://withpersona.com)                          | Estimation, email, card, document, CPF                        | An "Age 18+ Brazil" product for ECA Digital               | Hosted or embedded; advises against web views                                             | From US$250 a month with 500 checks, then US$1.50             | Keeps data until you set a period                                                    |
| [Sumsub](https://sumsub.com/pricing)                        | Estimation, document, CPF and CNH                             | pt-BR                                                     | **Official Capacitor plugin**                                                             | US$1.35 to US$1.85 per check, with monthly minimums           | ISO 27001, SOC 2, iBeta                                                              |
| [Veriff](https://www.veriff.com/pricing)                    | Estimation, document, CPF biometric check                     | RG, CNH, pt-BR                                            | Redirect works in any web view                                                            | US$0.80 to US$1.89 per check; age products on Enterprise only | ISO 27001, SOC 2, ISO 30107-3. Default retention 90 days plus 3 years' archive       |
| [Yoti](https://www.yoti.com/business/age-verification)      | Estimation, document, database, card, email, digital ID, CPF  | pt-BR, Brazilian documents                                | Hosted page or iframe                                                                     | Quote                                                         | Face image deleted right after estimation; over/under result; ISO 27001/27701, SOC 2 |
| [k-ID](https://docs.k-id.com/concepts/verification-methods) | A hub over several methods, including CPF via Serpro          | Rolled out in Brazil for ECA Digital                      | Hosted iframe; Custom Tabs or in-app browser on phones                                    | Quote                                                         | "Process, decide, delete"; claims ISO/IEC 27566-1                                    |
| unico                                                       | Facial estimation from one selfie                             | Brazilian                                                 | Web SDK and redirect; **says hybrid apps like Ionic aren't supported** (use the redirect) | Quote                                                         | Data held in the US; may be used for training. Ask                                   |
| CAF (now Certta)                                            | CPF + face, Receita check, liveness; no estimation            | Brazil and Latin America                                  | Web SDK, iframe or web view                                                               | Quote                                                         | Returns over_18, but the birth date is also in its reply                             |
| Serpro Datavalid                                            | Government records + face against the CNH                     | Brazilian government data                                 | API only                                                                                  | Free trial, then per check                                    | ISO 27001/27701                                                                      |
| [Stripe Identity](https://stripe.com/identity)              | Document + selfie                                             | **Not available to businesses based in Brazil**           | –                                                                                         | –                                                             | Out, for a Brazilian company. Stripe also forbids adult content                      |
| Incode, Jumio, Entrust/Onfido, VerifyMy, Privately          | Various                                                       | Varies                                                    | Varies                                                                                    | Quote                                                         | Not shortlisted; see the research notes                                              |
| Apple Declared Age Range, Google Play Age Signals           | Platform signals                                              | Google mandatory in Brazil from January 2027              | Native apps only                                                                          | Free                                                          | An input, never the only check (Art. 14)                                             |

**Shortlist for proposals:** Didit, Persona and Sumsub (Brazil-ready, published prices). Add Yoti or k-ID if reusable credentials matter for "each access". Unico and Certta are the local alternatives.

**What to ask every provider:**

1. Does it meet ECA Digital, Decreto 12.880 and the ANPD guide, and will it say so in the contract?
2. Does it return only "over 18: yes or no" and a reference? The app should never receive images, documents or a birth date.
3. Is biometric data deleted immediately, as the ANPD expects? How long is everything else kept, and can the app trigger deletion?
4. Where is data processed? Is there a data processing agreement under LGPD? Is the data used to train its models?
5. Liveness certification (iBeta / ISO 30107-3), injection-attack detection, and accuracy figures for Brazilian faces at ages 13 to 25 across demographic groups.
6. A flow that works on the website and in the Capacitor apps (a plugin, or a redirect to the system browser).
7. Signed webhooks, a sandbox, a reference per check, and a reusable age token for later visits.
8. Does it accept the business? Ask again separately for an adult website, if one is ever planned.

## Recommendation

**Verify before any contact with other players, with facial estimation first and a document check as the fallback. Do it on the provider's page, and keep only the outcome.**

| Where                                                   | Check                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Sign-up                                                 | Keep today's declared date of birth as a first screen, never called verification. If the lawyer says the whole app is restricted to adults, verification moves here.                                                                                                                                                                       |
| Before discovery, matching, chat and suggestive content | **Facial age estimation with liveness and a challenge age of at least 23** (18 plus the five-year margin in the ANPD's example; set it from the provider's documented error). Below it, or unsure: **document + liveness**, or CPF + face for Brazilians. A confirmed adult signal from Apple or Google may count as a layer, never alone. |
| Each later access                                       | The verified status stays tied to the account. Whether "each access" needs a fresh check, or a logged-in session bound to a verified person is enough, is for the lawyer. If a fresh check is needed, use a reusable age token so returning players aren't asked for a selfie every time.                                                  |
| The adult website, if ever built (D2)                   | Document + liveness or CPF + face (high assurance) on first entry, an age-only token on each access, and nothing visible before verification (Decreto Art. 16 and 17).                                                                                                                                                                     |

**What's stored:** only what [the `age_verifications` table](database-architecture.md#age_verifications) describes:

- provider, reference, method, outcome, assurance level and dates.

No images, documents, CPF numbers, names or birth dates.

**The duplicate fingerprint:** the database design suggests one, to stop one person verifying many accounts. Art. 13 limits age-check data to age checking, and the decree bans traceability. So it's **off unless the lawyer approves it**, and if approved, it may only serve age assurance, not ban enforcement.

### How it fits together

```mermaid
sequenceDiagram
  participant App
  participant F as Edge Function verification-start
  participant P as Provider (hosted flow)
  participant W as Edge Function verification-webhook
  participant DB as Database
  App->>F: start (with session)
  F->>P: create a session with our reference
  P-->>App: provider's page or plugin: selfie, maybe a document
  P->>W: signed result: over 18 yes/no, method, reference
  W->>W: check signature, reference, not replayed
  W->>DB: insert age_verifications row
  DB-->>App: signal on player:id
  App->>DB: read my status (RLS)
```

- **The app never reports its own result.** Only the signed webhook can write one.
- **In the native apps,** the provider's page opens in the system browser (or the provider's plugin) and returns through the app's link.
- **The website's security settings change narrowly:**
  - the camera allowed only for the provider;
  - the provider's domain added to the content security policy.

### What unverified players can and can't do

Proposed, if verification is required before contact (D6):

| Feature                                          | Registered, not verified        | Verified adult                                              |
| ------------------------------------------------ | ------------------------------- | ----------------------------------------------------------- |
| Profile, settings, account deletion, data export | Yes                             | Yes                                                         |
| Invitation-link games with people they know      | Yes, as today                   | Yes                                                         |
| Standard AI companion                            | Yes                             | Yes                                                         |
| Discovery, likes, matches                        | **No**, with a prompt to verify | Yes                                                         |
| Conversations and interaction requests           | **No**                          | Yes                                                         |
| Suggestive presets and scenarios                 | **No**, not even their titles   | Yes                                                         |
| The adult area (if ever built)                   | **No**, nothing visible         | Only with a high-assurance check, consent and a fresh token |

Unverified players never appear in discovery, so nobody meets an unverified person through the app.

### When a check fails, can't decide or expires

| Situation                                | What happens                                                                                                                                                              |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estimated under the challenge age        | Offered the document check (or CPF + face) at once. Not a failure.                                                                                                        |
| Failed (poor photo, liveness not passed) | Up to 3 attempts in 30 days, then a wait. Each attempt is recorded without images.                                                                                        |
| Provider unsure (`needs_review`)         | Features stay locked until the provider or our staff decide.                                                                                                              |
| Found to be under 18                     | Restricted at once. The account is closed and deleted under the terms. Only the record the law and the lawyer allow is kept.                                              |
| Underage report from another player      | Restricted at once and asked to verify again with a document.                                                                                                             |
| Provider down                            | Try later. Nothing unlocks without a result.                                                                                                                              |
| Expired or revoked                       | Treated as unverified until checked again. Being an adult doesn't expire, but status is revoked on risk signals, and any "each access" rule the lawyer sets applies (D7). |
| Appeal                                   | A support route to staff, who can offer another method. Each decision goes in the audit log.                                                                              |

### Privacy

- **Biometric data is sensitive under LGPD** (Art. 5 II). The likely legal basis is the legal obligation ECA Digital creates (Art. 11 II a); the lawyer confirms.
- **Players are told** what's checked, by whom, what's kept and for how long. They can see their own status and method in settings.
- **Age-check data is used only for age checks** (Art. 13).

### Testing

- **Database tests:**
  - no `passed` row means no access;
  - expired or revoked means no access;
  - players can't write verification rows;
  - deleting an account keeps only the unlinked record.
- **Webhook tests:** signed, unsigned, altered and replayed messages.
- **The provider's sandbox:** pass, fail, needs-review and under-18.
- **Manual tries** with a photo of a photo and a screen recording, which should fail liveness.

## Other countries

For choosing launch countries (D3). Check each one again before launching there.

- **United Kingdom:** the Online Safety Act requires "highly effective" age assurance for pornographic content. Ofcom lists photo ID matching, facial estimation (with a challenge age), digital ID, open banking, mobile network and card checks, and email-based estimation; self-declaration doesn't count ([explainer](https://www.gov.uk/government/publications/online-safety-act-explainer/online-safety-act-explainer)). It applies to services with UK users wherever they're based.
- **European Union:** the [Digital Services Act guidelines on minors](https://ec.europa.eu/commission/presscorner/api/files/document/print/en/ip_25_1820/IP_25_1820_EN.pdf) (July 2025) recommend age verification for adult content. The [EU age-verification app](https://digital-strategy.ec.europa.eu/en/policies/eu-age-verification) proves 18+ without other data, with roll-out by member states expected by the end of 2026. France's regulator, ARCOM, requires a "double anonymity" option for adult sites.
- **United States:** the Supreme Court upheld Texas's adult-site age-verification law in [_Free Speech Coalition v. Paxton_](https://supremecourt.gov/opinions/24pdf/23-1122_3e04.pdf) (2025). Roughly 25 states have similar laws (trackers disagree). Companion-chatbot laws in California and New York are covered in [compliance](app-store-compliance.md#laws-aimed-at-ai-companions).
- **Australia:** [industry codes](https://www.esafety.gov.au/newsroom/media-releases/new-industry-codes-seek-to-take-on-ai-chatbots-that-encourage-suicide-and-engage-in-sexually-explicit-conversations-with-aussie-kids) in force since 9 March 2026 require AI companions that can produce sexually explicit material to confirm users are 18+, with penalties up to A$49.5 million.

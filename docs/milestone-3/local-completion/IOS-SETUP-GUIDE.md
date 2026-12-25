# App para iPhone (iOS): situação e lista de passos

25 de dezembro de 2026.

## Situação

| Parte                                         | Situação                                                                                                |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Projeto iOS (pasta `ios/`)                    | **Configurado e conferido** neste computador                                                            |
| Compilação do app                             | **Nunca feita.** O iOS só compila num Mac, e não há Mac aqui. Nenhum simulador, nenhum iPhone foi usado |
| Compilação na nuvem (Codemagic)               | **Configurada, nunca executada.** Falta a conta da Apple e a do Codemagic                               |
| TestFlight                                    | **Bloqueado** pela assinatura do Apple Developer Program (US$ 99 por ano), que só você pode fazer       |
| App de teste do iPhone com o projeto de TESTE | **Não existe ainda** (veja "Uma decisão antes do primeiro build")                                       |

**Não existe um app de iPhone compilado.** Nada aqui afirma o contrário.

## O que foi conferido neste computador (25 de dezembro)

| Item                                   | Resultado                                                                                                                                                                                                    |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Identificador do app                   | `com.multiplayergamefordating.app`, igual no Xcode, no Capacitor e no Codemagic                                                                                                                              |
| Versão                                 | 1.0 (o número do build é dado pelo Codemagic a cada envio)                                                                                                                                                   |
| Sistema                                | iOS 16 ou mais novo; iPhone e iPad                                                                                                                                                                           |
| Idioma                                 | Português (Brasil)                                                                                                                                                                                           |
| Ícone e tela de abertura               | Ícone 1024 × 1024 (o Xcode gera os outros tamanhos); tela de abertura vinho, sem flash branco                                                                                                                |
| Link de volta ao app                   | Esquema `com.multiplayergamefordating.app`, para a confirmação de e-mail e a troca de senha voltarem ao app                                                                                                  |
| Plugins                                | Os mesmos três no projeto iOS e no app (`app`, `keyboard`, `splash-screen`). Nenhum plugin novo neste marco                                                                                                  |
| Configuração do Capacitor              | A do projeto iOS é idêntica à do app                                                                                                                                                                         |
| Câmera                                 | O app da App Store **nunca pede a câmera**. A câmera usa só vídeo, sem microfone, então nunca é preciso pedir o microfone                                                                                    |
| O que o app da App Store deixa de fora | Conferido numa compilação no modo da loja: nenhuma câmera, foto de visualização única, foto nas cartas, pacote íntimo, rascunho do Kama Sutra, console de moderação ou chave secreta (0 ocorrências de cada) |
| Esquema compartilhado                  | Presente, para o Mac da nuvem saber como compilar                                                                                                                                                            |
| Criptografia                           | Declarado que o app só usa a criptografia do próprio iOS (HTTPS). Confira antes de publicar                                                                                                                  |

A prova está em `EVIDENCE/builds/G-ios-store-build-check.txt`.

**Nada precisou ser corrigido no projeto iOS.** Nenhum recurso deste marco exige uma mudança nele: não há plugin novo, permissão nova ou tela nativa nova.

## Uma decisão antes do primeiro build

O fluxo "iOS to TestFlight" monta **o app de verdade**, com o banco que for colocado nas configurações do Codemagic. Hoje:

- o **banco de produção** ainda não tem as mudanças deste marco (Flerte, Entre Nós, Verdade ou Desafio, Modo Casal, fotos, cartas…). Um app de iPhone ligado a ele mostraria esses recursos com erro;
- ligar o app de verdade ao **projeto de TESTE** misturaria o app da loja com o ambiente de testes.

Para você testar no iPhone o mesmo que testa no Android (o APK de teste), o caminho é **um app de teste separado para iPhone**, como o do Android: outro identificador (`…app.test`), outro nome ("TEST · …"), ligado só ao projeto de TESTE e distribuído pelo TestFlight só para a equipe interna. **Isso não foi criado.** Para fazer, preciso de:

1. A sua decisão de ter esse app de teste no iPhone.
2. Um segundo app cadastrado no App Store Connect, com o identificador `com.multiplayergamefordating.app.test`.
3. A decisão se ele terá a câmera. A câmera no iPhone existe hoje só num app de desenvolvimento para iPhones cadastrados, que nunca é enviado ao TestFlight.

## O que só você pode fazer (requisitos externos)

| O quê                                 | Custo                             | Para quê                                               |
| ------------------------------------- | --------------------------------- | ------------------------------------------------------ |
| Apple Developer Program, no seu nome  | US$ 99 por ano                    | Assinar o app e usar o TestFlight                      |
| Um repositório Git privado            | Grátis                            | O Codemagic compila a partir dele                      |
| Conta no Codemagic                    | Plano grátis: 500 minutos por mês | O Mac na nuvem que compila                             |
| iPhones cadastrados na conta da Apple | —                                 | Só para o app de teste da câmera (instalação direta)   |
| Um Mac com Xcode (opcional)           | —                                 | Só se quiser compilar e testar localmente, sem a nuvem |

Nenhuma conta foi criada e nada foi comprado.

## Lista de passos para o primeiro build

O passo a passo detalhado, tela por tela, está em `docs/native-apps.md`, seção "Build the iOS app in the cloud". Em resumo:

1. **Apple:** assinar o Apple Developer Program.
2. **Apple:** cadastrar o identificador `com.multiplayergamefordating.app`. Depois, criar o app no App Store Connect (iOS, português do Brasil) e anotar o número "Apple ID" dele.
3. **Apple:** criar uma chave da API do App Store Connect (função App Manager) e baixar o arquivo `.p8`. Ele só pode ser baixado uma vez: guarde em lugar seguro.
4. **Git:** colocar o projeto num repositório privado.
5. **Codemagic:**
   - criar a conta e ligar o repositório;
   - adicionar a chave da Apple com o nome `multiplayergame`;
   - gerar o certificado de distribuição e buscar o perfil.
6. **Codemagic:** criar os grupos de configuração:
   - `supabase`: endereço e chave pública do banco. **Nunca** uma chave secreta: a compilação recusa;
   - `app_store`: o número do passo 2.
7. **A decisão acima:** qual banco o app vai usar.
8. **Codemagic:** "Start new build" → "iOS to TestFlight". O fluxo:
   - roda os testes;
   - monta o app no modo da loja;
   - compila;
   - envia ao App Store Connect.
9. **Apple:** esperar o processamento e convidar os testadores internos no TestFlight.
10. **No iPhone:** instalar pelo app TestFlight e testar.

## O que esperar no primeiro build

O projeto nunca foi aberto num Mac, então pequenos ajustes são esperados. Os mais prováveis:

- **Manifesto de privacidade da Apple.** O app não usa os plugins que costumam exigir um (armazenamento de preferências e arquivos). O Capacitor 9 e seus plugins já trazem os deles. Se a Apple mandar um aviso ITMS-91053 depois do envio, o arquivo `PrivacyInfo.xcprivacy` se cria no Xcode, num Mac. Não foi criado à mão aqui, para não mexer no projeto sem poder compilar.
- **iPad.** O app aceita iPad, que gira a tela em todas as direções. A disposição das telas de lado no iPad nunca foi vista. Se preferir, o app pode ficar só no iPhone: é uma configuração.
- **Assinatura.** O Codemagic precisa achar o perfil certo. Se o nome da chave não for exatamente `multiplayergame`, o build para logo no começo.

## O que não foi feito e não pode ser afirmado

- Nenhuma compilação para iOS, nem local nem na nuvem.
- Nenhum teste em simulador ou em iPhone.
- Nenhum envio ao TestFlight ou à App Store.
- Nenhuma conta da Apple ou do Codemagic criada, e nenhuma compra.

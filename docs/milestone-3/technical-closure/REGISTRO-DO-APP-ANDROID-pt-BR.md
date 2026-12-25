# Liberar a instalação da versão de teste no Android (registro gratuito no Google)

**Rascunho de 25 de dezembro de 2026, ainda não enviado.** O responsável pelo projeto decide se e quando mandar.

## Por que o celular bloqueia

Desde **30 de setembro de 2026**, no Brasil, os celulares Android só instalam aplicativos cujo **nome de pacote** foi registrado no Google por um desenvolvedor identificado. Foi por isso que, em 12 de dezembro, o seu celular mostrou: "O Play Protect nunca viu um app desse desenvolvedor". Nada dentro do arquivo `.apk` resolve isso: o registro precisa ser feito na sua conta Google, porque o aplicativo é seu.

## O que você precisa

- Uma **conta Google sua**, com a **verificação em duas etapas** ligada. Pode ser uma conta separada, só para os testes: assim a sua conta principal fica livre para a Play Store depois.
- Um **perfil de pagamentos do Google**, que o Google pede para o seu nome e endereço. **Este registro é gratuito**: nada é cobrado.
- **Nenhum documento de identidade.**
- Um computador, e os dois celulares de teste na mão.

## Passo a passo

O Google mostra os nomes das telas em inglês; o console pode mostrá-los traduzidos.

1. Na conta Google escolhida, ligue a **verificação em duas etapas**.
2. Em <https://developer.android.com/developer-verification>, abra o **Android Developer Console** e entre com essa conta.
3. Escolha **Limited distribution** (distribuição limitada). **Essa escolha não pode ser mudada depois.**
4. Complete o perfil: o perfil de pagamentos (nome e endereço) e um e-mail de contato (o Google não mostra esse e-mail para ninguém).
5. Na página **Packages**, registre:
   - **nome do pacote:** `com.multiplayergamefordating.app.test`
   - **impressão digital SHA-256 do certificado:** `34:AE:55:6A:E6:8F:3B:D6:2A:E5:9D:2E:96:25:EC:C4:76:1B:61:8B:A4:F8:C3:47:97:5B:AC:D0:A7:CF:3F:0D`

   O pedido fica **In review** (em análise). Quando ficar **Registered** (registrado), o Google manda um e-mail. O Google não diz quanto tempo isso leva.

6. Na página **Devices**, faça isto **para cada celular**:
   1. Dê um nome ao celular (por exemplo, "celular 1").
   2. Gere o código de autorização e **escaneie com o celular o QR code** que aparece no console.
   3. No celular, confirme que conhece e confia no desenvolvedor mostrado. O celular mostra um código.
   4. Digite esse código no console e toque em **Add device** (adicionar dispositivo).
7. Instale a test.10 como explicado no `GUIA-DE-TESTES.md`, em "Como instalar".

## Se o console recusar o nome do pacote

Se aparecer que o nome já está em uso ou já foi visto, **pare** e avise o desenvolvedor. **Não tente outro nome por conta própria.** Existem outras soluções, e o desenvolvedor explica cada uma, por exemplo uma instalação pelo cabo USB, com a ajuda dele.

## O que não fazer

- **Não desligue o Google Play Protect.**
- **Não ligue a opção "Permitir apps de desenvolvedores não verificados"** porque alguém pediu, nem mesmo o desenvolvedor. O próprio Google avisa que golpistas pedem isso.
- **Não compre nada.** Este caminho é gratuito. Qualquer opção paga (por exemplo, a conta da Play Store, US$25) é uma decisão sua, conversada antes.

## O que mandar ao desenvolvedor

- Se o registro ficou **Registered**, ou a mensagem exata, se o console recusou.
- Quantos celulares foram autorizados.
- Depois de instalar, a versão de cada celular, como explicado em `COMO-VER-A-VERSAO.md`.

**Nunca mande senhas**, nem códigos de verificação da sua conta Google.

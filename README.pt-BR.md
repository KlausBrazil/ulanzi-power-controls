# Controles de energia para Ulanzi Deck

[English version](README.md)

![Ilustração 3D de um Ulanzi D200 com as teclas do plugin](docs/preview.jpg)

Plugin para o Ulanzi D200, um stream deck com teclas de LCD. Permite suspender, bloquear, reiniciar ou desligar o computador. Para evitar acionamentos acidentais, todas as ações, exceto a de bloqueio, exigem que a tecla seja mantida pressionada.

## Funcionalidades

| Ação | Acionamento |
|---|---|
| Suspender | Tecla mantida pressionada |
| Bloquear | Toque |
| Reiniciar | Tecla mantida pressionada, seguida de contagem de 5 segundos |
| Desligar | Tecla mantida pressionada, seguida de contagem de 5 segundos |

- Um anel ao redor do ícone indica o progresso enquanto a tecla é pressionada.
- Um novo toque durante a contagem cancela a ação.
- O tempo de acionamento pode ser ajustado entre 0,5 e 3 segundos.
- A reinicialização e o desligamento não forçam o encerramento dos programas. O Windows avisa quando há trabalho não salvo.

## Instalação

1. Baixar o arquivo [`ulanzi-power-controls-1.0.0.zip`](https://github.com/KlausBrazil/ulanzi-power-controls/releases/latest).
2. Encerrar o Ulanzi Studio, inclusive pelo ícone na área de notificação.
3. Extrair o conteúdo em `%APPDATA%\Ulanzi\UlanziDeck\Plugins`.
4. Abrir o Ulanzi Studio e arrastar as ações para as teclas.

## Configuração

O tempo de acionamento é definido nas configurações da tecla, no Ulanzi Studio, e vale para todas as ações que exigem a tecla pressionada.

## Compatibilidade

Desenvolvido e testado em um Ulanzi D200, com Windows 11 e Ulanzi Studio 3.6. O funcionamento no Windows 10 e em outros modelos da Ulanzi com teclas de LCD é possível, mas não foi verificado. A interface está disponível em português e inglês.

## Componente SleepNow.exe

O pacote inclui o programa `SleepNow.exe`, compilado a partir de `helper/SleepNow.cs` e responsável por suspender o computador. O arquivo não possui assinatura digital e pode gerar alertas do antivírus. Como alternativa, ele pode ser compilado localmente com o `build.ps1`.

## Compilação

Requer o [Node.js](https://nodejs.org). O comando abaixo, executado no PowerShell, gera o arquivo `.zip` na pasta `dist`:

```powershell
powershell -ExecutionPolicy Bypass -File build.ps1
```

## Plugins relacionados

- [Microfones para Ulanzi Deck](https://github.com/KlausBrazil/ulanzi-mic-switch)
- [Tocando agora para Ulanzi Deck](https://github.com/KlausBrazil/ulanzi-now-playing)
- [Jogos recentes da Steam para Ulanzi Deck](https://github.com/KlausBrazil/ulanzi-steam-recent-games)
- [Status do Claude Code para Ulanzi Deck](https://github.com/KlausBrazil/ulanzi-claude-code-status)
- [Status do Antigravity para Ulanzi Deck](https://github.com/KlausBrazil/ulanzi-antigravity-status)

## Licença

Distribuído sob a licença [MIT](LICENSE). © Luis Gustavo (Klaus The Jackal). A pasta `libs` provém do [SDK da Ulanzi](https://github.com/UlanziTechnology/UlanziDeckPlugin-SDK), sob a licença Apache 2.0. Dependências: ws (MIT).

Projeto independente, sem vínculo com a Ulanzi.

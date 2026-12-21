# Ritmo

[**Abrir o Ritmo**](https://marioofariasss.github.io/ritmo/) · [Cronômetro](https://marioofariasss.github.io/ritmo/?modo=cronometro) · [HIIT](https://marioofariasss.github.io/ritmo/?treino=hiit) · [Tabata](https://marioofariasss.github.io/ritmo/?treino=tabata)

Timer de intervalos e cronômetro com voltas em português. Escolha um treino tocando no nome, ajuste as fases pelo valor ou pelos botões de incremento e salve pelo marcador. Cada rodada inclui um exercício. O descanso separa as rodadas e a pausa entre ciclos substitui o descanso. A preparação ocorre uma vez.

## Instalação

- **iPhone** — Abra o link no Safari e escolha Compartilhar → Adicionar à Tela de Início → Abrir como App da Web → Adicionar.
- **Android** — Abra no Chrome e escolha Instalar app ou Adicionar à tela inicial.
- No primeiro acesso, mantenha a conexão até o navegador baixar o app. Depois do primeiro carregamento completo, o cache permite o uso offline em navegadores compatíveis.

## Widgets de acesso rápido no iPhone

Os widgets abrem o navegador. A contagem começa ao tocar em Iniciar. Eles não exibem o tempo ao vivo.

**Atalhos da Apple** — Toque em Acesso rápido no Ritmo e copie o link de um treino. Crie um atalho com a ação Abrir URLs, cole o link e salve. Adicione o widget Atalhos à Tela de Início e selecione esse atalho.

**Scriptable** — Instale o [Scriptable](https://apps.apple.com/br/app/scriptable/id1405459188). Em Acesso rápido, copie o [código do widget](widget.js), cole em um script chamado Ritmo e execute para visualizar. Na Tela de Início adicione um widget do Scriptable e selecione o script Ritmo. O tamanho médio abre Timer, Cronômetro, HIIT e Tabata. No pequeno, use o parâmetro Timer, Cronômetro, HIIT ou Tabata.

## Dados e funcionamento

Treinos salvos, últimas 200 sessões e preferências ficam no armazenamento local. O navegador e o aplicativo instalado podem manter dados separados. Limpar os dados do site apaga os registros. Links personalizados incluem o nome e os tempos do treino. Não há cadastro, análise de uso ou servidor de dados.

O app usa o relógio do aparelho para recuperar a fase correta ao voltar.

## Criar e editar

Toque em Novo treino, ajuste as durações e salve pelo marcador ao lado do nome. Toque no nome para abrir Meus treinos. Use o lápis para renomear ou mudar os tempos e repetições, inclusive nos quatro treinos originais. A lixeira pede confirmação e mantém o histórico. Restaurar treinos originais excluídos recupera apenas os que faltam neste aparelho. Salvar com o mesmo nome permite atualizar o treino. Um nome diferente cria outra versão.

## Alertas com a tela bloqueada

Abra [Tela bloqueada](https://marioofariasss.github.io/ritmo/?alertas=1) ou procure a opção em Ajustes. O teste de 15 segundos funciona sem alterar seu treino. Bloqueie a tela após iniciar o teste. Os toques sobem em 5 segundos, descem em 10 segundos e terminam em 15 segundos.

Com som e faixa ligados, ao iniciar o timer o Ritmo monta no aparelho uma faixa MP3 com os bipes de todas as fases e a contagem dos últimos três segundos. O limite é de quatro horas restantes por faixa. Use o volume de mídia. A voz depende do app visível. O sistema pode interromper a reprodução por causa de chamadas, outros apps de áudio ou economia de energia. Ao recarregar durante uma sessão, pause e continue para restaurar o áudio.

### Notificações locais no iPhone

1. Instale o [Scriptable](https://apps.apple.com/br/app/scriptable/id1405459188). Copie o [código dos alertas](RitmoAlertas.js) e salve como **RitmoAlertas**, separado do widget.
2. Com o treino preparado e o timer parado, abra Tela bloqueada e toque em Agendar no Scriptable. Somente os seis valores de duração e repetições são passados ao aplicativo.
3. Confirme o agendamento e permita notificações com som e tela bloqueada. Bloqueie o iPhone logo depois. O primeiro aviso está programado para cerca de 10 segundos após a confirmação. A entrega depende do iOS, do modo silencioso e do Foco.
4. O Scriptable cuida das mudanças de fase e do fim, até 60 avisos por sessão. Não há sincronização de pausa ou histórico com o timer da página. Execute RitmoAlertas sem parâmetros para cancelar avisos pendentes do Ritmo, ou use o link de cancelamento em Tela bloqueada.

## Desenvolvimento

Projeto estático sem dependências de execução. Para testar o motor de tempo com Node.js 20 ou posterior, execute `node --test test/*.test.js`. Para servir localmente, use `python3 -m http.server 8080` e abra `http://localhost:8080/`. O GitHub Pages usa a raiz da branch main. A cada alteração nos recursos em cache, atualize a versão de sw.js.

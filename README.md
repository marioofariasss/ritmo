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

O app usa o relógio do aparelho para recuperar a fase correta ao voltar. Mantenha o Ritmo visível para ouvir os avisos, pois o sistema pode suspender som e voz em segundo plano. A voz e o bloqueio automático de tela dependem do aparelho. Em Ajustes, use Testar avisos.

## Desenvolvimento

Projeto estático sem dependências de execução. Para testar o motor de tempo com Node.js 20 ou posterior, execute `node --test test/timer.test.js`. Para servir localmente, use `python3 -m http.server 8080` e abra `http://localhost:8080/`. O GitHub Pages usa a raiz da branch main. A cada alteração nos recursos em cache, atualize a versão de sw.js.

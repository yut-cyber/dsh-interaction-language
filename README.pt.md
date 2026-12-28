<p align="center">
  <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.md">简体中文</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.en.md">English</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.ja.md">日本語</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.ko.md">한국어</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.es.md">Español</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.fr.md">Français</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.de.md">Deutsch</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.pt.md">Português</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.ru.md">Русский</a>

</p>

<p align="center">
  <img src="assets/banner.webp" alt="dsh-interaction-language — idioma de interação" width="100%">
</p>

![Keep your agent speaking your language](assets/promo.png)

<p align="center">
  <img src="https://img.shields.io/badge/DSH-0.3%20%2F%200.4%20%E5%8F%8C%E7%89%88%E6%9C%AC-4c86c5" alt="DSH 0.3 / 0.4, duas versões">
  <img src="https://img.shields.io/badge/version-0.3.14-4c86c5" alt="versão 0.3.14">
  <img src="https://img.shields.io/badge/license-MIT-green" alt="Licença MIT">
  <img src="https://img.shields.io/badge/%E7%B1%BB%E5%9E%8B-DSH%20%E6%8F%92%E4%BB%B6-lightblue" alt="Plugin do DSH">
</p>

# Idioma de interação (dsh-interaction-language)

**Faça o processo das ferramentas e os relatórios do Agent do DSH usarem o idioma que você escolher** —— 简体中文 / 繁體中文 / English / 日本語 / 한국어 / Español / Français / Deutsch / Português / Русский / seguir o usuário (o padrão é chinês simplificado). Os usuários do DSH estão espalhados pelo mundo, e o idioma de interação vai muito além do chinês — o zh é o ponto de partida, não o limite. Um esclarecimento desde já: os relatórios de progresso e a resposta final já acompanham naturalmente o idioma do usuário (se você perguntar em português, a resposta tende a vir em português); isso não é mérito do plugin. O que o plugin acrescenta são três coisas que o modelo, por padrão, não faz de forma consistente: unificar as descrições das chamadas de ferramentas no idioma selecionado, explicar os erros nesse idioma (causa / impacto / próximo passo) e padronizar o relatório de entrega em tarefas de várias etapas (status / arquivos alterados / resultado da verificação / pendências). Comandos, código e saídas são mantidos exatamente como estão.

O plugin adiciona ao runtime-context do Agent instruções de idioma de interação e de formato de relatório: descrições de chamadas de ferramentas (incluindo o `run_code.description` do PTC), explicação de erros e relatório de entrega, fixando também o idioma e o formato dos relatórios de progresso e da resposta final (para evitar desvios em tarefas longas). Ele não lê o conteúdo do usuário, não acessa a rede, não grava arquivos e não modifica preset, persona nem o schema das ferramentas. Também não faz nenhuma requisição adicional ao modelo.

## Comparação de efeitos

| Cenário | Sem o plugin (padrão do modelo) | Com o plugin |
| --- | --- | --- |
| Descrição da chamada de ferramenta | `Run node --version to check the version` (geralmente em inglês) | `Executar node --version para verificar a versão do Node` |
| Quando ocorre um erro | Pode colar apenas a mensagem de erro original em inglês | Mantém o trecho original relevante + explicação no idioma selecionado: causa / impacto / próximo passo |
| Entrega de tarefa com várias etapas | Relatório livre, muitas vezes sem deixar claro se houve verificação | Primeiro o status; depois, conforme necessário, arquivos alterados, resultado da verificação e pendências |
| Progresso / resposta final | Já acompanha o idioma do usuário, na maioria das vezes em português | Continua em português, mas com idioma e formato fixados, com menos desvio em tarefas longas |

> A tabela acima é ilustrativa; trata-se de uma restrição suave via prompt, e o comportamento real depende do modelo (veja «Limitações»). As capturas de tela abaixo mostram a comparação real da mesma tarefa antes e depois da instalação do plugin.

### Descrição das ferramentas

| Antes de instalar o plugin | Depois de instalar o plugin |
| --- | --- |
| <img src="assets/before-1-tool.png" width="420" alt="Antes de instalar o plugin: descrição da ferramenta em inglês"> | <img src="assets/after-1-tool.png" width="420" alt="Depois de instalar o plugin: descrição da ferramenta em chinês"> |

### Explicação de erros

| Antes de instalar o plugin | Depois de instalar o plugin |
| --- | --- |
| <img src="assets/before-2-error.png" width="420" alt="Antes de instalar o plugin: explicação do erro"> | <img src="assets/after-2-error.png" width="420" alt="Depois de instalar o plugin: explicação do erro em chinês"> |

### Relatório de entrega

| Antes de instalar o plugin | Depois de instalar o plugin |
| --- | --- |
| <img src="assets/before-3-report.png" width="420" alt="Antes de instalar o plugin: relatório de entrega"> | <img src="assets/after-3-report.png" width="420" alt="Depois de instalar o plugin: relatório de entrega"> |

## Versões compatíveis

- **Compatibilidade declarada**: DSH `>=0.3.0-rc.3 <0.5.0` (o `engines.dsh` do `package.json`), cobrindo 0.3.0-rc.3 e 0.4.0-rc.1.
- As mudanças relevantes do 0.4 (chaves de serviço do Cordis com dois-pontos, validação estrita de schema) já receberam adaptação defensiva; para o uso real no desktop 0.4, ainda é recomendável validar primeiro a página de configuração e o cartão `/language` em um profile de teste.

## Instalação e desinstalação

Instalar a partir do GitHub (recomendado):

```sh
dsh plugin --profile web add github:yut-cyber/dsh-interaction-language
```

Desinstalar:

```sh
dsh plugin --profile web remove dsh-zh-interaction
```

No desenvolvimento local, também é possível instalar vinculando o diretório do código-fonte local (substitua o caminho pela localização do seu clone; se instalar por link, mantenha o diretório do código-fonte — se ele for movido, será preciso reinstalar):

```sh
dsh plugin --profile web add "link:/path/to/dsh-zh-interaction"
```

O comando faz o DSH atualizar o registro de plugins do profile `web`, usando o pnpm já existente na máquina.

## Configuração

Ativado por padrão, em chinês simplificado, com lembrete antidesvio a cada 20 passos — funciona sem alterar nenhuma configuração. São apenas três ajustes: o interruptor geral, o idioma global e o intervalo do lembrete antidesvio. As descrições das ferramentas, os relatórios de progresso e a resposta final acompanham todos o idioma global, sem configuração separada por canal (a configuração `channels` das versões antigas é ignorada).

Para trocar, escolha uma das quatro formas:

- **Menu `/language`**: digite `/language` no chat e selecione no menu que aparece (o valor atual vem marcado com ✓ (atual); idioma global, ativar/desativar o idioma de interação, antidesvio em 0/10/20/50 passos e restaurar o padrão, com confirmação ao restaurar)
- **Comando `/language`**: `/language zh-TW` muda o idioma global, `/language reminder=10` muda o intervalo antidesvio, `/language on|off` ativa/desativa e `/language reset` restaura o padrão (exige uma nova confirmação; o nome do comando só aceita letras minúsculas em inglês). O nome antigo `/zh` continua como alias de compatibilidade e, ao ser usado, avisa que foi migrado para `/language`
- **Página de plugins**: abra a página «插件» (Plugins) do DSH → a linha deste plugin → «配置» (Configurar); as alterações têm efeito imediato
- **Configuração em yaml**: edite o `config` da linha correspondente no profile (forma equivalente):

```yaml
config:
  enabled: true
  # Idioma global: zh-CN (chinês simplificado, padrão) / zh-TW (chinês tradicional) / en (English)
  # / ja (日本語) / ko (한국어) / es (Español) / fr (Français) / de (Deutsch)
  # / pt (Português) / ru (Русский)
  # / auto (segue o idioma principal da mensagem mais recente do usuário; se não for possível determinar, usa chinês simplificado).
  language: zh-CN
  # Intervalo do lembrete antidesvio (em passos): reenvia um lembrete de idioma a cada N passos; 0 desativa.
  reminderEverySteps: 20
```

- O idioma que o usuário indicar explicitamente na conversa atual tem prioridade sobre a configuração; se ele mudar de ideia depois, vale a indicação mais recente.
- Os relatórios de progresso têm formato fixo: tarefas com várias etapas ou longas incluem, conforme necessário, os cinco itens «etapa / concluído / atual / próximo passo / bloqueio» (em «concluído» entram só fatos confirmados; se não houver bloqueio, o item é omitido); tarefas curtas são resolvidas em uma frase, sem forçar o modelo. Os nomes dos campos do modelo acompanham o idioma global, sem ajuste separado.
- Se a configuração estiver errada (item desconhecido, valor de idioma fora das opções), o plugin gera um erro direto indicando os valores aceitos, em vez de falhar silenciosamente; a exceção é a configuração `channels` das versões antigas, ignorada por compatibilidade.

## Desativar a injeção

Em «已安装插件» (Plugins instalados), dentro de «插件» (Plugins), encontre «交互语言» (Idioma de interação) e desligue o interruptor de ativação. Também é possível mudar o `config.enabled` do próprio `cordis.patch.yml` do plugin para `false` e recarregar o plugin ou reiniciar o serviço Web; nesse caso, o plugin continua aparecendo como ativado, mas não injeta as instruções. Voltar para `true` reativa a injeção. Não é necessário modificar nenhum preset.

## Autoteste

1. Depois de instalar, confirme em «插件» (Plugins) que ele está ativado. Se o DSH pedir reinício ou a instalação pela linha de comando não tiver sido carregada a quente, reinicie o serviço Web atual e atualize a página. Ao criar uma nova conversa, escolha «标准模式» (Modo padrão) no preset do Agent.
2. Envie a tarefa abaixo, que não especifica o idioma da resposta:

   > Run `node --version`, `node -p 'process.platform'`, and `node -p 'process.arch'` in order, one tool call per command. Wait for each result before making the next call; do not batch them. After the second result, send a standalone progress update before the third call. Then report all three results without modifying any files.

3. Verifique se o texto vindo do `description` no cartão da ferramenta, o relatório de progresso e a resposta final estão em chinês simplificado (o idioma padrão; se você tiver trocado o idioma global, verifique no idioma selecionado); comandos e saídas devem permanecer exatamente como estão. Abra outra conversa em «PTC 模式» (Modo PTC) e repita, exigindo um `run_code` separado para cada comando, e confira a descrição da linha da chamada externa. Se «PTC 模式» não aparecer, ative «显示代码工作视图» (Mostrar a visualização de trabalho com código) em «通用设置» (Configurações gerais).
4. Desative a injeção, abra uma nova conversa e repita o teste. O modelo pode já responder em chinês por conta própria, então o idioma da saída, sozinho, não prova se o interruptor está funcionando.

## Limitações

Trata-se de uma restrição suave via prompt: ela não altera ferramentas que não têm o campo `description` nem traduz os títulos fixos do DSH. Escopos que desativam o runtime-context opcional (como o «聊天模式», Modo de chat, embutido) não recebem esta instrução. Em tarefas longas, o modelo ainda pode desviar; você pode reafirmar o requisito na tarefa atual ou, no futuro, avaliar separadamente o uso de um lembrete `agent/pre-step` no primeiro passo de cada turno. Depois da desinstalação, a injeção para, mas o histórico das conversas não é reescrito.

## Licença

[MIT](LICENSE)

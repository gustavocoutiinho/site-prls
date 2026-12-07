# Gestão da PRLS

Aplicação de gestão com três níveis de leitura: Meu dia (execução), Gestão (áreas) e Diretoria (decisões). Processos e integrações ficam em entradas próprias.

## Endereços

- Oficial: `https://prls.minerbz.com.br/painel/gestao/`
- Preview protegido, somente leitura: `https://prls.minerbz.com.br/rascunho/gestao/`
- O preview usa a mesma versão e os mesmos dados da produção, com gravação bloqueada.
- `prls.vercel.app` redireciona a entrada para o endereço oficial e mantém as APIs e o retorno do OAuth. A tela de login oferece continuidade da sessão anterior.
- O projeto `porta-prls` encaminha esses caminhos. A raiz continua atendendo o CRM pelo endereço existente `crm-prls.minerbz.com.br`.

## Interface e estrutura

A interface adapta a referência Corbel enviada pelo Gustavo: tema claro monocromático, cartões arredondados, navegação superior e barra de ferramentas que passa para a base no celular. O tema escuro continua disponível. Os indicadores usam as consultas reais da PRLS, sem dados demonstrativos do template.

- `components/ui/corbel-sales-dashboard.tsx`: navegação, Meu dia, indicadores, gráfico diário, meta e prioridades.
- `frontend/main.tsx` e `frontend/styles.css`: montagem React e aparência compartilhada com as telas existentes.
- `lib/dashboard.ts`: transformação dos dados reais, preservando a diferença entre zero e leitura indisponível.
- `assets/gestao.js`: consultas e prioridades compartilhadas com a interface React por eventos.
- `_src/prls-os.template.html`, `_src/paginas-gestao.html` e `assets/gestao*`: telas existentes, navegação e integrações.
- `_src/compile.py`: monta o HTML e copia os recursos públicos, incluindo os arquivos versionados por hash do Vite.
- `api/`: funções Node em CommonJS. A camada React não altera os endpoints nem as credenciais.
- `components.json`: aliases e configuração compatível com shadcn; Tailwind 4 sem preflight para preservar as telas existentes.

`index.html` é gerado. Não editar à mão. `public/` e `.build/` são saídas locais e não entram no Git. As fontes Visby e Behind The Nineties são servidas localmente.

## Desenvolvimento

```bash
npm ci
npm run typecheck
npm test
npm run build
```

O build executa Vite antes do compilador Python e gera a versão pública em `public/`. Os testes cobrem integrações, navegação, proteção do preview e regras de dados do painel. Os arquivos de frontend usam TypeScript; as APIs mantêm seu formato atual.

As rotas antigas de Cockpit e Comercial convergem em Vendas; Indicadores e Tático convergem em Marketing. Os identificadores internos permanecem estáveis para conservar as integrações. Nenhum dado é excluído nessa consolidação.

## Dados e limites

Bling é a fonte única de faturamento. Shopify não é somada novamente. Receita total dividida pelo gasto no Meta é uma razão geral, sem atribuição; gasto por comprador não é CAC de novos clientes. Conversão só deve ser publicada quando conversa e pedido estiverem vinculados.

A DRE fica pendente enquanto faltarem registros nos grupos principais. Mesmo com os grupos preenchidos, o resultado é uma prévia dos lançamentos e exige conferência da equipe. A planilha de contas a pagar não é alterada nem apresentada como integração automática. Responsáveis e prazos continuam no Asana.

Os cartões indicam fonte, período e horário da consulta. Dias futuros não são vendas zeradas. A participação dos canais usa a soma dos próprios canais; eventual diferença com o fechamento oficial fica sinalizada.

## Acesso e publicação

Login por magic link. O acesso é delimitado por `AUTH_ALLOWED_DOMAINS` e `AUTH_ALLOWED_EMAILS`. Não liberar domínios públicos inteiros.

O projeto Vercel é `site-prls`, ID `prj_59yzsajVgrPI42IMdJHMAuxR2YTq`, ligado ao repositório `gustavocoutiinho/site-prls`. A publicação segue PR na `main`. Conferir o SHA do deploy e o conteúdo entregue pelo endereço oficial antes de anunciar a entrega.

O ponto de partida da reorganização foi recuperado do deploy `dpl_ErwS4SJdjtp6HYPSpYJJ6egKb2HA`, pois a antiga `main` não continha a aplicação inteira. O commit de preservação mantém os arquivos publicados, incluindo as correções de Suri e da ponte B2C.

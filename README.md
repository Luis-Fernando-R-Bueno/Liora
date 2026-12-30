# Liora

Controle de gastos pessoal, criado para substituir uma planilha e responder a uma
pergunta: **para onde meu dinheiro está indo neste mês?**

Abre direto, sem cadastro. Os dados ficam só no seu navegador.

![Painel da Liora com total do mês, sobra do salário, maior categoria e média mensal](docs/painel.png)

## Funcionalidades

- **Painel:** total do mês, sobra do salário, maior categoria, média mensal,
  resumos por categoria e por mês e gastos recentes.
- **Gastos:** cadastro, edição, exclusão, pesquisa e filtro por categoria e mês.
- **Histórico:** total e categorias de cada mês anterior.
- **Configurações:** salário, categorias e backup.
- **Offline:** instalável no celular e no computador, funciona sem internet após o
  primeiro acesso.

## Seus dados

Não há servidor: tudo é salvo no `localStorage`. Isso significa que **limpar os dados
do navegador apaga os registros** e que um aparelho não vê os gastos do outro.

Para guardar uma cópia ou mudar de aparelho, use **Configurações › Backup**. O arquivo
exportado leva gastos, categorias e salário. A importação:

- soma ao que já existe, sem apagar nada;
- ignora gastos repetidos;
- só usa o salário do arquivo se ainda não houver um salvo.

## Como executar

Requer Node.js 22 (a partir da 22.13) ou 24.

```bash
git clone https://github.com/Luis-Fernando-R-Bueno/Liora.git
cd Liora
npm install
npm run dev
```

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Verifica os tipos e gera a versão final em `dist/` |
| `npm run preview` | Abre localmente a versão gerada |
| `npm test` | Roda os testes |
| `npm run lint` | Analisa o código com o ESLint |

## Tecnologias

React 19, TypeScript, React Router e Vite, com CSS puro. Testes com Vitest.

## Estrutura

```text
public/            ícones, manifesto e service worker
src/
  componentes/     componentes usados em mais de uma tela
  estilos/         estilos globais e variáveis de cor, fonte e espaço
  hooks/           estado dos gastos, carrossel e rolagem
  pwa/             registro do service worker
  servicos/        leitura e gravação no localStorage
  telas/           inicial (painel e gastos), histórico e configurações
  types/           tipos compartilhados
  utils/           cálculos, datas, moeda e backup
```

Ao mexer no código:

- As chaves do `localStorage` começam com `controle-gastos:`, o nome antigo do projeto.
  Trocá-las faria sumir os dados de quem já usa.
- Ao alterar um arquivo de `public/` sem mudar o nome dele, aumente a versão de
  `CACHE_NAME` em `public/sw.js`. Sem isso, quem já acessou continua com o antigo.

## Publicação

O `vercel.json` já redireciona as rotas para o `index.html`. Em outra hospedagem, é
preciso configurar esse mesmo redirecionamento.

## Autor

Desenvolvido por **Luis Fernando Rodrigues Bueno**.

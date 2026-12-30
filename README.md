<p align="center">
  <img src="./public/favicon.svg" width="110" alt="Logo da Liora: quatro círculos roxos ligados por linhas">
</p>

<h1 align="center">Liora</h1>

<p align="center">
  <strong>Para onde meu dinheiro está indo neste mês?</strong>
</p>

<p align="center">
  Controle de gastos pessoal, criado para substituir uma planilha.<br>
  Abre direto, sem cadastro, e os dados ficam só no seu navegador.
</p>

<p align="center">
  <a href="https://liora-rho.vercel.app/painel">
    <img src="https://img.shields.io/badge/Acessar%20o%20site-a855f7?style=for-the-badge&logo=vercel&logoColor=white" alt="Acessar o site">
  </a>
  <a href="#-como-executar">
    <img src="https://img.shields.io/badge/Executar%20localmente-262626?style=for-the-badge&logo=vite&logoColor=a855f7" alt="Executar localmente">
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-262626?style=for-the-badge&logo=react&logoColor=white&labelColor=262626" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-5-303030?style=for-the-badge&logo=typescript&logoColor=white&labelColor=303030" alt="TypeScript 5">
  <img src="https://img.shields.io/badge/Vite-8-262626?style=for-the-badge&logo=vite&logoColor=white&labelColor=262626" alt="Vite 8">
  <img src="https://img.shields.io/badge/PWA-offline-303030?style=for-the-badge&logo=pwa&logoColor=white&labelColor=303030" alt="PWA, funciona offline">
</p>

---

## 📱 Telas

| | Tela | O que faz |
|:---:|---|---|
| 📊 | **Painel** | Total do mês, sobra do salário, maior categoria, média mensal, resumos por categoria e por mês e gastos recentes. |
| 💸 | **Gastos** | Cadastro, edição, exclusão, pesquisa e filtro por categoria e mês. |
| 🗓️ | **Histórico** | Total e categorias de cada mês anterior. |
| ⚙️ | **Configurações** | Salário, categorias e backup. |

---

## 🔒 Seus dados

Não há conta nem servidor: tudo é salvo no `localStorage`. Por isso:

* **limpar os dados do navegador apaga os registros**;
* um aparelho não vê os gastos do outro.

Para guardar uma cópia ou mudar de aparelho, use **Configurações › Backup**. O arquivo leva gastos, categorias e salário. A importação soma ao que já existe, ignora gastos repetidos e só usa o salário do arquivo se ainda não houver um salvo.

---

## 🎨 Identidade visual

<p align="center">
  <img src="https://img.shields.io/badge/Fundo-%23262626-262626?style=for-the-badge&labelColor=262626" alt="Fundo #262626">
  <img src="https://img.shields.io/badge/Superf%C3%ADcie-%23303030-303030?style=for-the-badge&labelColor=262626" alt="Superfície #303030">
  <img src="https://img.shields.io/badge/Borda-%23454545-454545?style=for-the-badge&labelColor=262626" alt="Borda #454545">
  <img src="https://img.shields.io/badge/Texto-%23D4D4D8-d4d4d8?style=for-the-badge&labelColor=262626" alt="Texto #D4D4D8">
  <img src="https://img.shields.io/badge/Roxo-%23A855F7-a855f7?style=for-the-badge&labelColor=262626" alt="Roxo #A855F7">
</p>

**Fredoka** nos destaques e **Inter** no restante, as duas servidas pelo próprio site.

---

## 🏗️ Arquitetura

```text
Liora/
├── docs/                 o que é o projeto
├── public/               ícones, manifesto e service worker
├── src/
│   ├── componentes/      componentes usados em mais de uma tela
│   ├── estilos/          estilos globais e variáveis de tema
│   ├── hooks/            estado dos gastos, carrossel e rolagem
│   ├── pwa/              registro do service worker
│   ├── servicos/         leitura e gravação no localStorage
│   ├── telas/            inicial (painel e gastos), histórico e configurações
│   ├── types/            tipos compartilhados
│   └── utils/            cálculos, datas, moeda e backup
└── vercel.json           envia todas as rotas para o index.html
```

Dois cuidados ao mexer no código:

* **Chaves do `localStorage`:** começam com `controle-gastos:`, o nome antigo do projeto. Trocá-las faria sumir os dados de quem já usa.
* **Arquivos de `public/`:** ao alterar um sem mudar o nome, aumente a versão de `CACHE_NAME` em `public/sw.js`. Sem isso, quem já acessou pode continuar com o antigo.

---

## ⚙️ Tecnologias

* **React 19**, **TypeScript** em modo estrito e **Vite 8**
* **React Router** para as rotas
* **CSS puro**, separado por componente
* **Service worker** próprio, para abrir sem internet após o primeiro acesso
* **Vitest** para os testes e **ESLint** para a padronização
* **Vercel** para a publicação

---

## 🚀 Como executar

> Requer **Node.js 22** (a partir da 22.13) ou **24**.

```bash
git clone https://github.com/Luis-Fernando-R-Bueno/Liora.git
cd Liora
npm install
npm run dev
```

Depois, é só abrir `http://localhost:5173`.

| Comando | O que faz |
|---|---|
| `npm run build` | Verifica os tipos e gera a versão final em `dist/` |
| `npm run preview` | Abre localmente a versão gerada |
| `npm test` | Roda os testes |
| `npm run lint` | Analisa o código |

---

## 📄 Licença

Distribuído sob a licença MIT. Veja o arquivo [`LICENSE`](./LICENSE).

---

## 👨‍💻 Autor

Desenvolvido por **Luis Fernando Rodrigues Bueno**.

<p>
  <a href="https://instagram.com/luisnanddo">
    <img src="https://img.shields.io/badge/luisnanddo-E4405F?style=for-the-badge&logo=instagram&logoColor=white" alt="Instagram luisnanddo">
  </a>
  <a href="mailto:77luisnando@gmail.com">
    <img src="https://img.shields.io/badge/77luisnando@gmail.com-262626?style=for-the-badge&logo=gmail&logoColor=white" alt="E-mail 77luisnando@gmail.com">
  </a>
</p>

# Futebol de Botão (Futebol de Mesa)

Jogo web de futebol de botão com física 2D em tempo real (**Matter.js** + **HTML5 Canvas**), IA adversária, editor de formações táticas e modo torneio eliminatório — construído com **React 18**, **TypeScript** e **Vite**.

🔗 **Jogue online:** [futebol-de-mesa-tau.vercel.app](https://futebol-de-mesa-tau.vercel.app)

---

## Problema e Solução

**Problema:** Recriar a jogabilidade do futebol de botão no navegador exige física 2D responsiva (colisões entre botões, bola e traves com atrito e restituição naturais), interface fluida para desktop e mobile, além de modos de jogo que mantenham a partida envolvente.

**Solução:** Uma aplicação web estruturada em **arquitetura baseada em features**, combinando a engine física **Matter.js** e renderização customizada em **HTML5 Canvas** com React + TypeScript para placar, seleção de clubes, formações táticas e chaveamento completo de torneio.

---

## Stack e Arquitetura

### Tecnologias
- **React 18** + **TypeScript**
- **Matter.js** (simulação de física 2D e colisões)
- **HTML5 Canvas** (renderização do campo, botões e bola)
- **Vite** (build e servidor de desenvolvimento)
- **Vercel** (deploy contínuo)

### Estrutura (Feature-Based)
```text
futebol-de-mesa/
├── src/
│   ├── app/                     # Entrada da aplicação
│   ├── core/                    # Clubes, formações padrão, tipos e viewport
│   ├── features/
│   │   ├── match/
│   │   │   ├── engine/          # Física (Matter.js), renderização (Canvas) e IA
│   │   │   ├── hooks/           # Controle de sessão da partida
│   │   │   └── components/      # Canvas, placar, controles, overlays e modal mobile
│   │   ├── menu/                # Menu principal e seleção de times
│   │   ├── tactics/             # Modal e hook de formações táticas
│   │   └── tournament/          # Chaveamento eliminatório, serviço e tela de campeão
│   └── shared/                  # Utilitários (relógio, fullscreen) e componentes base
├── package.json
└── vite.config.ts
```

---

## Funcionalidades

- **Física 2D realista:** movimentação, colisões e atrito simulados com Matter.js.
- **Partida contra IA:** adversário automatizado com tomada de decisão em tempo real (`engine/ai.ts`).
- **Clubes e Formações Táticas:** escolha de times e posicionamento tático customizável antes da partida.
- **Modo Torneio:** chaveamento eliminatório completo até a tela do campeão.
- **Experiência responsiva:** suporte a tela cheia e aviso de orientação para dispositivos móveis.

---

## Como Rodar Localmente

### Pré-requisitos
- Node.js 18+

### Instalação e Execução
```bash
git clone https://github.com/Guirn13/futebol-de-mesa.git
cd futebol-de-mesa
npm install
npm run dev
```

*(O projeto não exige variáveis de ambiente para execução local.)*

### Build de Produção
```bash
npm run build
```

---

## Demonstração

Acesse e jogue diretamente no navegador em **[futebol-de-mesa-tau.vercel.app](https://futebol-de-mesa-tau.vercel.app)**.

---

## Autor

**Guilherme Neves** — [GitHub](https://github.com/Guirn13) • [Portfólio](https://guirn.com.br) • [LinkedIn](https://www.linkedin.com/in/guilherme-neves-868090231/)

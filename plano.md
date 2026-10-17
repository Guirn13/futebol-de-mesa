# Futebol de Botão — MVP

## Objetivo

Criar um jogo de futebol de botão para navegador usando React, TypeScript, HTML Canvas e Matter.js.

A primeira versão será para dois jogadores no mesmo computador, com turnos alternados, cinco peças por time e vitória ao marcar três gols.

## Regras do jogo

- Dois times: **Preto** e **Azul**.
- Cada time tem cinco peças.
- O Time Preto começa.
- Apenas o time da vez pode mover uma peça.
- O jogador seleciona uma peça com o mouse, arrasta para mirar e solta para chutar.
- Quanto maior o arrasto, maior a força, respeitando um limite máximo.
- A jogada termina quando todas as peças e a bola param.
- Depois de cada jogada, a vez passa para o adversário.
- A bola deve permanecer dentro dos limites do campo.
- Os gols atualizam o placar automaticamente.
- O primeiro time a marcar três gols vence.
- O botão **Nova partida** reinicia o jogo.

## Tecnologias

| Tecnologia | Responsabilidade |
|---|---|
| React | Interface, placar e estado da partida |
| TypeScript | Tipagem e organização do código |
| HTML Canvas | Desenho do campo, peças, bola e mira |
| Matter.js | Física 2D, colisões e atrito |
| Vite | Servidor de desenvolvimento e build |

## Estrutura do projeto

```text
src/
├── app/
│   └── App.tsx
├── components/
│   ├── Scoreboard.tsx
│   ├── GameControls.tsx
│   └── MainMenu.tsx
├── game/
│   ├── config.ts
│   ├── draw.ts
│   ├── physics.ts
│   └── types.ts
├── styles.css
└── main.tsx
```

## Mecânica de uma jogada

1. O jogador seleciona uma peça do próprio time.
2. Arrasta o mouse para trás, na direção oposta ao chute.
3. O jogo mostra a mira e a força aproximada.
4. Ao soltar o mouse, uma força é aplicada à peça.
5. A física simula o movimento e as colisões.
6. O jogo aguarda que todos os corpos parem.
7. O turno muda para o outro time.

## Física e limites do campo

A implementação deve combinar duas proteções para a bola:

1. **Paredes físicas:** impedem que a bola ultrapasse as laterais e o fundo do campo.
2. **Correção de limites:** verifica a posição da bola a cada atualização e corrige sua posição e velocidade caso ultrapasse os limites por erro numérico.

As aberturas dos gols precisam permitir que a bola entre, enquanto as traves devem bloquear entradas fora da abertura.

Quando a bola cruzar a linha do gol, o sistema deve registrar o ponto, atualizar o placar e reposicionar as peças para a saída.

## Etapas de desenvolvimento

### Etapa 1 — Campo e visual

- Desenhar o campo verde e suas marcações.
- Desenhar os gols, as peças pretas e azuis e a bola.
- Exibir o placar e o time da vez.

### Etapa 2 — Controle pelo mouse

- Selecionar peças.
- Mostrar direção e força do chute.
- Limitar a força máxima.
- Bloquear comandos durante o movimento.

### Etapa 3 — Física

- Implementar movimento e colisões.
- Ajustar atrito e desaceleração.
- Criar paredes e traves.
- Garantir que a bola não saia do campo.

### Etapa 4 — Regras da partida

- Alternar turnos automaticamente.
- Detectar gols.
- Atualizar o placar.
- Encerrar a partida ao chegar a três gols.
- Implementar reinício da partida.

### Etapa 5 — Testes e acabamento

- Testar colisões fortes e fracas.
- Testar gols pelas duas extremidades.
- Verificar se a bola permanece dentro do campo.
- Ajustar física e controles.
- Validar a interface em diferentes tamanhos de tela.

## Como executar o projeto

Requisitos: Node.js e npm.

```bash
npm install
npm run dev
```

Abra no navegador a URL local apresentada pelo Vite, normalmente `http://localhost:5173`.

Para verificar o build de produção:

```bash
npm run build
npm run preview
```

## Critérios de aceite do MVP

- [ ] O jogo abre no navegador sem erros.
- [ ] Há cinco peças pretas e cinco azuis.
- [ ] Só é possível selecionar peças do time da vez.
- [ ] O jogador consegue mirar e chutar com o mouse.
- [ ] A força do chute tem um limite máximo.
- [ ] Peças e bola colidem de forma consistente.
- [ ] A vez muda somente depois que a jogada termina.
- [ ] A bola não sai do campo.
- [ ] Os gols são contabilizados corretamente.
- [ ] O primeiro time a fazer três gols vence.
- [ ] Nova partida zera o placar e reposiciona as peças.

## Fora do escopo da primeira versão

- Multiplayer online.
- Jogador controlado por inteligência artificial.
- Contas, login ou salvamento em servidor.
- Torneios e estatísticas persistentes.
- Efeitos sonoros e animações avançadas.

## Próximas melhorias

Depois de validar o MVP, considerar adicionar sons, animações de gol, personalização dos times, regras configuráveis e modo contra o computador.
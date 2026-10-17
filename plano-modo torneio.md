# Plano de implementação — Modo Torneio

## 1. Objetivo

Adicionar um modo de jogo de torneio ao jogo de futebol de botão, desenvolvido em React, TypeScript, HTML Canvas e Matter.js.

O jogador poderá escolher um dos 10 times disponíveis e disputar um campeonato eliminatório contra a máquina. Os outros 7 times participantes serão escolhidos aleatoriamente, formando um torneio com 8 equipes.

O jogador disputará suas partidas manualmente. As partidas entre os demais times serão simuladas automaticamente. Conforme os resultados forem definidos, o chaveamento será atualizado até a final e a definição do campeão.

Se o jogador for eliminado, poderá continuar acompanhando o campeonato e simular as partidas restantes para descobrir quem será o campeão.

## 2. Regras do torneio

- Existem 10 times disponíveis para seleção.
- O jogador escolhe um time para representar.
- Os outros 7 participantes são sorteados aleatoriamente entre os 9 times restantes.
- O torneio terá 8 participantes.
- O formato será eliminatório: perdeu, está fora.
- Cada confronto terá apenas uma partida.
- O jogador controla seu próprio time nas partidas disputadas.
- A máquina controla os adversários nas partidas contra o jogador.
- Os confrontos sem participação do jogador serão simulados automaticamente.
- O vencedor de cada confronto avança para a próxima fase.
- O chaveamento será atualizado após cada resultado.
- O torneio terá quartas de final, semifinal e final.
- O campeão será definido após a final.
- Se o jogador perder, poderá visualizar o chaveamento e usar o botão **Simular torneio** para concluir o campeonato.
- Ao término, será exibido o campeão do torneio.

## 3. Fluxo de navegação

1. O jogador acessa o menu principal.
2. Seleciona o modo **Torneio**.
3. Escolhe um dos 10 times disponíveis.
4. O sistema sorteia os outros 7 participantes.
5. O jogo gera o chaveamento das quartas de final.
6. Os confrontos sem participação do jogador são simulados.
7. Quando chega a vez do jogador, ele disputa a partida contra a máquina.
8. O resultado é registrado e o vencedor avança.
9. O processo se repete nas semifinais e na final.
10. O torneio termina com a exibição do campeão.

Se o jogador for eliminado, o fluxo muda para o acompanhamento do chaveamento, com a opção de simular as partidas restantes.

## 4. Estrutura do torneio

### 4.1. Quartas de final

- 8 times participantes.
- 4 confrontos.
- 4 classificados para a semifinal.

### 4.2. Semifinal

- 4 times classificados.
- 2 confrontos.
- 2 classificados para a final.

### 4.3. Final

- 2 times classificados.
- 1 confronto.
- 1 campeão.

### Resumo

| Fase | Participantes | Confrontos | Classificados |
|---|---:|---:|---:|
| Quartas de final | 8 | 4 | 4 |
| Semifinal | 4 | 2 | 2 |
| Final | 2 | 1 | 1 |
| **Total** | — | **7** | **1 campeão** |

## 5. Sorteio dos participantes

O sorteio deverá ocorrer depois que o jogador escolher seu time.

### Regras do sorteio

1. Obter a lista dos 10 times disponíveis.
2. Remover o time escolhido pelo jogador da lista de candidatos.
3. Embaralhar os 9 times restantes.
4. Selecionar os primeiros 7 times.
5. Adicionar o time escolhido pelo jogador aos participantes.
6. Embaralhar os 8 participantes para definir o chaveamento.
7. Criar os 4 confrontos das quartas de final.

O sorteio deve garantir que:

- O time escolhido pelo jogador sempre participe.
- Nenhum time apareça duas vezes no mesmo torneio.
- Exatamente 8 times participem.
- Os outros 7 times sejam escolhidos aleatoriamente entre os restantes.
- O sorteio seja realizado apenas uma vez por torneio, sem alterar os participantes durante as fases.

## 6. Chaveamento visual

O jogo deverá ter uma tela dedicada ao chaveamento, mostrando todas as fases e os confrontos.

Exemplo ilustrativo:

```text
QUARTAS DE FINAL       SEMIFINAL             FINAL

Time A ─────┐
            ├─ Vencedor 1 ───┐
Time B ─────┘                │
                             ├─ Finalista 1 ──┐
Time C ─────┐                │                │
            ├─ Vencedor 2 ───┘                │
Time D ─────┘                                 ├─ CAMPEÃO
                                              │
Time E ─────┐                                 │
            ├─ Vencedor 3 ───┐                │
Time F ─────┘                │                │
                             ├─ Finalista 2 ──┘
Time G ─────┐                │
            ├─ Vencedor 4 ───┘
Time H ─────┘
```

### Informações exibidas em cada confronto

- Nome dos dois times.
- Escudo ou identificação visual do time.
- Placar da partida, quando concluída.
- Situação do confronto: aguardando, em andamento ou concluído.
- Indicação do vencedor.
- Destaque para o time escolhido pelo jogador.
- Indicação de qual confronto será disputado pelo jogador.

### Comportamento do chaveamento

- Os confrontos ainda não disputados aparecem como pendentes.
- Os confrontos simulados exibem seus placares.
- O confronto do jogador permite iniciar a partida.
- O vencedor é conectado à próxima fase.
- O chaveamento completo permanece visível durante o torneio.
- Ao terminar, o caminho percorrido pelo campeão recebe destaque visual.

## 7. Sistema de simulação de partidas

As partidas que não envolvem o jogador devem ser resolvidas automaticamente.

### 7.1. Simulação de resultados

Criar uma função responsável por gerar o placar de cada confronto.

A simulação deverá:

1. Receber os dois times do confronto.
2. Gerar um placar para cada equipe.
3. Determinar o vencedor.
4. Registrar o resultado.
5. Atualizar o estado do torneio.
6. Classificar o vencedor para a próxima fase.

A simulação deve ser independente da física do Matter.js, pois não é necessário renderizar o campo para partidas que o jogador não está disputando.

### 7.2. Resultados válidos

- O vencedor deve ser sempre um dos dois participantes.
- O placar deve respeitar as regras da partida.
- Não pode existir empate ao final de um confronto eliminatório.
- Caso a simulação gere empate, deve aplicar uma regra de desempate.
- O resultado de um confronto concluído não pode ser sorteado novamente.

**Regra recomendada para o MVP:** gerar placares de gols e, em caso de empate, simular uma disputa de pênaltis para definir o classificado. Na primeira versão, o desempate pode ser representado por um resultado simplificado, sem implementar a mecânica de pênaltis no Canvas.

### 7.3. Simulação automática

Quando o jogador avança de fase, os confrontos da outra parte do chaveamento poderão ser simulados automaticamente.

Exemplo:

- O jogador vence as quartas de final.
- A partida paralela das quartas é simulada.
- O sistema identifica os dois semifinalistas.
- O jogador visualiza o adversário da semifinal.
- O confronto seguinte do jogador fica disponível.

As partidas simuladas devem apresentar seus resultados no chaveamento antes de o jogador disputar a próxima fase.

## 8. Integração com as partidas controladas pelo jogador

Quando um confronto envolver o time escolhido pelo jogador, a partida deverá usar a mecânica já existente no jogo.

### Fluxo

1. Identificar o adversário definido pelo chaveamento.
2. Inicializar a partida com os dois times corretos.
3. Aplicar as regras existentes de movimentação, colisão e gols.
4. Encerrar a partida conforme as regras do jogo.
5. Registrar o placar no torneio.
6. Identificar o vencedor.
7. Atualizar o chaveamento.
8. Classificar o vencedor para a fase seguinte ou eliminar o perdedor.

A partida do torneio deverá reutilizar o motor de jogo existente, evitando duplicar a lógica de física e de pontuação.

### Condições importantes

- O jogador controla somente o time selecionado no início do torneio.
- O adversário é controlado pela máquina.
- O time do jogador não pode ser substituído entre as fases.
- O resultado da partida deve ser registrado apenas uma vez.
- Ao retornar ao chaveamento, o resultado deve permanecer salvo no estado do torneio.
- A próxima partida só poderá começar quando o resultado anterior estiver confirmado.

## 9. Comportamento após eliminação

Quando o jogador perder uma partida, o torneio não deverá terminar imediatamente.

O sistema deverá:

1. Registrar a derrota do time do jogador.
2. Marcar o time como eliminado.
3. Exibir uma mensagem informando a eliminação.
4. Mostrar o chaveamento atualizado.
5. Bloquear o início de novas partidas controladas pelo jogador.
6. Exibir o botão **Simular torneio**.

### Botão "Simular torneio"

Ao clicar no botão:

- Todos os confrontos pendentes serão simulados.
- Os vencedores avançarão pelas fases.
- O chaveamento será atualizado após cada resultado.
- As partidas já concluídas permanecerão inalteradas.
- O processo continuará até a final.
- O campeão será exibido ao final.

A simulação não deverá apagar ou modificar os resultados anteriores.

## 10. Tela de campeão

Ao finalizar o torneio, exibir uma tela especial com:

- Nome do campeão.
- Escudo ou identidade visual do time.
- Placar da final.
- Caminho percorrido pelo campeão.
- Chaveamento completo com todos os resultados.
- Indicação da posição final do time do jogador.
- Botão **Novo torneio**.
- Botão **Voltar ao menu**.

Se o jogador conquistar o título, exibir uma mensagem de vitória. Se outro time vencer, mostrar o campeão da competição.

## 11. Estrutura de dados sugerida

Criar tipos específicos para representar o estado do torneio.

```ts
export type TournamentPhase =
  | "quarterfinal"
  | "semifinal"
  | "final";

export type MatchStatus =
  | "pending"
  | "in-progress"
  | "completed";

export interface TournamentMatch {
  id: string;
  phase: TournamentPhase;
  homeTeamId: string;
  awayTeamId: string;
  homeScore: number | null;
  awayScore: number | null;
  winnerTeamId: string | null;
  status: MatchStatus;
}

export interface Tournament {
  id: string;
  playerTeamId: string;
  participantTeamIds: string[];
  matches: TournamentMatch[];
  eliminated: boolean;
  championTeamId: string | null;
  status: "in-progress" | "completed";
}
```

Os identificadores dos times devem apontar para o cadastro de equipes já utilizado pelo jogo. Os placares podem ser nulos enquanto o confronto estiver pendente.

A estrutura poderá ser adaptada caso o projeto já possua tipos de times, partidas ou resultados.

## 12. Estrutura de arquivos sugerida

```text
src/
├── components/
│   ├── MainMenu.tsx
│   └── tournament/
│       ├── TournamentSetup.tsx
│       ├── TeamPicker.tsx
│       ├── TournamentBracket.tsx
│       ├── BracketMatch.tsx
│       ├── TournamentHeader.tsx
│       └── TournamentChampion.tsx
├── game/
│   ├── types.ts
│   └── ...
├── features/
│   └── tournament/
│       ├── types.ts
│       ├── tournamentService.ts
│       ├── drawParticipants.ts
│       ├── generateBracket.ts
│       ├── simulateMatch.ts
│       ├── advanceWinner.ts
│       └── tournamentReducer.ts
└── app/
    └── App.tsx
```

### Responsabilidades

| Arquivo | Responsabilidade |
|---|---|
| `TournamentSetup.tsx` | Selecionar o time e criar o torneio |
| `TeamPicker.tsx` | Exibir os 10 times disponíveis |
| `TournamentBracket.tsx` | Renderizar todas as fases |
| `BracketMatch.tsx` | Mostrar os participantes e o resultado de um confronto |
| `TournamentHeader.tsx` | Mostrar fase atual e situação do torneio |
| `TournamentChampion.tsx` | Exibir o resultado final |
| `drawParticipants.ts` | Sortear os 7 times adicionais |
| `generateBracket.ts` | Criar os confrontos iniciais |
| `simulateMatch.ts` | Gerar resultados das partidas automáticas |
| `advanceWinner.ts` | Encaminhar vencedores para a fase seguinte |
| `tournamentReducer.ts` | Centralizar as transições de estado |
| `tournamentService.ts` | Coordenar as operações do torneio |

A estrutura é uma proposta. Deve ser adaptada à arquitetura atual do projeto, evitando duplicar componentes e tipos que já existam.

## 13. Etapas de desenvolvimento

### Etapa 1 — Seleção do time e criação do torneio

- [ ] Adicionar a opção Torneio ao menu principal.
- [ ] Exibir os 10 times disponíveis.
- [ ] Permitir escolher um time.
- [ ] Sortear os outros 7 participantes.
- [ ] Garantir que não existam equipes duplicadas.
- [ ] Criar os 4 confrontos das quartas de final.

### Etapa 2 — Chaveamento visual

- [ ] Criar a tela de chaveamento.
- [ ] Exibir quartas de final, semifinal e final.
- [ ] Exibir os times de cada confronto.
- [ ] Mostrar os resultados concluídos.
- [ ] Destacar o time escolhido pelo jogador.
- [ ] Indicar o próximo confronto do jogador.

### Etapa 3 — Simulação das partidas

- [ ] Criar a função de simulação de resultados.
- [ ] Definir uma regra de desempate.
- [ ] Registrar o resultado de cada confronto.
- [ ] Simular as partidas que não envolvem o jogador.
- [ ] Classificar automaticamente os vencedores.
- [ ] Atualizar o chaveamento.

### Etapa 4 — Integração com o jogo

- [ ] Iniciar partidas reais com os times corretos.
- [ ] Reutilizar a física e as regras atuais.
- [ ] Registrar o placar após o encerramento.
- [ ] Avançar o vencedor para a próxima fase.
- [ ] Impedir que um confronto concluído seja repetido indevidamente.

### Etapa 5 — Eliminação e simulação completa

- [ ] Detectar a derrota do jogador.
- [ ] Marcar seu time como eliminado.
- [ ] Exibir o botão Simular torneio.
- [ ] Simular os confrontos pendentes.
- [ ] Preservar os resultados anteriores.
- [ ] Concluir automaticamente o campeonato.

### Etapa 6 — Campeão e acabamento

- [ ] Criar a tela de campeão.
- [ ] Exibir o resultado da final.
- [ ] Mostrar o chaveamento completo.
- [ ] Permitir iniciar um novo torneio.
- [ ] Permitir voltar ao menu principal.
- [ ] Validar o comportamento em diferentes tamanhos de tela.

## 14. Critérios de aceite

- [ ] O modo Torneio está disponível no menu.
- [ ] O jogador pode escolher um dos 10 times.
- [ ] O torneio possui exatamente 8 participantes.
- [ ] Os outros 7 times são sorteados sem duplicações.
- [ ] O chaveamento contém 4 quartas de final, 2 semifinais e 1 final.
- [ ] O jogador disputa suas partidas contra a máquina.
- [ ] As demais partidas são simuladas.
- [ ] Os vencedores avançam corretamente.
- [ ] O placar das partidas reais aparece no chaveamento.
- [ ] Os resultados simulados são mantidos.
- [ ] Uma derrota elimina o time do jogador.
- [ ] Após a eliminação, é possível simular as partidas restantes.
- [ ] A simulação termina somente quando houver um campeão.
- [ ] O campeão é exibido corretamente.
- [ ] É possível iniciar um novo torneio sem reaproveitar resultados antigos.
- [ ] Não há alterações indevidas no modo de partida normal.

## 15. Fora do escopo inicial

- Multiplayer online.
- Torneios com mais de 8 participantes.
- Fase de grupos.
- Partidas de ida e volta.
- Ranking persistente de campeonatos.
- Histórico de torneios salvos em servidor.
- Simulação visual em tempo real das partidas entre a
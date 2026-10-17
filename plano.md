A melhor forma de adicionar a escolha de escalação ao seu jogo é criar uma etapa de configuração antes do início da partida, permitindo que os jogadores escolham a formação de cada time e visualizem como as cinco peças ficarão posicionadas no campo.

Como seu jogo usa React + TypeScript + Canvas + Matter.js, eu faria isso sem alterar a mecânica principal de movimentação, colisões e turnos.

## 1. Como funcionaria a nova funcionalidade

[5-a-side formation: 2-1-1 - Soccer & Football Formations - Soccer Coach Weekly](https://images.openai.com/static-rsc-4/P4EWOjoF5p82H5WmjUksI7dXEkxb_2lBjAJ03xS1CTmKyUGRmlrLfj8lFN5MRE9rC1IravPcZqDWviJjWWnf21CjZOhDTpkzVqDPMzw5Xzbv36u-cxKmrUt79Cohq0UXpeLNqHiQ-T3sDQfkW19w-Irj5LEyXEXCH80QeaGGc6g?purpose=inline)

1\. Menu de configuração

Antes de iniciar, o jogador escolhe a escalação do time Preto e do time Azul. O menu mostra as formações disponíveis e uma prévia do campo.

[5-a-side formation: 1-2-1 - Soccer & Football Formations - Soccer Coach Weekly](https://images.openai.com/static-rsc-4/viQJMnJyUAF3cxM80p3sY6Kf7JzkwcMeKHRjbEUhbRPmnhkaD724q8uFi6G7MOQ7NcsSdYGe3-K2h3jj0teO1lcVJA_7TpNDb7rSBcLxTl7h_OznQjGuqSW6upsVkKwRs472LP8581PEzcp4P1yma3kgM0459GBj6_nfu36W3o4?purpose=inline)

2\. Prévia tática

Ao selecionar uma formação, as peças aparecem nas posições correspondentes. A prévia deve respeitar o lado de ataque de cada time.

[Haz tu propio campo de fútbol de chapas](https://images.openai.com/static-rsc-4/SLmKNS8xYduBx-pN3MHx2APC-TjE2YbzrzxDTaLN8S9tHj0pi3-T9rJ-GZwFjnkr-1mMKdAGPcrt1gw5dVe4vtaeWv-vA4_t_yvrDUwNfESqPo2MIJb_vrC8ow1092iRSHUwrcpjMNcyY6TNvHGW9AMMjzjJ9rLf4_LwEuHxEos?purpose=inline)

3\. Iniciar partida

Ao clicar em Começar jogo, o sistema cria as peças nas posições escolhidas, inicializa a física e mantém as regras atuais da partida.

## 2. Formações disponíveis no MVP

Eu começaria com quatro opções predefinidas. Cada time tem cinco peças no total: um goleiro e quatro jogadores de linha.

[6 killer formations in 5 a side football – Artofit](https://images.openai.com/static-rsc-4/DqtktXbhrpEYc0CZ1_RX5SG2nZVz7CUFd3MuB7vJSZzGNezDsV4G840RvvC392IN2PlrMXHwwB-3-kfTQ5ZiW4-lPHUUqjqBJnqInnqxrHRczzdgIOTMYBj3T9QPREy7DhUP_ZsSnFvIn1EgELnRXx1EI1mhPXi7tcZhWMWslos?purpose=inline)

Equilibrada — 2-1-1

Padrão

- 2 defensores
- 1 meio-campista
- 1 atacante

Recomendação para a formação inicial.

[5-a-side formation: 1-1-2 - Soccer & Football Formations - Soccer Coach Weekly](https://images.openai.com/static-rsc-4/Z3vfEs8TwOdBFrYjJJbDq9ybi96UjNKR-dy-wwDuGWky4P3_nsuLg1_y5HgU-GDbOlPULWwJY5F1XRiGLy9ExhWwQ4AZQbfKiPGC098SBsMwun4jooheQTCMirF6xn8AQLkSNYCzW14fabEKozngjNZTsAB-B3c9i9zNhlEVqYE?purpose=inline)

Posse de bola — 1-2-1

- 1 defensor
- 2 meio-campistas
- 1 atacante

Mais opções de passe pelo centro.

[Youth Soccer Positions Made Easy - Soccer Source Coaching](https://images.openai.com/static-rsc-4/nDi2wko4DFKOg5MbjbvnhJT0Ge07cQSd1e4LIUrZWbM-fDHe1o0FANFgaCLW7gSYTBpDckau__BQchZJ5rTAyqQIP-KMX4WT6H6AkPrdgjT6kNNJW7v9AoO8u0fX3UsVLOok-U8xJSGTUmojFEQunqSmd_QpTUbZuNwaAB5jFLc?purpose=inline)

Ofensiva — 1-1-2

- 1 defensor
- 1 meio-campista
- 2 atacantes

Prioriza finalizações e pressão ofensiva.

[Best Formations for 6v6 – TheMastermindSite](https://images.openai.com/static-rsc-4/LxoOoi--Rmsnn59dI6oeFw5pmRJukAozccmR_Qna7tGk2OoQ39kssiD_MXI_fopMkqGCIGJl5azNIrwqTh9F9DVzSGC_Cz-naR7QDw2aJA0JH0Fx-0_pcwzxOgvsp9UPFZ_AW9El6vsKv1iMyIuv5v8h24BdXL7kUAd2imGwfuE?purpose=inline)

Defensiva — 3-0-1

- 3 defensores
- 0 meio-campistas
- 1 atacante

Prioriza proteção da própria meta.

## 3. Plano técnico de implementação

### Etapa 1 — Criar os tipos de escalação

Adicione um arquivo `src/game/formations.ts` para centralizar as formações disponíveis e as posições de cada peça.

Sugestão de tipos:

```
export type FormationId = "2-1-1" | "1-2-1" | "1-1-2" | "3-0-1";

export interface Formation {
  id: FormationId;
  name: string;
  description: string;
  positions: {
    role: "goalkeeper" | "defender" | "midfielder" | "striker";
    x: number;
    y: number;
  }[];
}
```

Decisão importante: armazene as posições em coordenadas normalizadas, de `0` a `1`, em vez de pixels. Assim, a escalação funciona em campos de diferentes tamanhos.

### Etapa 2 — Criar o seletor de escalação

Adicione os componentes:

```
src/
├── components/
│   ├── FormationSelector.tsx
│   ├── FormationPreview.tsx
│   └── MatchSetup.tsx
└── game/
    └── formations.ts
```

Responsabilidades:

| Componente          | Responsabilidade                             |
| ------------------- | -------------------------------------------- |
| `MatchSetup`        | Configurar os dois times e iniciar a partida |
| `FormationSelector` | Exibir as formações disponíveis              |
| `FormationPreview`  | Mostrar a distribuição das peças no campo    |
| `formations.ts`     | Definir as formações e suas coordenadas      |

O `MatchSetup` mantém a formação selecionada de cada time no estado do React.

### Etapa 3 — Integrar com a física do Matter.js

Quando a partida começar, o sistema deverá:

1. Ler a formação selecionada pelo time Preto.
2. Converter as coordenadas normalizadas para posições reais no campo.
3. Repetir o processo para o time Azul, espelhando a formação para que cada equipe ataque na direção correta.
4. Criar os corpos físicos das peças nas posições calculadas.
5. Posicionar a bola no centro e liberar a primeira jogada.

A formação deve ser aplicada na criação dos corpos físicos, e não apenas no desenho do Canvas. Caso contrário, as peças parecerão estar em uma posição, mas colidirão como se estivessem em outra.

### Etapa 4 — Definir o fluxo da partida

Menu principal

Configurar escalações

Preto: 2-1-1 · Azul: 1-2-1

Prévia e confirmação

Inicializar física e posições

Partida iniciada

O botão Nova partida poderá abrir novamente a configuração, preservando as formações escolhidas como padrão. Se quiser reiniciar imediatamente, pode manter uma opção de revanche com as mesmas escalações.

## 4. Critérios de aceite

- O jogador consegue escolher uma formação para cada time.
- As quatro formações estão disponíveis.
- A prévia corresponde à posição real das peças.
- Cada time tem exatamente cinco peças, incluindo o goleiro.
- As formações respeitam os limites do campo.
- O posicionamento é espelhado corretamente para os dois lados.
- A bola começa em uma posição válida.
- As peças continuam colidindo normalmente com a bola e entre si.
- A seleção de escalação não altera as regras de turno e vitória.
- É possível começar outra partida com a mesma formação ou escolher novas.

## 5. Ordem recomendada de desenvolvimento

| Prioridade | Tarefa                                                 |
| ---------- | ------------------------------------------------------ |
| P0         | Modelar as formações e suas coordenadas                |
| P0         | Criar o seletor e a prévia visual                      |
| P0         | Integrar as posições à criação dos corpos no Matter.js |
| P0         | Validar as duas orientações do campo                   |
| P1         | Preservar as escolhas entre partidas                   |
| P2         | Permitir personalização manual das posições            |

Minha recomendação: implemente primeiro as quatro formações fixas, sem permitir arrastar peças na tela de configuração. Isso mantém o escopo pequeno e permite validar a funcionalidade antes de investir em um editor tático.

Depois, a personalização manual pode virar uma melhoria independente, com o jogador arrastando os botões na prévia para montar a própria estratégia.
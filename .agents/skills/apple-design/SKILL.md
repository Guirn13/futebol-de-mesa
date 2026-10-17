---
name: apple-design
description: >-
  Projeta, implementa, revisa e refatora interfaces web seguindo os princípios de design da Apple
  (Human Interface Guidelines e WWDC Designing Fluid Interfaces) adaptados para a web (CSS, React,
  Pointer Events, requestAnimationFrame, Framer Motion / Motion). Use esta skill sempre que o usuário
  pedir para criar ou melhorar animações de mola (springs), gestos (drag, swipe, sheets, drawers, modais),
  transições interrompíveis, projeção de momento, superfícies translúcidas (glassmorphism/backdrop-filter),
  hierarquia tipográfica, micro-interações, acessibilidade de movimento (reduced-motion) ou estética
  e fluidez no estilo Apple/iOS/macOS.
---

# Apple Design & Fluid Interfaces (Web)

Guia prático para construir interfaces web que deixam de parecer um sistema rígido e passam a responder como uma extensão física do usuário. Baseado nas diretrizes da Apple (*Designing Fluid Interfaces*, *The Details of UI Typography*, *Materials & Depth* e *Principles of Great Design*), traduzido para tecnologias web modernas (CSS, Pointer Events, `requestAnimationFrame` e bibliotecas de física como Motion / Framer Motion).

**A regra de ouro:** uma interface parece viva quando o movimento parte do valor atual na tela, herda a velocidade do gesto do usuário, projeta o momento para frente e pode ser interrompido ou revertido a qualquer instante.

## Como aplicar esta skill

1. **Ao criar componentes e interações**: projete o movimento e o visual juntos desde o início. Prefira física de molas (*springs*) para elementos interativos, garanta feedback imediato no `pointerdown` e respeite `prefers-reduced-motion`.
2. **Ao revisar ou refatorar UI**: avalie os problemas pela ordem de impacto do "Checklist de revisão" (latência de resposta → falta de interrupção → animações lineares rígidas → hierarquia visual/materiais → tipografia e acessibilidade).
3. **Respeite a stack do projeto**: se o projeto usa CSS puro, Tailwind ou Framer Motion/Motion, aplique os princípios usando as ferramentas já presentes antes de sugerir novas dependências.
4. **Restrição com propósito**: não adicione bounce ou blur onde não há função. Fluidez vem de precisão e resposta imediata, não de excesso de efeitos.

---

## 1. Resposta imediata (Zero Latência)

No instante em que surge atraso entre o toque/clique e a resposta visual, a sensação de manipulação direta desaparece.

- **Responda no `pointerdown`, não apenas no `click`/release.** Destaque ou escale o botão no exato momento em que é pressionado.
- **Elimine atrasos artificiais no caminho de entrada.** Audite debounces desnecessários, delays de transição e bloqueios de clique.
- **Feedback contínuo durante toda a interação.** Em drags, sliders, drawers ou sheets, atualize a UI na proporção 1:1 com o ponteiro durante todo o percurso — nunca anime apenas ao soltar o gesto.

```css
/* Feedback imediato ao pressionar */
.button:active {
  transform: scale(0.97);
  transition: transform 100ms ease-out;
}
```

## 2. Manipulação direta e rastreamento 1:1

Quando o usuário arrasta um elemento, ele deve permanecer "colado" ao dedo/cursor, respeitando o deslocamento exato (*grab offset*) de onde foi segurado. Fazer o elemento pular para o centro do cursor ao iniciar o arraste quebra a ilusão física imediatamente.

- Use **Pointer Events** com `setPointerCapture` para manter o rastreamento mesmo quando o ponteiro sai dos limites do elemento.
- Mantenha um histórico curto de posição e timestamp (últimos eventos `pointermove`) para calcular a velocidade real no momento em que o usuário solta o elemento.

```ts
el.addEventListener('pointerdown', (e) => {
  el.setPointerCapture(e.pointerId);
  const grabOffset = e.clientY - el.getBoundingClientRect().top; // preserva onde o usuário segurou
  // rastrear histórico de posição + timestamp para velocidade no pointerup
});
```

## 3. Interrompibilidade (O princípio mais importante)

O pensamento e o gesto acontecem em paralelo. Toda animação deve poder ser interrompida e redirecionada no meio do caminho sem travar a entrada do usuário.

- **Nunca bloqueie input durante uma transição.** Um modal fechando que o usuário segura novamente deve voltar a seguir o dedo imediatamente, sem terminar de fechar primeiro.
- **Sempre anime a partir do valor de apresentação (atual na tela), nunca do valor lógico/alvo.** Ao interromper, leia o `transform` atual renderizado e inicie o novo movimento dali para evitar saltos visuais.
- **Evite `CSS transitions` e `@keyframes` para interações guiadas por gestos** — eles não lidam bem com reversão contínua de velocidade. Use *springs* (molas), que preservam posição e velocidade nativamente ao mudar de alvo.
- **Decomponha movimentos 2D em molas X e Y independentes**, pois velocidades nos eixos raramente são iguais.

## 4. Comportamento acima de animação: Física de Molas (Springs)

Animações com duração fixa não sabem reagir a mudanças de direção no meio do caminho; molas apenas atualizam seu alvo mantendo a continuidade física.

Pense em dois parâmetros principais da Apple (em vez de massa/rigidez/amortecimento brutos):
- **Damping ratio (Amortecimento)**: controla o *overshoot* (oscilação).
  - `1.0` = criticamente amortecido (assenta suavemente, sem quicar). **Use como padrão na maioria da UI.**
  - `~0.8` = leve elasticidade (*bounce*). **Reserve apenas para interações que carregam impulso/momento do usuário** (flick, arremesso, soltar um drawer).Um menu que apenas aparece com fade não deve quicar.
- **Response (Resposta)**: velocidade com que o valor atinge o alvo (em segundos). Menor = mais rápido (ex.: `0.3s` a `0.4s`).

| Interação | Damping | Response | Equivalente Motion (`bounce` / `duration`) |
| :--- | :--- | :--- | :--- |
| Reposicionamento / UI padrão | `1.0` | `0.4s` | `{ type: 'spring', bounce: 0, duration: 0.4 }` |
| Rotação / Transição com impulso | `0.8` | `0.4s` | `{ type: 'spring', bounce: 0.2, duration: 0.4 }` |
| Drawer / Bottom Sheet | `0.8` | `0.3s` | `{ type: 'spring', bounce: 0.2, duration: 0.3 }` |

## 5. Handoff de velocidade e Projeção de momento

### Handoff de velocidade
Quando o arraste termina, a animação deve continuar na **velocidade exata em que o dedo estava se movendo**, eliminando a costura entre o drag manual e a animação automática.
- Em APIs que pedem velocidade absoluta (como Framer Motion / Motion), passe `velocity` em `px/s`.
- Em APIs que pedem velocidade relativa, normalize pela distância restante:
  `relativeVelocity = gestureVelocity / (targetValue - currentValue)`

### Projeção de momento (Onde o gesto vai parar)
Não faça *snap* para o ponto mais próximo da posição onde o dedo soltou; projete onde o elemento pararia se deslizasse livremente e faça *snap* para o alvo mais próximo desse ponto projetado.

```ts
// Taxa de desaceleração da Apple: 0.998 (scroll normal) ou 0.99 (mais curto/rápido)
function project(initialVelocity: number, decelerationRate = 0.998): number {
  return ((initialVelocity / 1000) * decelerationRate) / (1 - decelerationRate);
}

const projectedEndpoint = currentPosition + project(releaseVelocity);
const target = nearestSnapPoint(projectedEndpoint);
// Anime com spring até `target` passando `releaseVelocity`
```

## 6. Limites elásticos (Rubber-banding) e Detalhes de Gesto

- **Rubber-banding nas bordas**: ao atingir o limite de um scroll ou sheet, aplique resistência progressiva em vez de travar seco. Parada seca parece bug/travamento; resistência elástica comunica "estou respondendo, mas o limite acabou".

```ts
function rubberband(overshoot: number, dimension: number, constant = 0.55): number {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}
```

- **Histerese de gesto**: exija um limiar mínimo (~10px) antes de assumir a direção de um arraste/swipe, mas dê feedback de toque (`pointerdown`) imediatamente. Permita cancelar um toque arrastando para fora do botão.
- **Decisão de reversão**: ao soltar um gesto (ex.: fechar sheet), use o **sinal da velocidade** (quando houver movimento claro) para decidir se confirma ou reverte, não apenas se passou de 50% da altura.

## 7. Consistência espacial e Performance de Quadros

- **Caminhos simétricos**: se um painel entra pela direita, deve sair pela direita.
- **Ancoragem à origem (`transform-origin`)**: menus, popovers e modais expansíveis devem escalar a partir do botão que os acionou, mantendo a relação espacial clara.
- **Performance no compositor**: anime exclusivamente `transform` e `opacity` via `requestAnimationFrame` ou Web Animations API / Motion. Evite animar `top`, `left`, `width` ou `height`.

## 8. Materiais, Translúcidos e Profundidade

A Apple usa materiais translúcidos (`backdrop-filter`) como camada funcional flutuante que dá contexto espacial sem roubar o foco do conteúdo.

- **Barras, sheets e toolbars translúcidas**: use `backdrop-filter: blur(20px) saturate(180%)` com fundo semitransparente para permitir que o conteúdo role por baixo.
- **Peso do material define hierarquia**: nunca empilhe duas superfícies translúcidas claras uma sobre a outra (prejudica a legibilidade). Superfícies maiores pedem blur mais forte e sombra mais difusa que pequenos controles.
- **Dimming (escurecimento) vs. Fluxo**: use *scrim* (fundo escurecido) apenas em tarefas modais que exigem foco exclusivo. Painéis secundários não-bloqueantes usam apenas translucidez e sombra.
- **Borda especular sutil**: adicione uma borda superior sutil (`1px solid rgba(255, 255, 255, 0.35)` no claro ou `rgba(255, 255, 255, 0.12)` no escuro) para simular luz batendo na borda do vidro.
- **Vibrância e contraste**: sobre fundos translúcidos, evite cinzas apagados; use tipografia com contraste mais alto e peso levemente maior.

```css
.glass-surface {
  background: rgba(255, 255, 255, 0.65);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border-top: 1px solid rgba(255, 255, 255, 0.4);
}
```

## 9. Tipografia Óptica (Tracking, Leading e Escala)

- **Tracking (`letter-spacing`) depende do tamanho**: títulos grandes exigem *tracking negativo* (`-0.02em` a `-0.03em`), pois letras grandes parecem soltas demais; textos pequenos/legendas pedem tracking neutro ou levemente positivo (`0` a `+0.01em`). Nunca aplique o mesmo `letter-spacing` para todos os tamanhos.
- **Leading (`line-height`) inversamente proporcional ao tamanho**: títulos grandes usam entrelinha justa (`1.05` a `1.15`); corpo de texto usa entrelinha confortável (`1.4` a `1.6`).
- **Hierarquia por peso + tamanho + cor**: ganhe presença usando `font-weight` e contraste em vez de apenas inflar tamanhos de fonte.
- **Unidades relativas (`rem`/`em`) e fonte do sistema**: priorize `system-ui, -apple-system, BlinkMacSystemFont` com `font-optical-sizing: auto` a menos que o projeto defina outra tipografia.

## 10. Acessibilidade, Reduced Motion e Feedback Multimodal

Reduzir movimento não é remover feedback — é substituir deslocamentos espaciais amplos por equivalentes suaves que não causem desconforto vestibular.

- **`prefers-reduced-motion: reduce`**: substitua slides, springs com bounce e paralaxe por **cross-fades rápidos de opacidade (`150ms–200ms`)**. Mantenha mudanças de cor e opacidade que comunicam estado.
- **`prefers-reduced-transparency: reduce`**: aumente a opacidade do fundo para quase sólido e remova o `backdrop-filter`.
- **Sincronia de feedback**: se houver som ou vibração (Haptics), eles devem disparar no exato frame da ação causal, apenas em momentos significativos (commit, erro, snap).

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 150ms !important;
  }
}
```

## 11. Os 8 Fundamentos de Design da Apple

Use estes princípios para embasar decisões de produto e interface:
1. **Propósito (Purpose)**: cada elemento pede tempo e atenção do usuário; remova o que não contribui para a tarefa principal.
2. **Agência (Agency)**: mantenha o usuário no controle com caminhos claros, *undo* fácil e confirmações apenas para ações realmente destrutivas.
3. **Responsabilidade (Responsibility)**: proteja privacidade e previna erros antes que aconteçam (validação inline, estados claros).
4. **Familiaridade (Familiarity)**: elementos que parecem iguais devem agir igual. Só quebre convenções se a alternativa for comprovadamente superior.
5. **Flexibilidade (Flexibility)**: adapte-se ao dispositivo (toque amplo no mobile vs. precisão de ponteiro no desktop) e à capacidade do usuário.
6. **Simplicidade (não minimalismo vazio)**: mostre o caminho comum primeiro e deixe opções avançadas a um nível de distância. Esconder tudo num menu oculto é minimalista, mas não é simples.
7. **Esmero (Craft)**: alinhamento óptico, espaçamento consistente, sombras coerentes, zero saltos de layout (*layout shift*).
8. **Encantamento (Delight)**: emerge naturalmente quando os outros sete princípios são bem executados.

---

## Referência Rápida (Cheatsheet)

| Necessidade | Técnica | Valor de Referência |
| :--- | :--- | :--- |
| Spring padrão de UI | Criticamente amortecida (sem bounce) | `damping: 1.0`, `response: 0.3s–0.4s` (`bounce: 0`) |
| Spring com impulso (flick/sheet) | Levemente sub-amortecida | `damping: ~0.8`, `response: 0.3s–0.4s` (`bounce: 0.2`) |
| Ponto final de um flick | Projeção de momento | `pos + (v/1000) * d / (1 - d)`, `d = 0.998` |
| Interrupção limpa | Partir do valor vivo na tela | Ler transform atual / usar biblioteca de spring |
| Arraste 1:1 | Pointer Events + `setPointerCapture` | Preservar `grabOffset` inicial |
| Feedback de clique/toque | No `pointerdown` / `:active` | `scale(0.97)` em `~100ms`, contínuo |
| Limite de scroll/arraste | Rubber-banding progressivo | `constant = 0.55` |
| Superfície translúcida | `backdrop-filter` + borda de luz | `blur(20px) saturate(180%)` |
| Tipografia Display (títulos) | Tracking negativo + leading curto | `letter-spacing: -0.02em`, `line-height: 1.08` |
| Acessibilidade de movimento | Trocar slide/bounce por cross-fade | `@media (prefers-reduced-motion: reduce)` |

---

## Checklist de revisão

Ao revisar ou refatorar uma interface, percorra nesta ordem (do maior para o menor impacto):

1. [ ] **Latência de resposta**: botões e elementos interativos respondem imediatamente no `:active` / `pointerdown`?
2. [ ] **Interrompibilidade**: animações e transições podem ser interrompidas ou revertidas no meio sem travar ou pular?
3. [ ] **Física adequada**: animações interativas usam *springs* em vez de curvas lineares rígidas? O *bounce* está restrito apenas a gestos com impulso?
4. [ ] **Rastreamento e Momento**: elementos arrastáveis seguem o ponteiro 1:1 (sem pular no grab) e projetam a velocidade ao soltar?
5. [ ] **Consistência espacial**: modais, menus e painéis entram e saem pelo mesmo caminho e escalam da origem correta (`transform-origin`)?
6. [ ] **Hierarquia e Materiais**: superfícies translúcidas têm contraste legível, sem empilhar vidro claro sobre vidro claro?
7. [ ] **Tipografia óptica**: títulos grandes têm `letter-spacing` levemente negativo e `line-height` ajustado?
8. [ ] **Performance**: apenas `transform` e `opacity` estão sendo animados?
9. [ ] **Acessibilidade**: `prefers-reduced-motion` e `prefers-reduced-transparency` são respeitados?

## Formato da resposta ao revisar ou implementar

1. Entregue o código completo e funcional (componentes, estilos ou hooks de animação).
2. Liste de forma enxuta **o que foi aplicado/alterado e por quê**, citando o princípio correspondente (ex.: *Resposta imediata*, *Spring criticamente amortecida*, *Tipografia óptica*).
3. Destaque eventuais decisões de trade-off (ex.: manter CSS puro para transições simples vs. usar biblioteca de spring para gestos complexos).


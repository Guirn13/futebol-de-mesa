---
name: react-clean-code
description: Escreve, revisa e refatora código React (componentes, hooks, páginas, formulários, contextos) seguindo princípios de clean code - componentes pequenos e coesos, nomes expressivos, separação entre UI e lógica, hooks customizados, composição em vez de herança e props enxutas. Use esta skill sempre que o usuário pedir para criar, revisar, melhorar, simplificar ou refatorar qualquer código React/JSX/TSX, mesmo que não mencione "clean code" explicitamente - por exemplo "organiza esse componente", "esse arquivo está grande demais", "como estruturar essa tela", "tem useEffect demais aqui" ou "melhora esse código React".
---

# React Clean Code

Guia para produzir código React legível, previsível e fácil de mudar. O objetivo não é seguir regras por seguir, e sim reduzir o esforço de quem vai ler e alterar o código depois (inclusive o próprio autor daqui a três meses). Quando uma regra abaixo entrar em conflito com a clareza num caso concreto, priorize a clareza e explique a escolha.

## Como aplicar esta skill

1. **Ao criar código**: já nasça com a estrutura correta (componente de apresentação + hook de lógica + utilitários puros), sem esperar uma refatoração futura.
2. **Ao revisar/refatorar**: identifique os problemas por ordem de impacto (ver "Checklist de revisão"), faça mudanças que preservem o comportamento e explique brevemente o motivo de cada uma.
3. **Não exagere**: um componente de 25 linhas e legível não precisa ser dividido. Abstrações prematuras também são código sujo.
4. Respeite as convenções que já existem no projeto (TypeScript vs JS, estilização, estrutura de pastas, biblioteca de dados). Só proponha mudar isso se o usuário pedir.

## 1. Componentes

**Uma responsabilidade por componente.** Se descrever o componente exige a palavra "e" ("busca os dados *e* renderiza a tabela *e* controla o modal"), ele provavelmente deve ser dividido.

- Prefira componentes funcionais. Mantenha cada um abaixo de ~80-100 linhas; acima disso, procure extrair partes.
- Um componente por arquivo, com o nome do arquivo igual ao do componente (`UserCard.tsx` exporta `UserCard`).
- Separe **componentes de apresentação** (recebem props, retornam JSX) de **lógica** (estado, efeitos, chamadas de API), que vai para hooks.
- Evite aninhar componentes dentro de outros componentes: eles são recriados a cada render e perdem estado.
- Evite JSX com mais de 2 níveis de ternário ou condições complexas inline; extraia para variáveis nomeadas ou subcomponentes.

```tsx
// Ruim: busca, regra de negócio e UI misturadas
function UserList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch('/api/users').then(r => r.json()).then(d => { setUsers(d); setLoading(false); });
  }, []);
  return loading ? <p>Carregando...</p> : (
    <ul>{users.filter(u => u.active).map(u => <li key={u.id}>{u.name}</li>)}</ul>
  );
}

// Bom: cada peça com um papel claro
function UserList() {
  const { activeUsers, isLoading } = useActiveUsers();

  if (isLoading) return <Spinner />;
  return (
    <ul>
      {activeUsers.map(user => (
        <UserListItem key={user.id} user={user} />
      ))}
    </ul>
  );
}
```

## 2. Nomes

Nomes são a principal documentação. Gaste tempo neles.

- **Componentes**: `PascalCase`, substantivos que dizem o que é (`InvoiceTable`, `LoginForm`), não genéricos (`Container`, `Wrapper`, `Thing`, `Data`).
- **Hooks**: sempre `useAlgo`, descrevendo o que entregam (`useDebouncedValue`, `useCart`).
- **Handlers**: `handleX` dentro do componente que define (`handleSubmit`); props de callback usam `onX` (`onSubmit`, `onSelectUser`). Isso deixa claro quem dispara e quem trata.
- **Booleanos**: prefixo `is`, `has`, `can`, `should` (`isLoading`, `hasError`, `canEdit`).
- **Constantes**: `UPPER_SNAKE_CASE` para valores fixos de módulo (`MAX_RETRIES`); nunca deixe números ou strings mágicas soltas no JSX.
- Evite abreviações obscuras (`usr`, `btnCfg`, `tmp`, `data2`). Nomes longos e claros vencem nomes curtos e enigmáticos.
- Use um idioma só no código (identificadores). Texto exibido ao usuário pode estar em português; os nomes de variáveis, funções e componentes seguem o padrão do projeto (normalmente inglês).

## 3. Props

Props são a API pública do componente: mantenha-a pequena e honesta.

- Idealmente até ~5 props. Muitas props sinalizam que o componente faz demais ou que faltou composição.
- Tipar sempre (TypeScript ou PropTypes se o projeto for JS puro). Use `interface`/`type` nomeado, não objetos inline gigantes.
- Faça desestruturação na assinatura e defina defaults ali.
- Evite repassar dezenas de props por vários níveis (*prop drilling*). Resolva com composição (`children`), Context para dados realmente globais da subárvore, ou uma biblioteca de estado se já houver no projeto.
- Não passe o objeto inteiro se o componente só usa dois campos; ou, ao contrário, passe o objeto de domínio quando forem muitos campos relacionados, em vez de 8 props soltas.
- Evite props booleanas que se combinam de forma confusa (`primary`, `secondary`, `danger` ao mesmo tempo). Prefira uma prop de variante: `variant="primary" | "secondary" | "danger"`.

```tsx
interface ButtonProps {
  label: string;
  variant?: 'primary' | 'secondary' | 'danger';
  isDisabled?: boolean;
  onClick: () => void;
}

function Button({ label, variant = 'primary', isDisabled = false, onClick }: ButtonProps) {
  return (
    <button className={`btn btn-${variant}`} disabled={isDisabled} onClick={onClick}>
      {label}
    </button>
  );
}
```

## 4. Composição em vez de configuração

Em vez de um componente com dezenas de props de customização, exponha "encaixes" via `children` ou subcomponentes. O resultado é mais flexível e mais legível no ponto de uso.

```tsx
// Em vez de <Card title="..." footerText="..." showIcon icon="..." />
<Card>
  <Card.Header>Pedido #123</Card.Header>
  <Card.Body>...</Card.Body>
  <Card.Footer>...</Card.Footer>
</Card>
```

Nunca use herança entre componentes. Reuse comportamento com hooks e composição.

## 5. Hooks e efeitos

**Extraia lógica para hooks customizados** quando houver estado + efeito + handlers que formam uma unidade de comportamento, ou quando a mesma lógica aparece em dois lugares.

- Um hook, uma responsabilidade. Retorne o mínimo necessário e com nomes claros (objeto para 3+ valores, tupla para 2).
- **`useEffect` é para sincronizar com sistemas externos** (API, DOM, timers, subscriptions), não para derivar dados. Antes de escrever um efeito, pergunte-se:
  - É um valor derivável de props/estado? Calcule durante o render (ou `useMemo` se for caro de verdade).
  - É resposta a um evento do usuário? Coloque no handler, não num efeito.
  - É busca de dados? Prefira a biblioteca de dados do projeto (React Query, SWR, loaders do router) a `fetch` manual em efeito.
- Sempre declare dependências corretas e respeite o `exhaustive-deps`. Silenciar o lint quase sempre esconde um bug.
- Sempre limpe efeitos que criam subscriptions, timers ou listeners (função de cleanup).
- Não use `useMemo`/`useCallback` por padrão. Use quando houver motivo medido (custo real, ou identidade estável exigida por `memo`/dependências). Memoização desnecessária só adiciona ruído.

```tsx
// Ruim: estado derivado + efeito
const [fullName, setFullName] = useState('');
useEffect(() => setFullName(`${first} ${last}`), [first, last]);

// Bom: calcula no render
const fullName = `${first} ${last}`;
```

## 6. Estado

- Mantenha o estado **o mais local possível**; só suba (*lift state up*) quando dois irmãos realmente precisam compartilhá-lo.
- Não duplique estado. Guarde a fonte da verdade e derive o resto (ex.: guarde `selectedId`, não o objeto selecionado inteiro).
- Estados relacionados que mudam juntos (`status`, `data`, `error`) podem virar um `useReducer` ou um único objeto/union type (`'idle' | 'loading' | 'success' | 'error'`), evitando combinações impossíveis como `isLoading && hasError`.
- Nunca mute estado diretamente; sempre crie novos objetos/arrays.
- Use Context para dados estáveis e amplamente usados (tema, usuário logado, i18n). Não o use como substituto de gerenciamento de estado de alta frequência.

## 7. Lógica fora da UI

Funções puras (formatação, validação, cálculos, mapeamentos) não precisam ser componentes nem hooks. Coloque em arquivos utilitários simples e testáveis.

```ts
// utils/formatCurrency.ts
export function formatCurrency(value: number, locale = 'pt-BR', currency = 'BRL') {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(value);
}
```

Isso deixa o componente declarativo (descreve *o que* mostrar) e a lógica fácil de testar sem renderizar nada.

## 8. Renderização condicional e listas

- Use *early return* para casos de exceção (loading, erro, vazio) e deixe o caminho feliz no final, sem aninhamento.
- Cuidado com `&&` e valores numéricos: `{count && <X />}` renderiza `0`. Use `{count > 0 && <X />}`.
- `key` estável e única vinda dos dados (id). Nunca use o índice do array se a lista pode ser reordenada, filtrada ou editada.
- Lógica de transformação de listas (`filter`/`map`/`sort`) longa não deve ficar inline no JSX; extraia para uma variável nomeada ou hook.

```tsx
function OrderList({ orders, isLoading, error }: OrderListProps) {
  if (isLoading) return <Spinner />;
  if (error) return <ErrorMessage error={error} />;
  if (orders.length === 0) return <EmptyState message="Nenhum pedido encontrado" />;

  return (
    <ul>
      {orders.map(order => (
        <OrderListItem key={order.id} order={order} />
      ))}
    </ul>
  );
}
```

## 9. Tratamento de erros

- Trate estados de loading, erro e vazio explicitamente; não deixe a UI quebrar silenciosamente.
- Use *Error Boundaries* em pontos estratégicos da árvore para erros de renderização.
- Nunca engula erros com `catch {}` vazio. Registre, exiba ou propague.
- Mensagens para o usuário devem ser compreensíveis; detalhes técnicos vão para logs.

## 10. Estrutura de pastas

Prefira organizar **por feature/domínio**, com tudo que muda junto morando junto, em vez de grandes pastas globais por tipo de arquivo.

```
src/
├── features/
│   └── orders/
│       ├── components/
│       │   ├── OrderList.tsx
│       │   └── OrderListItem.tsx
│       ├── hooks/
│       │   └── useOrders.ts
│       ├── services/
│       │   └── ordersApi.ts
│       ├── utils/
│       │   └── calculateOrderTotal.ts
│       ├── types.ts
│       └── index.ts          // API pública da feature
├── shared/
│   ├── components/           // Button, Modal, Spinner...
│   ├── hooks/
│   └── utils/
└── app/                      // rotas, providers, setup
```

Use `index.ts` para expor só o que outras features podem consumir, mantendo o resto privado.

## 11. Estilo e consistência

- Um formatador (Prettier) e um linter (ESLint com `react-hooks` e regras de acessibilidade `jsx-a11y`) fazem parte do clean code: o estilo deixa de ser debate.
- Imports organizados: libs externas, depois módulos internos, depois relativos.
- Sem código morto, `console.log` esquecido ou blocos comentados. Git guarda o histórico.
- Comentários explicam o **porquê** (decisão, workaround, regra de negócio não óbvia), nunca o **o quê** que o código já diz.
- Evite números e strings mágicas: dê nome a elas.

## 12. Acessibilidade e semântica

Código limpo inclui HTML correto: `button` para ações, `a` para navegação, `label` associado a inputs, `alt` em imagens, hierarquia de headings coerente. Evite `div` com `onClick` no lugar de elementos interativos nativos.

## 13. Testabilidade

Um bom sinal de código limpo é ser fácil de testar. Componentes de apresentação puros e hooks pequenos são testáveis com React Testing Library testando **comportamento** (o que o usuário vê e faz), não detalhes de implementação (nomes de estados internos, número de renders).

## Checklist de revisão

Ao revisar ou refatorar, percorra nesta ordem (do maior para o menor impacto):

1. [ ] Algum componente faz mais de uma coisa ou passa de ~100 linhas?
2. [ ] Lógica de negócio/dados misturada ao JSX que poderia ir para um hook ou util?
3. [ ] `useEffect` usado para algo que seria derivável ou deveria estar num handler?
4. [ ] Estado duplicado, estado derivado guardado, ou estado alto demais na árvore?
5. [ ] Dependências de hooks incorretas ou lint de hooks silenciado?
6. [ ] Props demais, prop drilling, booleanos conflitantes?
7. [ ] Nomes vagos, abreviados ou inconsistentes?
8. [ ] Loading, erro e vazio tratados?
9. [ ] `key` ruim em listas, ternários aninhados, `&&` com número?
10. [ ] Strings/números mágicos, código morto, comentários que explicam o óbvio?
11. [ ] Semântica e acessibilidade básicas?

## Formato da resposta ao refatorar

1. Mostre o código refatorado completo e funcional (separado por arquivo quando houver mais de um).
2. Liste em poucas linhas **o que mudou e por quê**, citando o princípio aplicado.
3. Se algo foi deixado como está de propósito (por ser simples o suficiente), diga isso.
4. Aponte melhorias opcionais que exigiriam decisão do usuário (ex.: adotar React Query, trocar Context por store) sem aplicá-las por conta própria.

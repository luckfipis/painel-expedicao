# Painel de expedição

Mostra, antes da saída, **quais pedidos vão perder o caminhão**.

[Abrir o painel](https://luckfipis.github.io/painel-expedicao/)

![Tela do painel com seis docas. As caixas dentro do caminhão estão carregadas e as do chão ainda faltam.](docs/tela.png)

## O problema

Num centro de distribuição, cada caminhão sai em um horário fixo. Uma lista de pedidos mostra em que etapa cada um está, mas não responde o que importa: dá tempo?

O painel soma o tempo das etapas que faltam, compara com a saída do caminhão e coloca o mais urgente em cima.

| Situação | Regra |
|---|---|
| Perdeu o caminhão | O caminhão saiu e o pedido ficou |
| Em risco | As etapas que faltam levam mais tempo do que resta |
| No prazo | Ainda dá tempo |
| Carregado | Já está no caminhão |

Tempos usados: separação 25 min, conferência 10 min e embalagem 15 min.

## O que dá para fazer

- Passar o relógio de 15 em 15 minutos e ver os pedidos entrarem em risco.
- Concluir etapas, carregar pedidos e desfazer a última ação.
- Mandar um pedido atrasado para o próximo caminhão da mesma transportadora.
- Filtrar por doca, situação, transportadora, número ou cidade.

## Escolhas

- **As regras ficam separadas da tela.** `src/dominio` tem só funções puras, que recebem a hora como parâmetro. Assim dá para testar qualquer horário sem mexer no relógio do computador.
- **A situação é calculada, não guardada.** Ela depende da hora. Se ficasse salva, poderia ficar desatualizada.
- **`useReducer` em vez de biblioteca de estado.** Todas as mudanças passam por um lugar só, o que deixou o desfazer simples. Para uma tela, outra dependência não se pagava.
- **Filtros no endereço.** Dá para mandar o link de uma doca para outra pessoa.
- **A cor nunca está sozinha.** Cada situação tem marca e nome, e as docas têm descrição para leitor de tela.

## Limites

Os dados são fictícios e ficam no navegador. Os tempos das etapas são fixos; em uma operação real, viriam do histórico. Não há servidor nem uso por várias pessoas ao mesmo tempo.

## Como rodar

```bash
npm install
npm run dev
npm test
```

Feito com React, TypeScript, Vite, Vitest e Testing Library. Desenvolvido com ajuda de IA (Claude Code).

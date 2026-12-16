# Santuário da Fé — Referência Interna do Design System (Apple Design)

> Arquivo interno de consulta técnica e visual (baseado na skill `apple-design` de Emil Kowalski e WWDC *Designing Fluid Interfaces*). Não é exibido na interface pública.

## Essência da Igreja
- **Comunidade como família**: não apenas um culto, mas uma família com quem você pode contar.
- **Acolhimento sem julgamento**: estamos para acrescentar e nunca julgar.
- **Adoração vivida na prática**: tudo adorando ao nosso Senhor — não somente passando a Palavra, mas seguindo os caminhos dEle.

## Paleta Semântica (60–30–10)
- **60% Areia**: `#F8F5EE` (canvas aberto dominante), Marfim `#FFFDF9` (superfícies suaves), Areia Suave `#EFECE4` (apoio sutil).
- **30% Azul Profundo**: `#132E47` (tipografia, estrutura, foco), Ardósia Serena `#465E75` (texto secundário AA), divisores `rgba(19, 46, 71, 0.08)`.
- **10% Azul Santuário**: `#3B86B8` (CTAs primários, acento ativo), hover `#2E709C`.

## Princípios Apple Design Aplicados
1. **Resposta imediata (§1)**: feedback no `pointer-down` (`scale(0.97)`, `100ms ease-out`), sem atrasos artificiais.
2. **Molas criticamente amortecidas (§4)**: `type: 'spring', bounce: 0, duration: 0.38` como padrão interruptível em expansões, abas e trocas; leve bounce (`0.15`) apenas após gestos com momento (swipe no banner).
3. **Projeção de momento (§6)**: `project(v) = (v / 1000) * d / (1 - d)` (`d = 0.992–0.998`) para decidir o próximo slide no banner pelo destino projetado.
4. **Materiais translúcidos (§12)**: topo ultrafino fixo de `44px` com `backdrop-filter: blur(20px) saturate(180%)` e adaptação suave entre vidro escuro (sobre o hero) e vidro Areia (sobre o conteúdo).
5. **Tipografia óptica (§15)**: `font-optical-sizing: auto`; tracking `-0.025em` em display grande, `-0.015em` em títulos de seção, `0` no corpo (`16px/1.65`, `max-w-[58ch]`), `+0.01em` em metadados tabulares.
6. **Minimalismo aberto**: fotos isoladas sem bordas pesadas dialogando com textos abertos diretamente sobre o fundo Areia, reservando cards limpos apenas para interações táteis (FAQ, Agenda, Palavra do Dia).
7. **Acessibilidade (§14)**: suporte completo a `prefers-reduced-motion`, `prefers-reduced-transparency` e `prefers-contrast: more`.

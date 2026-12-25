# Plano

- `domain/scoring/score-band.ts`: faixas por desvio-padrão, a partir do QI exibido.
- `application/get-result.ts`: valida a sessão concluída, corrige e junta os avisos. O resultado não é salvo: é recalculado a partir das respostas.
- Componentes: `NormalCurve` (SVG calculado pela densidade normal) e `ScoreSummary`.
- Rota `/result/`, que também mostra o estado de cálculo.

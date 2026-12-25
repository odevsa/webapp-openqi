# Plano

- `src/lib/infrastructure/preferences/boot-script.ts`: script embutido, única implementação da regra ([ADR 0009](../../docs/adr/0009-idioma-e-tema-automaticos.md)).
- `src/lib/infrastructure/preferences/preferences.ts`: lê, valida e guarda as escolhas e avisa o script.
- Átomos: `Icon` (novo), `Button` (estendido com variante `ghost` e formato de ícone), `Select` (refeito como combobox com lista própria).
- Moléculas: `Dialog` (novo, sobre `<dialog>` nativo) e `SettingsDialog`, que o compõe com os dois Selects.
- Apagar os dados: `SettingsDialog` avisa o layout, que confirma com `ConfirmDialog`, apaga pela porta `SessionStore.eraseAll` e abre o Início. O Início relê o que está salvo a cada navegação.
- `LanguageLinks` é removido: não tem mais uso.
- O Select é próprio, sem biblioteca: há um só padrão a cobrir, e o `<select>` nativo não permite desenhar a lista em todos os navegadores.
- Testes: componentes no navegador; regras do script e fluxos de ponta a ponta.

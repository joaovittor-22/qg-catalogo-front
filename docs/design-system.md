# Design System

A direção deriva do mock: verde profundo, superfícies claras, títulos editoriais e ergonomia mobile. Os tokens semânticos ficam em `app/assets/css/tokens.css`; componentes não devem espalhar cores, sombras, raios ou z-index arbitrários.

Alvos interativos têm no mínimo 44px, foco visível e contraste AA. Dialog, sheet, select, tooltip, tabs, checkbox e switch usam Reka UI para teclado e gerenciamento de foco. Animações respeitam preferência por movimento reduzido. Novos componentes devem cobrir estados disabled, loading, erro e vazio quando aplicável.

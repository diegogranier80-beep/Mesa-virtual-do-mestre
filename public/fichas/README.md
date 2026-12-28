# Módulo de fichas

Esta pasta contém a ficha independente da Mesa Virtual do Mestre.

## Separação e conexão

- `public/fichas/index.html`: interface e dados próprios das fichas.
- `src/integrations/ficha-bridge.js`: ponte segura de mensagens entre a ficha e a Mesa.
- `src/main.js`: incorpora a ficha em um iframe e oferece a importação do personagem como Token.

A separação é intencional: a ficha pode evoluir sem misturar sua interface ao código do mapa, dos Tokens e das campanhas. A ponte é o caminho controlado entre os dois módulos.

## Dados e compatibilidade

A ficha mantém o formato de armazenamento `ficha-dnd-idx` e `ficha-dnd-<id>`, que a Mesa já consulta para listar e importar personagens. A importação cria uma cópia como Token; não apaga nem altera a ficha guardada na área de fichas.

## Estado da reconstrução

Esta é uma primeira reconstrução funcional, não uma cópia completa do HTML antigo. Já inclui criação e seleção de personagens, atributos, combate, perícias, inventário, magias, notas, rolagens, salvaguardas da morte e importação/exportação JSON.

Ainda faltam ser reconstruídos e conferidos: editor visual original e escala responsiva detalhada, pastas e organização avançada de notas, quadro de notas, biblioteca de regras e janelas de classes, importação/exportação compactada antiga, moedas detalhadas, recursos específicos de classe e todos os comportamentos finos da ficha anterior.

# Módulo de fichas — ficha original

A ficha D&D original deve permanecer independente do código da Mesa, mas dentro do mesmo aplicativo.

## Estrutura

- `public/fichas/FichaD&D.html`: arquivo original, preservado sem reconstrução ou redesenho.
- `public/fichas/index.html`: entrada curta que encaminha para o arquivo original.
- `src/main.js`: abre o HTML original dentro da Mesa usando um iframe.
- `src/integrations/ficha-bridge.js`: ponte opcional para futuras mensagens entre módulos.

## Conexão

A ficha e a Mesa são servidas pela mesma origem. Por isso, a Mesa consegue ler as chaves originais `ficha-dnd-idx` e `ficha-dnd-<id>` e importar uma cópia do personagem como Token. A importação não modifica nem exclui a ficha original.

## Arquivo original pendente de publicação

O HTML original tem 295.487 bytes e foi conferido pelo SHA-256 `c824253d6336034d4d8df68b341700aa8de86b575b3f1a234a76bb23602af8ef`. Ele precisa estar neste repositório exatamente no caminho `public/fichas/FichaD&D.html`. O arquivo ainda não foi enviado ao GitHub nesta atualização; até que isso aconteça, o iframe mostrará erro 404. O pacote de integração acompanha o HTML original para colocá-lo nesse caminho sem alterar seu conteúdo.

Não use uma ficha reconstruída no lugar do arquivo original.

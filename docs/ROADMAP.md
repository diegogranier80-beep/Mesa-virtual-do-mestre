# Roadmap — Mesa Virtual do Mestre

O escopo completo e as regras consolidadas estão em [REQUIREMENTS.md](./REQUIREMENTS.md). Este roadmap separa entregas reais de funcionalidades ainda planejadas.

## Fase 0 — auditoria e correções do protótipo
- [x] Preservar o HTML original da ficha.
- [x] Consolidar pedidos, correções, exclusões e pendências em REQUIREMENTS.md.
- [ ] Remover texturas ilustrativas de categorias que devem começar vazias; manter apenas texturas de chão.
- [ ] Mover importação de texturas para o Criador de Objetos, durante a criação do item.
- [ ] Remover o cadastro independente de Tokens; substituir por personagem/ficha com Token vinculado.
- [ ] Todo Token novo deve iniciar furtivo.
- [ ] Colocar gerenciamento de Tokens no espaço do Mestre, não condicionado à prévia do jogador.
- [ ] Corrigir e testar a régua em PC e celular.
- [ ] Corrigir a criação/configuração de hitboxes no Criador de Objetos.
- [ ] Testes visuais e funcionais do protótipo em navegadores desktop e móveis.

## Fase 1 — estrutura de criação e mapa
- [ ] Criador de Objetos separado do Editor de Mapas.
- [ ] Categorias de objetos; somente chãos com texturas iniciais, demais categorias vazias.
- [ ] Criar paredes como objetos finos/alongados e configurar hitbox no criador.
- [ ] Arrastar chãos e objetos para o mapa; inserir com 1 quadrado e permitir esticar/redimensionar.
- [ ] Modos Travado e Livre para objetos/chãos.
- [ ] Camadas, bloqueio, rotação, duplicação, exclusão e desfazer/refazer.
- [ ] Salvar/reabrir projetos editáveis, importar/exportar projetos e imagens-base.
- [ ] Histórico de exatamente 3 versões por mapa.

## Fase 2 — personagens, fichas e Tokens
- [ ] Integrar a ficha original preservando integralmente seu layout e funcionamento.
- [ ] Criar personagens e associar ficha; gerar/configurar Token vinculado.
- [ ] Criaturas/NPCs com ficha própria.
- [ ] Formatos circular, quadrado e hexagonal.
- [ ] Imagens e opções de personalização; adicionar bordas somente após o usuário enviar imagens.
- [ ] Tokens novos furtivos; mestre revela e controla visibilidade.
- [ ] Arrastar Tokens da lista para o mapa.
- [ ] Movimento próprio de Tokens, trajetória/medição e permissões.

## Fase 3 — visão e iluminação
- [ ] Hitboxes configuradas nos objetos no Criador de Objetos.
- [ ] Bloqueio de visão e luz por paredes.
- [ ] Escuridão simples baseada em grade, mapa ainda reconhecível.
- [ ] Visão individual autorizada no servidor.

## Fase 4 — mesa online
- [ ] Autenticação Google e e-mail/senha.
- [ ] Campanhas, salas e convites por código.
- [ ] Papéis Mestre/Jogador e políticas de acesso no servidor.
- [ ] Sincronização em tempo real de mapa, Tokens, dados, combate e notas.
- [ ] Armazenamento local/nuvem e sincronização de fichas entre dispositivos.

## Fase 5 — áudio e transmissão
- [ ] Persistência de áudio próprio/licenciado.
- [ ] Reprodução sincronizada por sala e controles individuais.
- [ ] Compartilhamento de tela, câmera, microfone e áudio do sistema.
- [ ] Avaliar integração com OBS e infraestrutura WebRTC/SFU.

## Fase 6 — aplicativo Android
- [ ] Empacotar com Capacitor após estabilizar a versão web.
- [ ] Testar permissões, desempenho, reconexão e preservação dos dados.

## Estado técnico atual
A aplicação ainda é um protótipo local Vite. Não existem contas, salas online, sincronização real, permissões seguras, transmissão WebRTC ou APK. Consulte REQUIREMENTS.md para a lista detalhada de requisitos, divergências e decisões pendentes.

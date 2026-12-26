# Roadmap — Mesa Virtual do Mestre

## Fase 1 — base local
- [x] Preservar o HTML original da ficha.
- [x] Painel local com dados, iniciativa, encontros, notas e mapa.
- [ ] Integrar o painel diretamente aos dados da ficha original.
- [ ] Testes em navegadores móveis e desktop.

## Fase 2 — mesa online
- [ ] Supabase Auth: contas e entrada por convite/código de sala.
- [ ] Modelo de dados para campanhas, participantes, personagens, fichas, notas e permissões.
- [ ] Regras de acesso: Mestre administra a campanha; jogador altera somente a própria ficha e conteúdos permitidos.
- [ ] Supabase Realtime para iniciativa, rolagens, tokens e estado da sessão.
- [ ] Persistência de mapas e imagens em Storage.
- [ ] Testes de segurança das políticas RLS.

## Fase 3 — mapa e ferramentas de mesa
- [ ] Mapa com grade, zoom, pan, camadas e tokens arrastáveis.
- [ ] Visibilidade de tokens e fichas de monstros controlada pelo Mestre.
- [ ] Rolagens compartilhadas e rolagens secretas do Mestre.
- [ ] Histórico sincronizado e mesas individuais dos participantes.
- [ ] Calculadora acessível em todas as telas.

## Fase 4 — transmissão e aplicativo
- [ ] Transmissão de tela/câmera/microfone com WebRTC e servidor SFU.
- [ ] Avaliar áudio do sistema por plataforma e navegador.
- [ ] Empacotar com Capacitor para Android.
- [ ] Testes de permissões, reconexão, desempenho e dispositivos reais.

## Arquitetura sugerida
- Frontend: HTML/CSS/JavaScript (Vite), preservando o legado.
- Backend: Supabase (Auth, Postgres, Realtime, Storage).
- Mídia em tempo real: WebRTC com SFU.
- Android: Capacitor.

Não colocar chaves privilegiadas do Supabase no frontend. As permissões devem ser aplicadas no banco por RLS, não apenas escondendo botões na interface.

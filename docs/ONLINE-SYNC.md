# Ficha online/offline — arquitetura de sincronização

## Objetivo
A ficha original continua sendo a interface de personagem. A mesa online passa a ser a fonte compartilhada dos dados da campanha, sem exigir que o jogador esteja conectado no momento em que o Mestre faz uma alteração.

## Comportamento esperado
1. Cada ficha tem um identificador estável, campanha, proprietário e número de revisão.
2. A ficha guarda uma cópia local no dispositivo (IndexedDB), para abrir mesmo sem internet.
3. Toda edição local entra numa fila de operações pendentes (outbox), com ID único, ficha, revisão-base, data e campos alterados.
4. Ao recuperar conexão, o cliente autentica, baixa a revisão remota mais recente e envia as operações locais permitidas.
5. Se o Mestre editar a ficha enquanto o jogador estiver offline, a revisão remota mais nova é baixada ao abrir/reconectar. A interface original recebe o JSON atualizado e redesenha os campos.
6. Alterações do Mestre têm prioridade sobre alterações concorrentes do jogador nos mesmos campos, mas alterações em campos diferentes podem ser mescladas. O sistema deve mostrar conflito em vez de apagar silenciosamente dados.
7. A sincronização usa confirmação do servidor; nunca mostrar “sincronizado” antes de receber sucesso.

## Modelo de dados proposto (Supabase)
- campaigns: id, name, owner_id, invite_code, created_at
- campaign_members: campaign_id, user_id, role, joined_at
- characters: id, campaign_id, owner_id, name, portrait_url, sheet_json, revision, updated_by, updated_at
- character_change_log: id, character_id, revision, actor_id, patch_json, created_at
- notes: id, campaign_id, owner_id, visibility, content, updated_at
- roll_events: id, campaign_id, actor_id, character_id, formula, breakdown_json, total, visibility, created_at
- audio_assets: id, campaign_id, owner_id, title, category, storage_path, license_note, created_at

## Segurança
- Mestre (owner da campanha): pode ler e alterar qualquer ficha da campanha.
- Jogador: pode ler dados públicos da campanha e alterar apenas a ficha que possui; campos como PV atuais podem ter política específica definida pelo Mestre.
- Notas secretas e rolagens ocultas não são entregues ao cliente do jogador.
- Aplicar permissões no Postgres com RLS; esconder controles na interface não é segurança.
- Código de convite deve ser aleatório, expirável e resgatado por função segura; não usar apenas um código previsível como autorização.

## Integração da ficha legada
O arquivo `legacy/Ficha-DnD-original.html` permanece preservado. A integração deve ser feita por um adaptador:
- exportar estado da ficha para JSON normalizado;
- importar JSON remoto sem recriar a ficha do zero;
- mapear os campos legados para IDs estáveis;
- manter compatibilidade com o salvamento local antigo durante migração;
- testar importação/exportação com cópias antes de alterar o arquivo original.

## Limites desta entrega
Este documento define o comportamento e o modelo; ainda não configura um projeto Supabase, autenticação, RLS ou sincronização real. A biblioteca de áudio atual reproduz arquivos importados no dispositivo do Mestre, mas ainda não transmite esses sons aos jogadores.

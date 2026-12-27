# Ficha e campanhas online — arquitetura de sincronização

## Decisão de armazenamento
A arquitetura será **offline-first**. O Mestre mantém o armazenamento principal local no PC; jogadores podem editar a própria ficha offline. Quando houver conexão, as alterações serão sincronizadas com o serviço online e distribuídas aos participantes autorizados. Cada campanha possui um identificador estável e um conjunto de dados independente.

A aplicação atual ainda é um protótipo Vite que usa `localStorage`; não existe sincronização real. A futura migração deverá manter cópias locais, registrar revisões/eventos pendentes e confirmar cada sincronização antes de marcar os dados como compartilhados. Nunca apagar uma versão local só porque uma operação de rede foi iniciada.

## Comportamento esperado
1. Mestre cria uma campanha/sala; ela recebe um identificador e convite/código de acesso.
2. A campanha tem um espaço online independente com mapas/projetos, fichas de jogadores, fichas de NPCs, Tokens, configurações, notas e demais dados pertencentes àquela campanha.
3. Jogadores entram na campanha e acessam apenas os dados autorizados. A ficha do jogador fica vinculada à campanha.
4. Jogador pode editar a própria ficha quando conectado. Mestre pode consultar e editar qualquer ficha da própria campanha mesmo quando o jogador estiver offline.
5. Alterações confirmadas pelo servidor são transmitidas aos clientes autorizados em tempo real. A interface nunca deve indicar sucesso/sincronização antes da confirmação.
6. Se houver desconexão, permitir salvar localmente e manter a alteração em uma fila persistente de sincronização. A interface deve distinguir `Salvo neste dispositivo` de `Sincronizado`. Nunca indicar sincronização antes da confirmação do servidor.
7. Preferência de compartilhamento do jogador: todas as campanhas, campanha específica, campanhas selecionadas ou nenhuma campanha. 'Nenhuma' significa manter a ficha como save privado na nuvem, sem compartilhamento com salas; não significa salvar localmente.
8. O payload da ficha é normalizado em JSON e comprimido para transferência pela Web. O payload contém dados, não credenciais, identidade ou autorização. O envio normal é automático; copiar/colar pacote é mecanismo de exportação/importação, não login.
9. O Mestre pode associar a ficha/registro do personagem ao Token. Nome, CA e PV do Token devem vir da ficha; alterações em uma ponta atualizam a outra conforme permissões e regras de conflito.

## Versionamento temporário de 24 horas
- Cada salvamento confirmado grava a nova versão atual e preserva a versão que acabou de ser substituída como snapshot temporário.
- O snapshot anterior expira 24 horas depois da substituição.
- Uma rotina agendada no servidor apaga snapshots expirados, sem depender de alguém abrir o aplicativo.
- Se o salvamento novo falhar, a versão anterior permanece como versão atual e não começa a contagem de expiração.
- Snapshots temporários de diferentes salvamentos podem coexistir durante suas respectivas janelas de 24 horas. Não existe histórico permanente.
- A mesma política se aplica a fichas, mapas/projetos e demais dados persistentes da campanha.
- Arquivos temporários órfãos no Storage só podem ser apagados após verificar que nenhuma versão atual ou snapshot ainda válido os referencia.
- A rotina de limpeza deve ser idempotente, registrar falhas operacionais sem guardar conteúdo antigo indefinidamente e poder ser executada novamente com segurança.

## Modelo de dados proposto (Supabase)
- `campaigns`: id, name, owner_id, invite_code_hash, created_at, updated_at.
- `campaign_members`: campaign_id, user_id, role, joined_at, sharing_scope.
- `characters`: id, campaign_id (nullable para save privado), owner_id, name, portrait_path, sheet_json, revision, updated_by, updated_at.
- `character_snapshots`: id, character_id, revision, snapshot_json, expires_at, created_at.
- `map_projects`: id, campaign_id, name, project_json, revision, updated_by, updated_at.
- `map_snapshots`: id, map_project_id, revision, snapshot_json, expires_at, created_at.
- `campaign_assets`: id, campaign_id, asset_type, storage_path, metadata_json, updated_at.
- `notes`: id, campaign_id, owner_id, visibility, content, updated_at.
- `roll_events`: id, campaign_id, actor_id, character_id, formula, breakdown_json, total, visibility, created_at.

O payload pode ser comprimido no cliente (por exemplo, DEFLATE) antes do transporte e descomprimido no servidor/cliente. O banco deve armazenar dados estruturados pesquisáveis; usar Storage para imagens e arquivos binários, não guardar imagens grandes como texto/base64 no JSON.

## Segurança e permissões
- Mestre (owner da campanha): pode ler e alterar os dados da própria campanha, inclusive fichas de jogadores offline.
- Jogador: pode ler dados públicos da campanha e alterar apenas a própria ficha e campos liberados pelo Mestre.
- Fichas privadas sem campanha só são acessíveis ao proprietário.
- NPCs, notas secretas, rolagens ocultas e dados de jogadores não autorizados não são enviados ao cliente do jogador.
- Aplicar Row Level Security (RLS) em todas as tabelas expostas. Operações privilegiadas e resgate de convite devem ocorrer por função segura no servidor.
- Convite da campanha é separado do payload comprimido. O payload nunca substitui autenticação/autorização.
- Não colocar chave service-role no frontend. Apenas chave pública/anon no cliente, com RLS correta.
- Resolver conflitos por revisão e campos alterados. Alterações do Mestre têm prioridade somente quando houver regra explícita; não sobrescrever silenciosamente mudanças concorrentes.

## Integração da ficha original
- Preservar o HTML original enviado pelo usuário, sem redesenhar ou alterar sua aparência.
- Integrar por adaptador: exportar estado da ficha para JSON normalizado, importar JSON remoto e atualizar a interface original.
- Mapear campos legados para identificadores estáveis; começar por nome, atributos, PV atuais/máximos, CA, perícias, proficiências, inventário e demais campos disponíveis.
- O Mestre abre a ficha pela campanha e pode editá-la mesmo com o jogador offline.
- Testar importação/exportação em cópias antes de alterar o arquivo original.
- O código/payload compacto não deve ser tratado como uma conta nem como senha.

## Serviço de nuvem e limites
- Supabase é a opção inicial a avaliar por oferecer PostgreSQL, Storage, Realtime e autenticação.
- O cenário inicial previsto é aproximadamente 9 participantes e 4 sessões por mês, com dados de ficha predominantemente textuais.
- O plano gratuito pode ser usado como protótipo, sujeito a limites, pausas por inatividade, tráfego, espaço, conexões e mudanças de preço. Mapas e imagens podem consumir mais armazenamento/tráfego que texto.
- Ainda é necessário criar o projeto Supabase, configurar URL/chave pública, autenticação, schema, políticas RLS, Storage, Realtime e tarefa agendada para exclusão após 24 horas.
- Sem essas configurações, a sincronização real não funciona. Não simular upload ou conexão.

## Limites desta etapa
Este documento define a arquitetura confirmada e a implementação futura. Não significa que o Supabase já foi criado ou conectado. O protótipo atual ainda usa armazenamento local em partes do código e não tem contas, campanhas remotas, permissões seguras ou sincronização real.


## Código curto de personagem (até 6 dígitos)
- Um número de seis dígitos não consegue conter uma ficha completa com atributos, perícias, inventário, notas e retrato. Ele deve ser um identificador/índice que aponta para um registro armazenado.
- Para resolver esse código em outro dispositivo, será necessário um serviço online que registre o código e associe o payload da ficha. O código não é autenticação nem prova de propriedade.
- Sem servidor, o aplicativo pode reservar códigos numéricos localmente no próprio navegador, mas eles só funcionam naquele dispositivo.
- Para transferência offline entre dispositivos, usar um pacote JSON comprimido (DEFLATE) em texto ou arquivo; o tamanho será maior que seis dígitos. Imagens podem ser omitidas ou enviadas separadamente para reduzir o pacote.
- Ao implementar o backend, gerar códigos aleatórios de seis dígitos com verificação de colisão no servidor, limite de tentativas, expiração opcional e validação de permissão. Não confiar no código como único segredo para dados privados.

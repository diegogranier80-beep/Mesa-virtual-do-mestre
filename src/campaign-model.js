// Modelo de domínio local da Mesa Virtual do Mestre.
// Sem rede: os contratos de dados já têm IDs, cargos, revisões e eventos estáveis.
export const WORKSPACE_SCHEMA_VERSION = 1;
const uid = prefix => prefix + '-' + (globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9));
export function createCampaignRecord({name,theme='',description=''}={}) {
 const now=new Date().toISOString();
 return {id:uid('campaign'),schemaVersion:WORKSPACE_SCHEMA_VERSION,name:String(name||'Nova campanha'),theme:String(theme||''),description:String(description||''),roles:{master:{label:'Mestre',permissions:['campaign.manage','players.view','players.manage','characters.view','characters.edit','npcs.manage','maps.manage','session.manage']},player:{label:'Jogador',permissions:['self.character.view','self.character.edit','session.view','dice.roll']}},members:[],characters:[],npcs:[],archivedCharacters:[],maps:[],events:[],sync:{mode:'local-only',status:'not-configured',lastSyncedAt:null,cursor:null},createdAt:now,updatedAt:now,revision:1};
}
export function normalizeWorkspace(value) {
 if(value&&value.schemaVersion===WORKSPACE_SCHEMA_VERSION&&Array.isArray(value.campaigns))return value;
 return {schemaVersion:WORKSPACE_SCHEMA_VERSION,activeCampaignId:null,campaigns:[]};
}
export function createSyncEvent({entityType,entityId,operation,payload,baseRevision=0}={}) {
 return {id:uid('event'),entityType,entityId,operation,payload,baseRevision,createdAt:new Date().toISOString(),syncStatus:'pending'};
}

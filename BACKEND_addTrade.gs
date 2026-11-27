/**
 * ════════════════════════════════════════════════════════════════════
 *  Kopito · Diario R — AÑADIDO para el móvil (kopito-mobile)
 *  VERSION: v1.0 (27-11-2026)
 *
 *  Pega ESTE archivo al final de tu proyecto de Apps Script (el mismo
 *  que ya usa el dashboard del PC) y vuelve a implementar la versión web.
 *
 *  QUÉ HACE
 *  - Añade SEIS acciones que tocan UNA SOLA FILA (nunca reescriben toda
 *    la hoja): addTrade / updateTrade / deleteTrade y
 *    addGasto / updateGasto / deleteGasto.
 *  - Así el móvil puede añadir, editar y borrar SIN riesgo de borrar lo
 *    que tienes en el PC. El móvil NUNCA usa 'push' (reescribir todo).
 *
 *  IMPORTANTE SOBRE doPost
 *  - Tu Code.gs original ya tiene una función doPost(e) (la del 'push').
 *  - Apps Script NO admite dos funciones con el mismo nombre.
 *  - Por eso DEBES BORRAR tu doPost(e) antiguo y dejar SOLO el doPost(e)
 *    de más abajo: este conserva el 'push' (llama a tu pushAll existente)
 *    y además enruta las seis acciones nuevas.
 *  - checkSecret(), getSheet() y SHEETS{} ya existen en tu Code.gs y se
 *    reutilizan. Si no existieran, descomenta los ayudantes del final.
 * ════════════════════════════════════════════════════════════════════
 */

// Nombres de hoja (deben coincidir con los de tu Code.gs).
var KOP_TRADES = 'Trades';
var KOP_GASTOS = 'Gastos';
// Cabeceras (orden EXACTO de columnas).
var KOP_TRADES_HEADER = ['id','fecha','cuenta','r','psico'];
var KOP_GASTOS_HEADER  = ['id','concepto','tipo','monto','fechaInicio','fechaFin'];
// Columnas que se guardan como texto plano (para que Sheets no desplace el día).
var KOP_TRADES_DATECOLS = [2];        // fecha
var KOP_GASTOS_DATECOLS = [5, 6];     // fechaInicio, fechaFin

function kopGetSheet_(name){
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if(!sh) sh = ss.insertSheet(name);
  return sh;
}

// Garantiza que la primera fila tenga la cabecera correcta.
function kopEnsureHeader_(sh, header){
  if(sh.getLastRow() < 1){
    sh.getRange(1,1,1,header.length).setValues([header]);
    return;
  }
  var first = sh.getRange(1,1,1,header.length).getValues()[0];
  var empty = first.join('') === '';
  if(empty) sh.getRange(1,1,1,header.length).setValues([header]);
}

// Marca como texto plano las columnas de fecha de una fila concreta.
function kopMarkDateCols_(sh, row, dateCols){
  for(var i=0;i<dateCols.length;i++){ sh.getRange(row, dateCols[i]).setNumberFormat('@'); }
}

// Busca la fila (1-based) cuyo id (columna 1) coincide. 0 si no existe.
function kopFindRowById_(sh, id){
  var last = sh.getLastRow();
  if(last < 2) return 0;
  var ids = sh.getRange(2,1,last-1,1).getValues();
  for(var i=0;i<ids.length;i++){
    if(String(ids[i][0]) === String(id)) return i+2;
  }
  return 0;
}

// Convierte un objeto {campo:valor} en una fila ordenada según la cabecera.
function kopRowFromObj_(obj, header){
  return header.map(function(h){
    var v = obj[h];
    if(h === 'psico'){ // el móvil puede mandar objeto o string; se guarda como string JSON
      if(v === undefined || v === null) return '{}';
      return (typeof v === 'object') ? JSON.stringify(v) : String(v);
    }
    return (v === undefined || v === null) ? '' : v;
  });
}

// ── TRADES ───────────────────────────────────────────────────────────
function kopAddTrade_(data){
  var sh = kopGetSheet_(KOP_TRADES);
  kopEnsureHeader_(sh, KOP_TRADES_HEADER);
  if(!data || !data.id) return {ok:false, error:'falta id'};
  if(kopFindRowById_(sh, data.id)) return {ok:false, error:'id duplicado'};
  var row = sh.getLastRow() + 1;
  kopMarkDateCols_(sh, row, KOP_TRADES_DATECOLS);
  sh.getRange(row, 1, 1, KOP_TRADES_HEADER.length).setValues([kopRowFromObj_(data, KOP_TRADES_HEADER)]);
  return {ok:true, id:data.id};
}
function kopUpdateTrade_(data){
  var sh = kopGetSheet_(KOP_TRADES);
  kopEnsureHeader_(sh, KOP_TRADES_HEADER);
  if(!data || !data.id) return {ok:false, error:'falta id'};
  var row = kopFindRowById_(sh, data.id);
  if(!row) return {ok:false, error:'operación no encontrada'};
  kopMarkDateCols_(sh, row, KOP_TRADES_DATECOLS);
  sh.getRange(row, 1, 1, KOP_TRADES_HEADER.length).setValues([kopRowFromObj_(data, KOP_TRADES_HEADER)]);
  return {ok:true, id:data.id};
}
function kopDeleteTrade_(data){
  var sh = kopGetSheet_(KOP_TRADES);
  if(!data || !data.id) return {ok:false, error:'falta id'};
  var row = kopFindRowById_(sh, data.id);
  if(!row) return {ok:false, error:'operación no encontrada'};
  sh.deleteRow(row);
  return {ok:true, id:data.id};
}

// ── GASTOS ───────────────────────────────────────────────────────────
function kopAddGasto_(data){
  var sh = kopGetSheet_(KOP_GASTOS);
  kopEnsureHeader_(sh, KOP_GASTOS_HEADER);
  if(!data || !data.id) return {ok:false, error:'falta id'};
  if(kopFindRowById_(sh, data.id)) return {ok:false, error:'id duplicado'};
  var row = sh.getLastRow() + 1;
  kopMarkDateCols_(sh, row, KOP_GASTOS_DATECOLS);
  sh.getRange(row, 1, 1, KOP_GASTOS_HEADER.length).setValues([kopRowFromObj_(data, KOP_GASTOS_HEADER)]);
  return {ok:true, id:data.id};
}
function kopUpdateGasto_(data){
  var sh = kopGetSheet_(KOP_GASTOS);
  kopEnsureHeader_(sh, KOP_GASTOS_HEADER);
  if(!data || !data.id) return {ok:false, error:'falta id'};
  var row = kopFindRowById_(sh, data.id);
  if(!row) return {ok:false, error:'gasto no encontrado'};
  kopMarkDateCols_(sh, row, KOP_GASTOS_DATECOLS);
  sh.getRange(row, 1, 1, KOP_GASTOS_HEADER.length).setValues([kopRowFromObj_(data, KOP_GASTOS_HEADER)]);
  return {ok:true, id:data.id};
}
function kopDeleteGasto_(data){
  var sh = kopGetSheet_(KOP_GASTOS);
  if(!data || !data.id) return {ok:false, error:'falta id'};
  var row = kopFindRowById_(sh, data.id);
  if(!row) return {ok:false, error:'gasto no encontrado'};
  sh.deleteRow(row);
  return {ok:true, id:data.id};
}

function kopJsonOut_(obj){
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/**
 * doPost ÚNICO (borra el doPost antiguo de tu Code.gs y deja SOLO este).
 * El móvil envía el cuerpo como texto JSON {action, secret, data}; si no,
 * como formulario con payload=<json>. Conserva 'push' para el PC.
 */
function doPost(e){
  var body = {};
  try{
    if(e && e.postData && e.postData.contents && e.postData.contents.charAt(0) === '{'){
      body = JSON.parse(e.postData.contents);
    } else if(e && e.parameter && e.parameter.payload){
      body = JSON.parse(e.parameter.payload);
    } else if(e && e.postData && e.postData.contents){
      body = JSON.parse(e.postData.contents);
    }
  }catch(err){ return kopJsonOut_({ok:false, error:'json invalido'}); }

  var secret = body.secret || '';
  if(!checkSecret(secret)) return kopJsonOut_({ok:false, error:'unauthorized'});

  var action = body.action || '';
  var data = body.data || {};

  try{
    // 'push' del PC (reescribe todo). Si tu Code.gs tiene pushAll, se mantiene.
    if(action === 'push'){ pushAll(body.data || {}); return kopJsonOut_({ok:true}); }

    // Acciones de UNA SOLA FILA (las del móvil):
    if(action === 'addTrade')    return kopJsonOut_(kopAddTrade_(data));
    if(action === 'updateTrade') return kopJsonOut_(kopUpdateTrade_(data));
    if(action === 'deleteTrade') return kopJsonOut_(kopDeleteTrade_(data));
    if(action === 'addGasto')    return kopJsonOut_(kopAddGasto_(data));
    if(action === 'updateGasto') return kopJsonOut_(kopUpdateGasto_(data));
    if(action === 'deleteGasto') return kopJsonOut_(kopDeleteGasto_(data));

    return kopJsonOut_({ok:false, error:'accion desconocida: ' + action});
  }catch(err){
    return kopJsonOut_({ok:false, error:String(err)});
  }
}

/* ──────────────────────────────────────────────────────────────────────
 * AYUDANTES DE RESPALDO (solo si tu Code.gs NO tuviera checkSecret).
 * Normalmente NO hace falta descomentarlos.
 *
 * var API_SECRET = 'PON-AQUI-TU-SECRET';   // el mismo que pones en el móvil
 * function checkSecret(secret){ return API_SECRET === '' || API_SECRET === secret; }
 * ────────────────────────────────────────────────────────────────────── */

/* Sistema APF PMMG – lógica da página. Tudo roda no navegador: nenhum dado é enviado a servidor. */
(function () {
  'use strict';
  var CHAVE = 'apf-bpchq-v1';
  var CHAVE_UNI = 'apf-unidade-v1'; // dados da unidade: ficam salvos mesmo ao apagar o APF
  var POSTOS = ['Cel', 'Ten Cel', 'Maj', 'Cap', '1º Ten', '2º Ten', 'Asp Of', 'Sub Ten', '1º Sgt', '2º Sgt', '3º Sgt', 'Cb', 'Sd'];
  var ORD = ['PRIMEIRA', 'SEGUNDA', 'TERCEIRA', 'QUARTA', 'QUINTA', 'SEXTA', 'SÉTIMA', 'OITAVA'];
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var UNI = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
  var DEZ = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];

  function ext(n) { if (n < 20) return UNI[n]; var d = Math.floor(n / 10), u = n % 10; return DEZ[d] + (u ? ' e ' + UNI[u] : ''); }
  function anoExt(a) { var r = a - 2000; return 'dois mil' + (r ? ' e ' + ext(r) : ''); }
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------------------------------------------------------------- estado (somente neste navegador)
  var estado = { tipo: 'N', dados: {}, feitos: {}, barema: {}, conduzidos: [{}], testemunhas: [{}, {}] };
  function carregar() {
    try { var s = localStorage.getItem(CHAVE); if (s) { var o = JSON.parse(s); for (var k in o) estado[k] = o[k]; } } catch (e) { /* navegador sem armazenamento */ }
  }
  function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (e) { /* ignora */ } }

  // ---------------------------------------------------------------- unidade (batalhão)
  var CAMPOS_UNI = ['nome', 'sigla', 'cab_comando', 'endereco', 'cidade', 'cep', 'telefone', 'cmt'];
  var unidade = null;
  function preset(id) { return (window.UNIDADES || []).filter(function (u) { return u.id === id; })[0]; }
  function carregarUnidade() {
    try { unidade = JSON.parse(localStorage.getItem(CHAVE_UNI) || 'null'); } catch (e) { unidade = null; }
    if (!unidade) {
      unidade = { id: '' };
      // quem já usava a versão do BPChq continua com o BPChq e o comandante já digitado
      if (estado.dados && (estado.dados.portaria || estado.dados.cmt)) unidade = Object.assign({}, preset('bpchq'), { cmt: estado.dados.cmt || '' });
    }
  }
  function salvarUnidade() { try { localStorage.setItem(CHAVE_UNI, JSON.stringify(unidade)); } catch (e) { /* ignora */ } }
  function renderUnidade() {
    var sel = $('#uni-sel');
    sel.innerHTML = '<option value="">— selecione a sua unidade —</option>' + (window.UNIDADES || []).map(function (u) {
      return '<option value="' + u.id + '"' + (u.id === unidade.id ? ' selected' : '') + '>' + esc(u.id === 'outra' ? 'Outra unidade (preencher)' : u.sigla + ' – ' + u.nome) + '</option>';
    }).join('');
    CAMPOS_UNI.forEach(function (k) { var el = $('[data-uni="' + k + '"]'); if (el) el.value = unidade[k] || ''; });
    atualizarCabecalho();
  }
  function lerUnidade() {
    CAMPOS_UNI.forEach(function (k) { var el = $('[data-uni="' + k + '"]'); if (el) unidade[k] = el.value; });
    salvarUnidade(); atualizarCabecalho();
  }
  function escolherUnidade(id) {
    // trocar de unidade carrega os dados pré-cadastrados e limpa o comandante (é de outra unidade)
    var mesma = unidade && unidade.id === id;
    unidade = Object.assign({}, preset(id) || {}, { id: id, cmt: mesma ? unidade.cmt : '' });
    salvarUnidade(); renderUnidade();
  }
  function enderecoLinha(u, sep) {
    var cid = [u.cidade, 'MG'].filter(Boolean).join('/');
    return [u.endereco, u.cidade ? cid : '', u.cep ? 'CEP ' + u.cep : ''].filter(Boolean).join(sep);
  }
  function atualizarCabecalho() {
    var u = unidade || {};
    $('#uni-titulo').textContent = (u.nome || 'Selecione a sua unidade') + ' · Escrivão de Auto de Prisão em Flagrante';
    $('#uni-rodape').textContent = enderecoLinha(u, ' – ') + (u.telefone ? ' – Tel. ' + u.telefone : '');
    var falta = !u.nome || !u.sigla || !u.endereco || !u.cidade;
    $('#uni-aviso').hidden = !falta;
  }


  // ---------------------------------------------------------------- formulário
  function opcoesPosto(sel) { return POSTOS.map(function (p) { return '<option' + (p === sel ? ' selected' : '') + '>' + p + '</option>'; }).join(''); }
  function blocoMilitar(prefixo, obj, rotulo, idx, removivel) {
    obj = obj || {};
    return '<div class="mil" data-grupo="' + prefixo + '" data-i="' + idx + '">' +
      '<div class="mil-cab"><b>' + rotulo + '</b>' + (removivel ? '<button type="button" class="lnk rem" data-rem="' + prefixo + '" data-i="' + idx + '">remover</button>' : '') + '</div>' +
      '<div class="g3"><label>Nº de polícia<input data-k="num" value="' + esc(obj.num || '') + '" placeholder="123.456-7"></label>' +
      '<label>Posto/Grad.<select data-k="posto">' + opcoesPosto(obj.posto || ({ presidente: '2º Ten', escrivao: 'Asp Of', condutor: '3º Sgt' }[prefixo] || 'Sd')) + '</select></label>' +
      '<label class="span2">Nome completo<input data-k="nome" value="' + esc(obj.nome || '') + '" placeholder="NOME COMPLETO"></label></div>' +
      (prefixo === 'conduzidos' ? '<label>Unidade<input data-k="unidade" value="' + esc(obj.unidade || '') + '" placeholder="em branco = ' + esc((unidade && unidade.nome) || 'a mesma do APF') + '"></label>' : '') +
      '</div>';
  }
  function blocoTest(obj, idx) {
    obj = obj || {};
    return '<div class="mil" data-grupo="testemunhas" data-i="' + idx + '"><div class="mil-cab"><b>' + (idx + 1) + 'ª testemunha</b>' +
      '<button type="button" class="lnk rem" data-rem="testemunhas" data-i="' + idx + '">remover</button></div>' +
      '<label>Identificação (militar: posto + PM + nome; civil: nome)<input data-k="nome" value="' + esc(obj.nome || '') + '" placeholder="Ex.: 3º Sgt PM FULANO DE TAL ou MARIA DA SILVA"></label></div>';
  }
  function renderListas() {
    $('#lista-conduzidos').innerHTML = estado.conduzidos.map(function (c, i) { return blocoMilitar('conduzidos', c, (i + 1) + 'º conduzido', i, i > 0); }).join('');
    $('#lista-testemunhas').innerHTML = estado.testemunhas.map(blocoTest).join('');
    $('#bloco-presidente').innerHTML = blocoMilitar('presidente', estado.dados.presidente, 'Presidente do APF', 0, false);
    $('#bloco-escrivao').innerHTML = blocoMilitar('escrivao', estado.dados.escrivao, 'Escrivão', 0, false);
    $('#bloco-condutor').innerHTML = blocoMilitar('condutor', estado.dados.condutor, 'Condutor', 0, false);
  }
  function lerForm() {
    $$('#form-dados [data-campo]').forEach(function (el) { estado.dados[el.dataset.campo] = el.value; });
    ['presidente', 'escrivao', 'condutor'].forEach(function (g) {
      var o = {}; $$('[data-grupo="' + g + '"] [data-k]').forEach(function (el) { o[el.dataset.k] = el.value; }); estado.dados[g] = o;
    });
    ['conduzidos', 'testemunhas'].forEach(function (g) {
      estado[g] = $$('[data-grupo="' + g + '"]').map(function (box) { var o = {}; $$('[data-k]', box).forEach(function (el) { o[el.dataset.k] = el.value; }); return o; });
    });
    salvar(); atualizarResumo();
  }
  function preencherForm() { $$('#form-dados [data-campo]').forEach(function (el) { if (estado.dados[el.dataset.campo] != null) el.value = estado.dados[el.dataset.campo]; }); }

  // ---------------------------------------------------------------- dados para os modelos
  function up(s) { return (s || '').trim().toUpperCase(); }
  function pn(m) { if (!m || !m.nome) return ''; return (m.posto || '') + ' PM ' + up(m.nome); }
  function idm(m) { if (!m || !m.nome) return ''; return (m.num ? 'nº ' + m.num + ', ' : '') + pn(m); }
  function junta(arr) { arr = arr.filter(Boolean); if (arr.length < 2) return arr[0] || ''; return arr.slice(0, -1).join(', ') + ' e ' + arr[arr.length - 1]; }
  function hora(h) { if (!h) return ''; var p = h.split(':'); return p[0] + 'h' + p[1] + 'min'; }
  function contexto() {
    var d = estado.dados, dt = d.data ? new Date(d.data + 'T12:00:00') : null;
    var cond = estado.conduzidos.filter(function (c) { return c.nome; });
    var test = estado.testemunhas.filter(function (t) { return t.nome; });
    var temOf = !!(d.ofendido || '').trim();
    var c = {
      cidade: d.cidade || unidade.cidade,
      portaria: d.portaria, reds: d.reds, ajme: d.ajme, artigos: d.artigos, sintese_fato: d.fato,
      local_fato: d.local_fato, data_hora_fato: [d.data_fato ? d.data_fato.split('-').reverse().join('/') : '', hora(d.hora_fato)].filter(Boolean).join(', às '),
      hora_apresentacao: hora(d.hora_apresentacao),
      presidente_posto_nome: pn(d.presidente), presidente_id: idm(d.presidente),
      escrivao_posto_nome: pn(d.escrivao), escrivao_id: idm(d.escrivao), escrivao_unidade: unidade.nome,
      condutor_posto_nome: pn(d.condutor), condutor_id: idm(d.condutor),
      conduzido_posto_nome: junta(cond.map(pn)), conduzido_id: junta(cond.map(idm)),
      conduzido_unidade: (cond[0] && cond[0].unidade) || unidade.nome,
      ofendido: up(d.ofendido), ofendido_presente: temOf,
      cmt_posto_nome: (unidade.cmt || '').replace(/\s+/g, ' ').trim(),
      testemunhas_nomes: junta(test.map(function (t) { return t.nome.trim(); })),
      testemunhas: test.map(function (t, i) {
        return { nome: t.nome.trim(), ordinal: ORD[i] || (i + 1) + 'ª', abertura: i === 0 ? 'Em seguida' : 'Na sequência', secao: (temOf ? 3 : 2) + i };
      }),
      secao_conduzido: (temOf ? 3 : 2) + test.length,
      ano: dt ? String(dt.getFullYear()) : '',
    };
    Object.assign(c, dadosUnidade());
    if (dt) {
      c.dia_extenso = ext(dt.getDate()); c.mes = MESES[dt.getMonth()]; c.ano_extenso = anoExt(dt.getFullYear());
      c.data_extenso = dt.getDate() + ' de ' + MESES[dt.getMonth()] + ' de ' + dt.getFullYear();
      c.data_curta = d.data.split('-').reverse().join('/');
    }
    return c;
  }

  // campos da unidade: vão no cabeçalho, no rodapé e no texto de todos os modelos (inclusive "em branco")
  function dadosUnidade() {
    var u = unidade || {};
    return {
      unidade: u.nome || '', unidade_sigla: u.sigla || '',
      cab_comando: up(u.cab_comando), cab_unidade: up(u.nome),
      endereco_unidade: enderecoLinha(u, ', '),
      rodape: enderecoLinha(u, ' – ') + (u.telefone ? ' – Tel. ' + u.telefone : ''),
    };
  }

  // ---------------------------------------------------------------- geração dos .docx
  function bytes(b64) { var bin = atob(b64), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
  var MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  function gerar(id, preencher) {
    var m = window.MODELOS_B64[id];
    var zip = new window.PizZip(bytes(m.b64));
    // campos sem valor viram linha "__________" para preencher à mão
    var doc = new window.docxtemplater(zip, {
      paragraphLoop: true, linebreaks: true,
      nullGetter: function (part) { return part.module ? '' : '__________'; },
    });
    var ctx = preencher ? contexto() : Object.assign({
      ofendido_presente: true, secao_conduzido: 5,
      testemunhas: [{ ordinal: 'PRIMEIRA', abertura: 'Em seguida', secao: 3 }, { ordinal: 'SEGUNDA', abertura: 'Na sequência', secao: 4 }],
    }, dadosUnidade());
    doc.render(ctx);
    return doc.getZip().generate({ type: 'uint8array', mimeType: MIME, compression: 'DEFLATE' });
  }
  function baixar(nome, data, mime) {
    var blob = new Blob([data], { type: mime || MIME });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  function nomeArq(id, preencher) {
    var base = window.MODELOS_B64[id].arquivo.replace(/\.docx$/, '');
    var por = (estado.dados.portaria || '').replace(/[\\/:*?"<>|]/g, '-');
    return base + (preencher && por ? ' - Portaria ' + por : '') + '.docx';
  }
  function unidadeOk() {
    if (unidade && unidade.nome && unidade.sigla) return true;
    alerta('Antes, selecione e preencha a sua Unidade (seção 2).'); $('#sec-unidade').scrollIntoView({ behavior: 'smooth' }); return false;
  }
  function baixarModelo(id, preencher) {
    if (!unidadeOk()) return;
    try { baixar(nomeArq(id, preencher), gerar(id, preencher)); }
    catch (e) { console.error(e); alerta('Não foi possível gerar o modelo: ' + (e.message || e)); }
  }
  function baixarTodos() {
    lerForm();
    if (!unidadeOk()) return;
    var zip = new window.PizZip();
    passosDoFluxo().forEach(function (p, i) {
      if (!p.modelo || p.fase === 'ipm' || p.fase === 'eventuais') return;
      zip.file(nomeArq(p.modelo, true), gerar(p.modelo, true));
    });
    var tipo = estado.tipo === 'R' ? 'RATIFICADOR' : 'NAO RATIFICADOR';
    baixar('APF ' + tipo + ' - pacote de modelos.zip', zip.generate({ type: 'uint8array', compression: 'DEFLATE' }), 'application/zip');
  }

  // ---------------------------------------------------------------- roteiro
  function passosDoFluxo() {
    var out = [];
    window.FASES.forEach(function (f) { f.passos.forEach(function (p) { if (p.fluxo.indexOf(estado.tipo) >= 0) out.push(Object.assign({ fase: f.id }, p)); }); });
    return out;
  }
  function renderRoteiro() {
    var html = '', n = 0;
    window.FASES.forEach(function (f) {
      var ps = f.passos.filter(function (p) { return p.fluxo.indexOf(estado.tipo) >= 0; });
      if (!ps.length) return;
      html += '<section class="fase"><h3>' + esc(f.titulo) + '</h3>';
      ps.forEach(function (p) {
        n++;
        var feito = !!estado.feitos[p.id];
        html += '<article class="passo' + (feito ? ' ok' : '') + (p.opcional ? ' opc' : '') + '" id="' + p.id + '">' +
          '<label class="chk"><input type="checkbox" data-feito="' + p.id + '"' + (feito ? ' checked' : '') + '><span class="num">' + n + '</span></label>' +
          '<div class="pc"><div class="pt"><h4>' + esc(p.titulo) + '</h4>' + (p.opcional ? '<span class="tag">se for o caso</span>' : '') + (p.prazo ? '<span class="tag red">prazo</span>' : '') + '</div>' +
          '<p class="meta"><b>Quem:</b> ' + esc(p.quem) + ' · <b>Base:</b> ' + esc(p.base) + '</p>' +
          (p.oque ? '<p>' + esc(p.oque) + '</p>' : '') +
          (p.info === 'remessa' ? remessaHTML() : '') +
          (p.erros && p.erros.length ? '<details class="erros"><summary>⚠️ Evite estes erros (' + p.erros.length + ')</summary><ul>' + p.erros.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul></details>' : '') +
          (p.modelo ? '<div class="acoes"><button class="btn" data-baixar="' + p.modelo + '">⬇ Baixar preenchido (.docx)</button><button class="btn sec" data-branco="' + p.modelo + '">Em branco</button></div>' : '') +
          '</div></article>';
      });
      html += '</section>';
    });
    $('#roteiro').innerHTML = html;
    atualizarProgresso();
  }
  function remessaHTML() {
    var r = window.REMESSA;
    return '<div class="remessa"><div><b>08h–18h (expediente):</b> ' + esc(r.expediente) + '<br>☎ ' + r.telExpediente.map(esc).join(' · ') + '</div>' +
      '<div><b>Fora do expediente:</b> ' + esc(r.plantao) + '<br>☎ ' + r.telPlantao.map(esc).join(' · ') + '</div><small>' + esc(r.fonte) + '</small></div>';
  }
  function atualizarProgresso() {
    var ps = passosDoFluxo().filter(function (p) { return !p.opcional && p.fase !== 'ipm'; });
    var ok = ps.filter(function (p) { return estado.feitos[p.id]; }).length;
    var pct = ps.length ? Math.round(ok * 100 / ps.length) : 0;
    $('#barra').style.width = pct + '%';
    $('#progresso-txt').textContent = ok + ' de ' + ps.length + ' peças obrigatórias concluídas (' + pct + '%)';
  }

  // ---------------------------------------------------------------- barema
  function renderBarema() {
    var itens = window.BAREMA.filter(function (b) { return b.f.indexOf(estado.tipo) >= 0; });
    $('#barema').innerHTML = itens.map(function (b, i) {
      var k = estado.tipo + i;
      return '<label class="bi"><input type="checkbox" data-bar="' + k + '"' + (estado.barema[k] ? ' checked' : '') + '><span>' + esc(b.t) + '</span></label>';
    }).join('');
  }

  // ---------------------------------------------------------------- prazos
  function atualizarPrazos() {
    var v = estado.dados.voz_prisao, el = $('#prazos-out');
    if (!v) { el.innerHTML = '<p class="muted">Informe a data e a hora da <b>voz de prisão</b> para ver os prazos.</p>'; return; }
    var t0 = new Date(v), agora = new Date();
    function linha(rot, horas, so) {
      if (so && so.indexOf(estado.tipo) < 0) return '';
      var lim = new Date(t0.getTime() + horas * 3600e3), resta = lim - agora;
      var cls = resta < 0 ? 'venc' : resta < 3 * 3600e3 ? 'alerta' : 'okp';
      var h = Math.floor(Math.abs(resta) / 3600e3), m = Math.floor(Math.abs(resta) % 3600e3 / 60e3);
      return '<div class="prz ' + cls + '"><b>' + rot + '</b><span>até ' + lim.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) + '</span><em>' + (resta < 0 ? 'VENCIDO há ' : 'faltam ') + h + 'h' + String(m).padStart(2, '0') + '</em></div>';
    }
    el.innerHTML = linha('Nota de Culpa ao preso (CPPM art. 247)', 24, 'R') +
      linha('Remessa à AJME / comunicação ao juízo (CPPM art. 251)', 24) +
      linha('Cópia à Defensoria, se não houver defensor (ICC 02 art. 33)', 24) +
      linha('Remessa com diligências do art. 246 (máximo)', 120);
  }

  // ---------------------------------------------------------------- resumo / tipo
  function atualizarResumo() {
    var c = contexto();
    $('#resumo').innerHTML = '<b>Portaria:</b> ' + esc(c.portaria || '—') + ' · <b>Conduzido:</b> ' + esc(c.conduzido_posto_nome || '—') + ' · <b>Presidente:</b> ' + esc(c.presidente_posto_nome || '—');
  }
  function definirTipo(t) {
    estado.tipo = t; salvar();
    $$('.tipo-btn').forEach(function (b) { b.classList.toggle('ativo', b.dataset.tipo === t); });
    document.body.dataset.tipo = t;
    $('#tipo-label').textContent = t === 'R' ? 'APF RATIFICADOR' : 'APF NÃO RATIFICADOR';
    renderRoteiro(); renderBarema(); atualizarPrazos();
  }
  function alerta(msg) { var t = $('#toast'); t.textContent = msg; t.classList.add('show'); setTimeout(function () { t.classList.remove('show'); }, 4000); }

  // ---------------------------------------------------------------- eventos
  function ligar() {
    document.addEventListener('input', function (e) { if (e.target.dataset.uni) { lerUnidade(); return; } if (e.target.closest('#form-dados')) { lerForm(); if (e.target.dataset.campo === 'voz_prisao') atualizarPrazos(); } });
    document.addEventListener('change', function (e) {
      var t = e.target;
      if (t.id === 'uni-sel') { escolherUnidade(t.value); return; }
      if (t.dataset.uni) { lerUnidade(); return; }
      if (t.dataset.feito) { estado.feitos[t.dataset.feito] = t.checked; t.closest('.passo').classList.toggle('ok', t.checked); salvar(); atualizarProgresso(); }
      if (t.dataset.bar) { estado.barema[t.dataset.bar] = t.checked; salvar(); }
      if (t.closest('#form-dados')) lerForm();
    });
    document.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return;
      if (t.dataset.baixar) { lerForm(); baixarModelo(t.dataset.baixar, true); }
      if (t.dataset.branco) baixarModelo(t.dataset.branco, false);
      if (t.dataset.tipo) definirTipo(t.dataset.tipo);
      if (t.dataset.rem) { lerForm(); estado[t.dataset.rem].splice(+t.dataset.i, 1); if (!estado[t.dataset.rem].length) estado[t.dataset.rem].push({}); salvar(); renderListas(); }
      if (t.id === 'add-cond') { lerForm(); estado.conduzidos.push({}); salvar(); renderListas(); }
      if (t.id === 'add-test') { lerForm(); estado.testemunhas.push({}); salvar(); renderListas(); }
      if (t.id === 'baixar-todos') baixarTodos();
      if (t.id === 'limpar') {
        if (window.confirm('Apagar TODOS os dados deste APF salvos neste navegador?')) {
          try { localStorage.removeItem(CHAVE); } catch (er) { /* ignora */ }
          location.reload();
        }
      }
      if (t.dataset.ir) { var alvo = $('#' + t.dataset.ir); if (alvo) alvo.scrollIntoView({ behavior: 'smooth' }); }
    });
    setInterval(atualizarPrazos, 60000);
  }

  window.APF_TESTE = { gerar: gerar, contexto: contexto, estado: estado, lerForm: lerForm };
  carregar(); carregarUnidade();
  document.addEventListener('DOMContentLoaded', function () {
    renderUnidade(); renderListas(); preencherForm(); ligar(); definirTipo(estado.tipo || 'N'); atualizarResumo();
    if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(function () {});
    $('#offline-status').textContent = /^https?:/.test(location.protocol) ? '' : 'Modo pacote offline (arquivo local).';
  });
})();

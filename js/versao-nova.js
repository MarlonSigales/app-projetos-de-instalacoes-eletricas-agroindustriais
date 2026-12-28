/* © 2026 Marlon Soares Sigales, Ádamo de Sousa Araújo e Ricardo Scherer Pohndorf (ver LICENSE).
   VERSÃO NOVA — a mesma ferramenta com menos decisões na tela. Liga e desliga na caixa "Atualizar versão"; nada é apagado:
   o que fica recolhido continua valendo com o valor padrão (ou o que já foi preenchido) e aparece em "Mostrar tudo desta tela".
   Módulo comum: cada aplicativo só diz o que é essencial (ver versao-nova-config.js). */
window.VersaoNova = (() => {
  "use strict";
  const CHAVE = "versao_nova", H = document.documentElement;
  let C = null, abertas = new Set(), nMenu = false;
  const ler = () => { try { return localStorage.getItem(CHAVE) === "1"; } catch (e) { return false; } };
  const ligada = () => H.classList.contains("vn");
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const css = `
.vn-chave{display:inline-flex;align-items:center;gap:8px;cursor:pointer;font-size:13px;font-weight:600;padding:5px 11px;border:1.5px solid var(--accent,#0e6a4e);border-radius:20px;color:var(--accent,#0e6a4e);user-select:none}
.vn-chave input{accent-color:var(--accent,#0e6a4e);width:16px;height:16px;margin:0}
html.vn .vn-chave{background:var(--accent-soft,#d9ece4)}
html.vn [data-vn="fora"]{display:none!important}
.vn-guia{display:none}
html.vn .vn-guia{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:space-between;margin:0 0 16px;padding:12px 14px;border-left:4px solid var(--accent,#0e6a4e);background:var(--accent-soft,#d9ece4);font-size:15px;line-height:1.4}
.vn-guia button,.vn-mais{font:inherit;font-size:13px;cursor:pointer;background:none;border:0;padding:6px 2px;color:var(--accent,#0e6a4e);text-decoration:underline;text-underline-offset:3px}
.vn-mais{display:none}
html.vn .vn-mais{display:block;width:100%;text-align:left;padding:10px 8px}
html.vn .vn-mais b{color:var(--warn,#9a5a00)}
html.vn .vn-mais{color:var(--accent,#0e6a4e);text-decoration:underline;font-size:13px;box-sizing:border-box}
@media (max-width:700px){html.vn .vn-guia{font-size:14.5px}.vn-guia button,.vn-mais{min-height:40px}}`;

  /** Marca como recolhido o que a configuração da tela lista: seletores, blocos (pelo título) e colunas de tabela (pelo cabeçalho). */
  function recolher(raiz, t) {
    const fora = new Set();
    (t.ocultar || []).concat(t.comum || []).forEach((s) => $$(s, raiz).forEach((e) => fora.add(e)));
    (t.blocos || []).forEach((re) => $$("h3", raiz).forEach((h) => { 
      if (!re.test(h.textContent.trim())) return;
      if ($$(":scope > h3", h.parentElement).length < 2) { fora.add(h.parentElement); return; }
      for (let e = h; e && (e === h || e.tagName !== "H3"); e = e.nextElementSibling) fora.add(e); // bloco com mais de um título: só a parte deste
    }));
    if (t.colunas) $$("table", raiz).forEach((tb) => {
      const th = $$("thead tr:last-child > th", tb), ix = th.map((x, i) => (t.colunas.some((re) => re.test(x.textContent.trim())) ? i : -1)).filter((i) => i >= 0);
      if (ix.length) $$("tr", tb).forEach((tr) => { if (tr.children.length === th.length) ix.forEach((i) => fora.add(tr.children[i])); });
    });
    $$("[data-vn]", raiz).forEach((e) => { if (!fora.has(e)) e.removeAttribute("data-vn"); });
    fora.forEach((e) => e.setAttribute("data-vn", "fora"));
    // campos recolhidos: contados uma vez, para a pessoa saber o que ficou no padrão
    return $$("input,select,textarea", raiz).filter((e) => e.type !== "file" && e.closest('[data-vn="fora"]')).length;
  }
  function telaAtual() {
    const raiz = document.querySelector(C.raiz); if (!raiz) return;
    const k = C.tela(), t = C.telas[k] || {}, tudo = abertas.has(k);
    const n = recolher(raiz, tudo ? {} : { ...t, comum: C.telas[k] ? C.comum : [] });
    let g = raiz.querySelector(":scope > .vn-guia");
    if (!g && (t.frase || n || tudo)) { g = document.createElement("div"); g.className = "vn-guia"; const ref = C.depoisDe && raiz.querySelector(C.depoisDe); if (ref) ref.after(g); else raiz.prepend(g); }
    if (g) {
      const tem = t.ocultar || t.blocos || t.colunas;
      const html = `<span>${t.frase || ""}</span>${tem ? `<button type="button" data-vn-tudo aria-expanded="${tudo}">${tudo ? "Mostrar só o essencial" : `Mostrar tudo desta tela${n ? ` (${n} campo${n > 1 ? "s" : ""} opciona${n > 1 ? "is" : "l"})` : ""}`}</button>` : ""}`;
      if (g.dataset.h !== html) { g.dataset.h = html; g.innerHTML = html; }
    }
  }
  /** Etapas que só mostram resultado ou ajuste fino saem do caminho e ficam numa lista recolhida. */
  function caminho() {
    if (!C.etapas) return;
    const E = C.etapas, atual = E.atual(), bts = $$(E.botoes); if (!bts.length) return;
    const lista = document.querySelector(E.lista);
    bts.forEach((b, i) => { const li = b.closest("li") || b; if (E.essenciais.includes(i) || i === atual || nMenu) li.removeAttribute("data-vn"); else li.setAttribute("data-vn", "fora"); });
    let m = lista.parentElement.querySelector(".vn-mais"); if (!m) { m = document.createElement("button"); m.type = "button"; m.className = "vn-mais"; lista.after(m); }
    if (E.numero) bts.forEach((b, i) => { const x = b.querySelector(E.numero), k = E.essenciais.indexOf(i), v = nMenu ? String(i + 1).padStart(2, "0") : k < 0 ? "•" : String(k + 1); if (x && x.textContent !== v) x.textContent = v; });
    const pend = bts.filter((b, i) => !E.essenciais.includes(i) && E.pendente(i)).length;
    const h = nMenu ? "Mostrar só as etapas principais" : `Conferir ou ajustar mais ${bts.length - E.essenciais.length} etapas (opcional)${pend ? ` <b>· ${pend} a conferir</b>` : ""}`;
    if (m.innerHTML !== h) m.innerHTML = h;
    // "Próxima" e "Voltar" seguem o caminho curto
    const nav = document.querySelector(E.nav); if (!nav) return;
    const prox = E.essenciais.find((i) => i > atual), ant = [...E.essenciais].reverse().find((i) => i < atual);
    $$("[data-go]", nav).forEach((b) => {
      const d = +b.dataset.go > atual ? prox : +b.dataset.go < atual ? ant : undefined;
      if (d === undefined || +b.dataset.go === d) return;
      const seta = +b.dataset.go > atual; b.dataset.go = d; b.textContent = seta ? E.nome(d) + " →" : "← " + E.nome(d);
    });
  }
  function aplicar() {
    if (!C) return;
    if (!ligada()) { $$("[data-vn]").forEach((e) => e.removeAttribute("data-vn")); return; }
    (C.fixo || []).forEach((s) => $$(s).forEach((e) => e.setAttribute("data-vn", "fora")));
    (C.lados || []).forEach((l) => { const r = document.querySelector(l.raiz); if (r) recolher(r, l); });
    telaAtual(); caminho();
  }
  function trocar(on) {
    H.classList.toggle("vn", on); abertas.clear(); nMenu = false;
    try { localStorage.setItem(CHAVE, on ? "1" : "0"); } catch (e) { /* sem armazenamento: vale só agora */ }
    aplicar(); if (C.redesenhar) C.redesenhar(); aplicar();
    $$(".vn-chave input").forEach((i) => { i.checked = on; });
  }
  function iniciar(cfg) {
    C = cfg; const extra = cfg.css || "";
    const st = document.createElement("style"); st.textContent = css + extra; document.head.appendChild(st);
    const l = document.createElement("label"); l.className = "vn-chave"; l.title = "Mostra só o que precisa ser decidido. Desmarque para voltar à versão atual; nada se perde.";
    l.innerHTML = '<input type="checkbox"> Atualizar versão'; l.firstChild.checked = ler();
    l.firstChild.addEventListener("change", (e) => trocar(e.target.checked));
    document.querySelector(C.chave).append(l);
    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-vn-tudo]")) { const k = C.tela(); if (abertas.has(k)) abertas.delete(k); else abertas.add(k); aplicar(); }
      if (e.target.closest(".vn-mais")) { nMenu = !nMenu; aplicar(); }
    });
    H.classList.toggle("vn", ler());
    // a ferramenta redesenha a tela sozinha: reaplica antes de aparecer (sem piscar)
    const mo = new MutationObserver(() => { if (ligada()) aplicar(); });
    [C.raiz, C.etapas && C.etapas.lista].concat((C.lados || []).map((x) => x.raiz)).filter(Boolean).forEach((s) => { const r = document.querySelector(s); if (r) mo.observe(r, { childList: true, subtree: true }); });
    aplicar();
  }
  return { iniciar, ligada };
})();

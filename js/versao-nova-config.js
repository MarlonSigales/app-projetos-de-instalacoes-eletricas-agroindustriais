/* © 2026 Marlon Soares Sigales, Ádamo de Sousa Araújo e Ricardo Scherer Pohndorf (ver LICENSE).
   O que é essencial em cada etapa do Projeto Elétrico (o resto fica recolhido, no valor padrão). */
(() => {
  const campo = (...c) => c.map((x) => `label.f:has([data-bind="${x}"]),label.chk:has([data-bind="${x}"])`);
  const RESTO_FORN = "label.f:not(:has([data-bind='forn.classe'],[data-bind='forn.subclasse'],[data-bind='forn.sistema'])),label.chk";
  VersaoNova.iniciar({
    chave: ".actions", raiz: "#sheet", depoisDe: ".sheet-head", tela: () => STEPS[cur].k, redesenhar: () => render(true),
    fixo: [".top .lead", "#btnTxt", "#btnSrv", "#stamp", "#summary"],
    css: "html.vn .layout{grid-template-columns:230px minmax(0,1fr)}html.vn #sheet select{min-width:76px}@media(max-width:900px){html.vn .layout{grid-template-columns:minmax(0,1fr)}}",
    lados: [{ raiz: "#stepList", ocultar: ["small"] }],
    etapas: { lista: "#stepList", numero: ".n", botoes: "#stepList button[data-step]", nav: "#sheet .nav", essenciais: [0, 1, 3, 6, 12], atual: () => cur, nome: (i) => STEPS[i].t, pendente: (i) => i !== 7 && i !== 9 && i !== 10 && stepStatus(STEPS[i].k) === "part" },
    comum: [".sheet-head .tag", ".vn-guia + p", "p.note:not(.warn):not(.bad)", "details"],
    telas: {
      id: { frase: "<b>De quem é a obra e quem assina?</b> Estes dados vão para a capa do projeto.", blocos: [/^Escopo/, /^Controle de revisões/], ocultar: campo("id.uc", "id.distribuidora", "id.data", "id.art", "id.projetista") },
      prel: { frase: "<b>Que tipo de unidade é, e quais são os ambientes?</b> Informe o comprimento e a largura de cada um.", blocos: [/^(Grupo|Classe|Tarifa|Alimentação)$/, /^Aberturas/, /^Anexo/], ocultar: [RESTO_FORN], colunas: [/^Alt/, /^Influ/, /^X/, /^Y/, /^Circuitos/] },
      cargas: { frase: "<b>O que vai ser ligado?</b> Uma linha por circuito: o que é, em que ambiente, quantos e de que potência. O dimensionamento é calculado sozinho.", blocos: [/^Quadros/], ocultar: [".sheet-head .btn"], colunas: [/^FP$/, /^η$/, /^FS$/, /^Fu$/, /^FD$/, /^Local/, /^DR$/, /^Canaleta/, /^L baix/, /^S \(VA\)/, /^Ligação/] },
      dem: { frase: "<b>Resultado da entrada de energia.</b> Só confira: não há nada para preencher.", blocos: [/^Alimentador de entrada/, /^Seletividade/, /^Correção/, /^Aterramento/, /^Proteção contra surtos/, /^Equilíbrio/], colunas: [/^Origem/, /^ΔV/, /^Eletroduto/, /^[RST] \(VA\)/] },
      des: { frase: "<b>Confira os desenhos gerados.</b> Anexe os seus só se já tiver.", blocos: [/^Projeto de SPDA/, /^Análise de risco/], colunas: [/^Lux/, /^lm/, /^W\//, /^FU$/, /^FM$/, /^Esp/, /^S\/Hm/, /^Influ/, /^Poeira/, /^Saídas/, /^X/, /^Y/, /^K$/, /^Emerg/] },
      fim: { frase: "<b>Pronto para gerar o projeto completo em PDF.</b> Os critérios técnicos (métodos, temperatura, quedas de tensão) ficaram no padrão: o responsável técnico confere em “mais 8 etapas”, no menu." }
    }
  });
})();

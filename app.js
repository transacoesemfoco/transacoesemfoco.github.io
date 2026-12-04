
(function () {
  "use strict";

  function $(id) { return document.getElementById(id); }

  
  var data = $("data-hoje");
  if (data) {
    var agora = new Date();
    var texto = agora.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    data.textContent = texto.charAt(0).toUpperCase() + texto.slice(1);
    data.setAttribute("datetime", agora.getFullYear() + "-" + String(agora.getMonth() + 1).padStart(2, "0") + "-" + String(agora.getDate()).padStart(2, "0"));
  }

  if ($("aviso-link") && document.documentElement.getAttribute("data-link-perdido")) $("aviso-link").hidden = false;

  
  var botao = $("copiar-link");
  if (botao) {
    var endereco = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : botao.getAttribute("data-url");
    var zap = $("partilhar-zap");
    if (zap) zap.href = "https://wa.me/?text=" + encodeURIComponent(zap.getAttribute("data-titulo") + " " + endereco);
    var avisar = function (msg) { $("copiado").textContent = msg; };
    var copiaAntiga = function () {
      var campo = document.createElement("textarea");
      campo.value = endereco;
      document.body.appendChild(campo);
      campo.select();
      var deu = false;
      try { deu = document.execCommand("copy"); } catch (erro) { deu = false; }
      campo.remove();
      avisar(deu ? "Link copiado." : "Copie o endereço: " + endereco);
    };
    botao.hidden = false;
    botao.addEventListener("click", function () {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(endereco).then(function () { avisar("Link copiado."); }, copiaAntiga);
      } else {
        copiaAntiga();
      }
    });
  }

  
  var form = $("form-contato");
  if (form) {
    var chave = new URLSearchParams(location.search).get("assunto");
    var opcao = chave && Array.prototype.filter.call($("c-assunto").options, function (o) { return o.getAttribute("data-chave") === chave; })[0];
    if (opcao) $("c-assunto").value = opcao.value;
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var enviar = form.querySelector("button[type=submit]");
      var retorno = $("retorno");
      var dados = {};
      new FormData(form).forEach(function (valor, nome) { dados[nome] = valor; });
      enviar.disabled = true;
      retorno.textContent = "Enviando…";
      fetch(form.getAttribute("data-envio"), { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(dados) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok || String(j.success) !== "true") throw new Error(); }); })
        .then(function () { form.reset(); if (window.umami) window.umami.track("contato-enviado"); retorno.textContent = "Recebemos a sua mensagem. Obrigado."; })
        .catch(function () { retorno.textContent = "Não conseguimos enviar agora. O que você escreveu continua aqui: tente de novo em alguns minutos."; })
        .then(function () { enviar.disabled = false; });
    });
  }

  
  var longa = document.querySelector("ul.lista:not(#lista-busca)");
  if (longa && longa.children.length > 15 && window.matchMedia("(max-width: 759px)").matches) {
    var itens = Array.prototype.slice.call(longa.children), vistos = 12;
    var mais = document.createElement("button");
    mais.type = "button";
    mais.className = "ver-mais";
    var mostrar = function () {
      itens.forEach(function (li, i) { li.hidden = i >= vistos; });
      mais.hidden = vistos >= itens.length;
      mais.textContent = "Ver mais notícias (" + Math.max(itens.length - vistos, 0) + ")";
    };
    mais.addEventListener("click", function () { vistos += 12; mostrar(); });
    longa.after(mais);
    mostrar();
  }

  
  var lista = $("lista-busca");
  if (lista) {
    var campo = $("q");
    var normal = function (s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); };
    var filtrar = function () {
      var termos = normal(campo.value).split(/\s+/).filter(Boolean);
      var achadas = 0;
      Array.prototype.forEach.call(lista.children, function (li) {
        var texto = li.getAttribute("data-busca");
        var serve = termos.every(function (t) { return texto.indexOf(t) >= 0; });
        li.hidden = !serve;
        if (serve) achadas++;
      });
      $("resultado").textContent = !termos.length ? "Digite no campo de busca no alto da página. Mostrando todas as notícias."
        : achadas ? achadas + (achadas === 1 ? " notícia encontrada" : " notícias encontradas") + " para “" + campo.value.trim() + "”."
        : "Nada encontrado para “" + campo.value.trim() + "”.";
    };
    campo.value = new URLSearchParams(location.search).get("q") || "";
    campo.addEventListener("input", filtrar);
    campo.form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      history.replaceState(null, "", "?q=" + encodeURIComponent(campo.value.trim()));
      filtrar();
    });
    filtrar();
  }
})();

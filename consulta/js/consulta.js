const camposFaixa = {
    titulo: "Nome da faixa", artista: "Artista", versao: "Versão",
    duracao: "Duração", isrc: "ISRC", ano: "Ano"
};
const camposGravadora = {
    nome: "Nome da gravadora", prefixo: "Prefixo", pais: "País",
    dataRegistro: "Data de registro", contato: "Contato"
};
const camposLancamento = {
    titulo: "Título do lançamento", artista: "Artista do lançamento",
    versao: "Versão do lançamento", upc: "UPC", quantidadeFaixas: "Quantidade de faixas",
    isrcs: "ISRCs vinculados"
};

const cores = [
    ["#d7e9ab", "#a1be66"], ["#e7c2ae", "#bc7f63"], ["#bfcde3", "#839cc0"]
];
const busca = document.getElementById("busca");
const filtros = document.getElementById("filtros");
const abrir = document.getElementById("abrir");

function recuperarRegistros(chave) {
    return JSON.parse(localStorage.getItem(chave)) ?? [];
}

function copiarTemplate(id) {
    return document.getElementById(id).content.firstElementChild.cloneNode(true);
}

function montarFiltros(grupo, titulo, campos) {
    const secao = copiarTemplate("template-grupo");
    secao.querySelector("legend").textContent = titulo;
    for (const campo in campos) {
        const rotulo = copiarTemplate("template-filtro");
        rotulo.querySelector("span").textContent = campos[campo];
        rotulo.querySelector("input").name = grupo + "-" + campo;
        secao.querySelector(".campos").appendChild(rotulo);
    }
    document.getElementById("grupos").appendChild(secao);
}

function normalizar(valor) {
    return String(valor ?? "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function valorCampo(dados, campo) {
    if (campo === "quantidadeFaixas") return dados.isrcs?.length ?? dados.quantidadeFaixas;
    if (campo === "isrcs") return (dados.isrcs ?? []).join(", ");
    return dados[campo];
}

function atendeFiltros(grupo, dados, campos) {
    for (const campo in campos) {
        const termo = filtros.elements[grupo + "-" + campo].value;
        if (!normalizar(valorCampo(dados, campo)).includes(normalizar(termo))) return false;
    }
    return true;
}

function adicionarSecao(titulo, dados, campos) {
    const secao = copiarTemplate("template-secao");
    secao.querySelector("h3").textContent = titulo;
    for (const campo in campos) {
        const linha = copiarTemplate("template-dado");
        linha.querySelector("dt").textContent = campos[campo];
        linha.querySelector("dd").textContent = valorCampo(dados, campo) || "—";
        secao.querySelector("dl").appendChild(linha);
    }
    document.getElementById("ficha").appendChild(secao);
}

function mostrarDetalhes(faixa, gravadora, lancamentos) {
    document.getElementById("nome-faixa").textContent = faixa.titulo;
    const ficha = document.getElementById("ficha");
    ficha.replaceChildren();
    adicionarSecao("Gravação", faixa, camposFaixa);
    adicionarSecao("Gravadora", gravadora, {
        nome: camposGravadora.nome, pais: camposGravadora.pais
    });
    const camposDaFicha = {
        titulo: camposLancamento.titulo, artista: camposLancamento.artista,
        versao: camposLancamento.versao, upc: camposLancamento.upc
    };
    lancamentos.forEach(lancamento => adicionarSecao("Lançamento", lancamento, camposDaFicha));
    if (lancamentos.length === 0) {
        const aviso = document.createElement("p");
        aviso.textContent = "Nenhum lançamento vinculado.";
        ficha.appendChild(aviso);
    }
    document.getElementById("detalhes").showPopover();
    document.querySelector(".fechar").focus();
}

function listar() {
    const registros = recuperarRegistros("arrayRegistros");
    const gravadoras = recuperarRegistros("arrayGravadoras");
    const lancamentos = recuperarRegistros("arrayLancamentos");
    const fragmento = document.createDocumentFragment();
    const termo = normalizar(busca.value);
    let quantidade = 0;

    registros.forEach((faixa, indice) => {
        const gravadora = gravadoras.find(item => item.prefixo === faixa.gravadora) ?? { prefixo: faixa.gravadora };
        const vinculados = lancamentos.filter(item => item.isrcs?.includes(faixa.isrc));
        if (![faixa.titulo, faixa.artista, faixa.isrc].some(valor => normalizar(valor).includes(termo))) return;
        if (!atendeFiltros("faixa", faixa, camposFaixa)) return;
        if (!atendeFiltros("gravadora", gravadora, camposGravadora)) return;
        
        const candidatos = vinculados.length ? vinculados : [{}];
        if (!candidatos.some(item => atendeFiltros("lancamento", item, camposLancamento))) return;

        const card = copiarTemplate("template-card");
        card.querySelectorAll("[data-campo]").forEach(elemento => {
            const campo = elemento.dataset.campo;
            elemento.textContent = faixa[campo] || (campo === "versao" ? "Sem versão informada" : "—");
        });
        const cor = cores[indice % cores.length];
        card.style.setProperty("--fundo", cor[0]);
        card.style.setProperty("--selo", cor[1]);
        card.addEventListener("click", () => mostrarDetalhes(faixa, gravadora, vinculados));
        fragmento.appendChild(card);
        quantidade++;
    });

    document.getElementById("cards").replaceChildren(fragmento);
    document.getElementById("contador").textContent = quantidade + (quantidade === 1 ? " faixa" : " faixas");
    document.getElementById("vazio").hidden = quantidade > 0;
}

montarFiltros("faixa", "Gravação", camposFaixa);
montarFiltros("gravadora", "Gravadora", camposGravadora);
montarFiltros("lancamento", "Lançamento", camposLancamento);
abrir.addEventListener("click", () => {
    filtros.hidden = !filtros.hidden;
    abrir.setAttribute("aria-expanded", String(!filtros.hidden));
});
busca.addEventListener("input", listar);
filtros.addEventListener("input", listar);
filtros.addEventListener("reset", evento => {
    evento.preventDefault();
    filtros.querySelectorAll("input").forEach(campo => campo.value = "");
    listar();
});
window.addEventListener("storage", listar);
listar();

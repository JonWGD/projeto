const camposFaixa = {
    titulo: "Nome da faixa", artista: "Artista", versao: "Versão",
    duracao: "Duração", isrc: "ISRC", ano: "Ano"
};
const cores = [
    ["#d7e9ab", "#a1be66"], ["#e7c2ae", "#bc7f63"], ["#bfcde3", "#839cc0"]
];
const busca = document.getElementById("busca");
function recuperarRegistros(chave) {
    return JSON.parse(localStorage.getItem(chave)) ?? [];
}

function copiarTemplate(id) {
    return document.getElementById(id).content.firstElementChild.cloneNode(true);
}

function normalizar(valor) {
    return String(valor ?? "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function adicionarSecao(titulo, dados, campos) {
    const secao = copiarTemplate("template-secao");
    secao.querySelector("h3").textContent = titulo;
    for (const campo in campos) {
        const linha = copiarTemplate("template-dado");
        linha.querySelector("dt").textContent = campos[campo];
        linha.querySelector("dd").textContent = dados[campo] || "—";
        secao.querySelector("dl").appendChild(linha);
    }
    document.getElementById("ficha").appendChild(secao);
}

function mostrarDetalhes(faixa) {
    document.getElementById("nome-faixa").textContent = faixa.titulo;
    const ficha = document.getElementById("ficha");
    ficha.replaceChildren();
    adicionarSecao("Gravação", faixa, camposFaixa);
    document.getElementById("detalhes").showPopover();
    document.querySelector(".fechar").focus();
}

function listar() {
    const registros = recuperarRegistros("arrayRegistros");
    const fragmento = document.createDocumentFragment();
    const termo = normalizar(busca.value);
    let quantidade = 0;

    registros.forEach((faixa, indice) => {
        if (![faixa.titulo, faixa.artista, faixa.isrc].some(valor => normalizar(valor).includes(termo))) return;
        const card = copiarTemplate("template-card");
        card.querySelectorAll("[data-campo]").forEach(elemento => {
            const campo = elemento.dataset.campo;
            elemento.textContent = faixa[campo] || (campo === "versao" ? "Sem versão informada" : "—");
        });
        const cor = cores[indice % cores.length];
        card.style.setProperty("--fundo", cor[0]);
        card.style.setProperty("--selo", cor[1]);
        card.addEventListener("click", () => mostrarDetalhes(faixa));
        fragmento.appendChild(card);
        quantidade++;
    });

    document.getElementById("cards").replaceChildren(fragmento);
    document.getElementById("contador").textContent = quantidade + (quantidade === 1 ? " faixa" : " faixas");
    document.getElementById("vazio").hidden = quantidade > 0;
}

busca.addEventListener("input", listar);
window.addEventListener("storage", listar);
listar();

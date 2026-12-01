const cores = [
    ["#d7e9ab", "#a1be66"], ["#e7c2ae", "#bc7f63"], ["#bfcde3", "#839cc0"]
];
function recuperarRegistros(chave) {
    return JSON.parse(localStorage.getItem(chave)) ?? [];
}

function copiarTemplate(id) {
    return document.getElementById(id).content.firstElementChild.cloneNode(true);
}

function listar() {
    const registros = recuperarRegistros("arrayRegistros");
    const fragmento = document.createDocumentFragment();
    let quantidade = 0;

    registros.forEach((faixa, indice) => {
        const card = copiarTemplate("template-card");
        card.querySelectorAll("[data-campo]").forEach(elemento => {
            const campo = elemento.dataset.campo;
            elemento.textContent = faixa[campo] || (campo === "versao" ? "Sem versão informada" : "—");
        });
        const cor = cores[indice % cores.length];
        card.style.setProperty("--fundo", cor[0]);
        card.style.setProperty("--selo", cor[1]);
        fragmento.appendChild(card);
        quantidade++;
    });

    document.getElementById("cards").replaceChildren(fragmento);
    document.getElementById("contador").textContent = quantidade + (quantidade === 1 ? " faixa" : " faixas");
    document.getElementById("vazio").hidden = quantidade > 0;
}

window.addEventListener("storage", listar);
listar();

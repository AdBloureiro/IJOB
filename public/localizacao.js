
let consultaCEPAtual = null;

async function buscarCEP() {

    const campoCEP = document.getElementById("cepServico");
    const resultado = document.getElementById("resultadoLocalizacao");

    // Mantém somente os números
    let cep = campoCEP.value.replace(/\D/g, "");

    // Formata o CEP: 00000-000
    if (cep.length > 5) {
        campoCEP.value = cep.slice(0, 5) + "-" + cep.slice(5, 8);
    } else {
        campoCEP.value = cep;
    }

    // Cancela uma consulta anterior
    if (consultaCEPAtual) {
        consultaCEPAtual.abort();
        consultaCEPAtual = null;
    }

    // Limpa os campos de endereço quando o CEP é alterado
    document.getElementById("estadoServico").value = "";
    document.getElementById("cidadeServico").value = "";
    document.getElementById("bairroServico").value = "";
    document.getElementById("ruaServico").value = "";

    if (cep.length === 0) {
        resultado.textContent = "";
        return;
    }

    if (cep.length < 8) {
        resultado.textContent = "Digite os 8 números do CEP.";
        return;
    }

    resultado.textContent = "Consultando CEP...";

    consultaCEPAtual = new AbortController();

    try {

        const resposta = await fetch(
            `https://viacep.com.br/ws/${cep}/json/`,
            { signal: consultaCEPAtual.signal }
        );

        if (!resposta.ok) {
            throw new Error("Falha na consulta do CEP.");
        }

        const dados = await resposta.json();

        // Verifica se o CEP ainda é o mesmo
        if (campoCEP.value.replace(/\D/g, "") !== cep) {
            return;
        }

        if (dados.erro) {
            resultado.textContent = "CEP não encontrado. Confira os números.";
            return;
        }

        document.getElementById("estadoServico").value = dados.estado || dados.uf || "";
        document.getElementById("cidadeServico").value = dados.localidade || "";
        document.getElementById("bairroServico").value = dados.bairro || "";
        document.getElementById("ruaServico").value = dados.logradouro || "";

        resultado.textContent = "Endereço localizado! Confira os dados.";

    } catch (erro) {

        if (erro.name === "AbortError") {
            return;
        }

        console.error("Erro ao consultar CEP:", erro);
        resultado.textContent = "Não foi possível consultar o CEP. Tente novamente.";

    } finally {
        consultaCEPAtual = null;
    }
}

function ConfirmarLocalizacao() {

    const cep = document.getElementById("cepServico").value.trim();
    const estado = document.getElementById("estadoServico").value.trim();
    const cidade = document.getElementById("cidadeServico").value.trim();
    const bairro = document.getElementById("bairroServico").value.trim();
    const rua = document.getElementById("ruaServico").value.trim();
    const numero = document.getElementById("numeroServico").value.trim();
    const complemento = document.getElementById("complementoServico").value.trim();
    const referencia = document.getElementById("referenciaServico").value.trim();

    if (!cep || cep.replace(/\D/g, "").length !== 8 ||
        !estado || !cidade || !bairro || !rua || !numero) {

        alert("Preencha o CEP, endereço e número do imóvel.");
        return;
    }

    const enderecoCompleto = {
        cep,
        estado,
        cidade,
        bairro,
        rua,
        numero,
        complemento,
        referencia
    };

    window.localizacaoServico = enderecoCompleto;

    sessionStorage.setItem(
        "localizacaoServico",
        JSON.stringify(enderecoCompleto)
    );

    document.getElementById("Localizacao").style.display = "none";
    document.getElementById("criarservico").style.display = "block";
}


document.addEventListener("DOMContentLoaded", async () => {

    // ========================================
    // 1. VERIFICAR SESSÃO NO SERVIDOR
    // ========================================

    let usuario;

    try {

        const resposta = await fetch("/sessao", {
            method: "GET",
            credentials: "same-origin"
        });

        if (!resposta.ok) {
            sessionStorage.removeItem("usuarioIJOB");
            sessionStorage.removeItem("telaAtualIJOB");
            window.location.href = "login.html";
            return;
        }

        const resultado = await resposta.json();

        if (
            !resultado.autenticado ||
            !resultado.usuario ||
            resultado.usuario.tipo !== "cliente"
        ) {
            sessionStorage.removeItem("usuarioIJOB");
            sessionStorage.removeItem("telaAtualIJOB");
            window.location.href = "login.html";
            return;
        }

        usuario = resultado.usuario;

        sessionStorage.setItem(
            "usuarioIJOB",
            JSON.stringify(usuario)
        );

    } catch (erro) {

        console.error("Erro ao verificar sessão:", erro);
        alert("Não foi possível verificar sua sessão.");
        window.location.href = "login.html";
        return;

    }

    // ========================================
    // 2. MOSTRAR NOME DO CLIENTE
    // ========================================

    const nomeCliente = document.getElementById("nomeCliente");

    if (nomeCliente && usuario.nome) {
        nomeCliente.textContent = usuario.nome.split(" ")[0];
    }

    // ========================================
    // 3. ELEMENTOS DA NAVEGAÇÃO
    // ========================================

    const botoesMenu = document.querySelectorAll(".item-menu-cliente");
    const telas = document.querySelectorAll(".cliente-tela");

    // Histórico próprio da área do cliente
let historicoCliente = ["telaInicio"];
let indiceHistorico = 0;

// Registra a entrada na área do cliente
window.history.replaceState(
    {
        servoo: true,
        indice: 0
    },
    "",
    window.location.href
);

    // ========================================
    // 4. MOSTRAR TELA
    // ========================================

    function mostrarTela(idTela) {

        const telaSelecionada = document.getElementById(idTela);

        if (!telaSelecionada) return;

        telas.forEach(tela => {
            tela.classList.remove("ativa");
        });

        botoesMenu.forEach(botao => {
            botao.classList.remove("ativo");
        });

        telaSelecionada.classList.add("ativa");

        const botaoSelecionado = document.querySelector(
            `.item-menu-cliente[data-tela="${idTela}"]`
        );

        if (botaoSelecionado) {
            botaoSelecionado.classList.add("ativo");
        }

        sessionStorage.setItem("telaAtualIJOB", idTela);

        window.scrollTo(0, 0);
    }

    // ========================================
    // 5. NAVEGAR ENTRE AS TELAS
    // ========================================

    function navegarCliente(idTela) {

        if (!document.getElementById(idTela)) return;

        if (historicoCliente[indiceHistorico] === idTela) return;

        historicoCliente = historicoCliente.slice(
            0,
            indiceHistorico + 1
        );

        historicoCliente.push(idTela);
        indiceHistorico++;

        window.history.pushState(
            {
                servoo: true,
                indice: indiceHistorico
            },
            "",
            window.location.href
        );

        mostrarTela(idTela);
    }

    // ========================================
    // 6. CLIQUES NO MENU INFERIOR
    // ========================================

    botoesMenu.forEach(botao => {

        botao.addEventListener("click", () => {

            navegarCliente(botao.dataset.tela);

        });

    });

    // ========================================
    // 7. BOTÃO VOLTAR DO CELULAR
    // ========================================

    window.addEventListener("popstate", evento => {

        if (!evento.state || evento.state.servoo !== true) {
            return;
        }

        indiceHistorico = evento.state.indice;

        const telaAnterior = historicoCliente[indiceHistorico];

        if (telaAnterior) {
            mostrarTela(telaAnterior);
        }

    });

    // ========================================
    // 8. RESTAURAR TELA ANTERIOR
    // ========================================

    const telaSalva = sessionStorage.getItem("telaAtualIJOB");

    if (
        telaSalva &&
        document.getElementById(telaSalva)
    ) {

        mostrarTela(telaSalva);

    } else {

        mostrarTela("telaInicio");

    }

    // ========================================
    // 9. SAIR DA CONTA
    // ========================================

    const botaoSair = document.getElementById("btnSairCliente");

    if (botaoSair) {

        botaoSair.addEventListener("click", async () => {

            const confirmar = confirm(
                "Deseja realmente sair da sua conta?"
            );

            if (!confirmar) return;

            try {

                const resposta = await fetch("/logout", {
                    method: "POST",
                    credentials: "same-origin"
                });

                if (!resposta.ok) {
                    alert("Não foi possível encerrar a sessão.");
                    return;
                }

                sessionStorage.removeItem("usuarioIJOB");
                sessionStorage.removeItem("telaAtualIJOB");
                sessionStorage.removeItem("localizacaoServico");

                window.location.href = "login.html";

            } catch (erro) {

                console.error("Erro ao sair:", erro);
                alert("Não foi possível conectar ao servidor.");

            }

        });

    }

});

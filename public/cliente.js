
document.addEventListener("DOMContentLoaded", () => {

    // ========================================
    // 1. VERIFICAR USUÁRIO AUTENTICADO
    // ========================================

    const usuarioSalvo = sessionStorage.getItem("usuarioIJOB");

    if (!usuarioSalvo) {
        window.location.href = "login.html";
        return;
    }

    let usuario;

    try {
        usuario = JSON.parse(usuarioSalvo);
    } catch (erro) {
        sessionStorage.removeItem("usuarioIJOB");
        window.location.href = "login.html";
        return;
    }

    if (!usuario || usuario.tipo !== "cliente") {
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
    // 3. NAVEGAÇÃO ENTRE AS TELAS
    // ========================================

    const botoesMenu = document.querySelectorAll(".item-menu-cliente");
    const telas = document.querySelectorAll(".cliente-tela");

    function abrirTela(idTela) {

        telas.forEach(tela => {
            tela.classList.remove("ativa");
        });

        botoesMenu.forEach(botao => {
            botao.classList.remove("ativo");
        });

        const telaSelecionada = document.getElementById(idTela);

        const botaoSelecionado = document.querySelector(
            `.item-menu-cliente[data-tela="${idTela}"]`
        );

        if (telaSelecionada && botaoSelecionado) {
            telaSelecionada.classList.add("ativa");
            botaoSelecionado.classList.add("ativo");

            sessionStorage.setItem("telaAtualIJOB", idTela);
            window.scrollTo(0, 0);
        }
    }

    botoesMenu.forEach(botao => {

        botao.addEventListener("click", () => {

            const idTela = botao.dataset.tela;

            abrirTela(idTela);

        });

    });

    // ========================================
    // 4. RESTAURAR TELA ANTERIOR
    // ========================================

    const telaSalva = sessionStorage.getItem("telaAtualIJOB");

    if (telaSalva && document.getElementById(telaSalva)) {
        abrirTela(telaSalva);
    } else {
        abrirTela("telaInicio");
    }

    // ========================================
    // 5. SAIR DA CONTA
    // ========================================

    const botaoSair = document.getElementById("btnSairCliente");

    if (botaoSair) {

        botaoSair.addEventListener("click", async () => {

            const confirmar = confirm("Deseja realmente sair da sua conta?");

            if (!confirmar) return;

            try {

                const resposta = await fetch("/logout", {
                    method: "POST",
                    credentials: "same-origin"
                });

                if (!resposta.ok) {
                    alert("Não foi possível encerrar a sessão. Tente novamente.");
                    return;
                }

                sessionStorage.removeItem("usuarioIJOB");
                sessionStorage.removeItem("telaAtualIJOB");

                window.location.href = "login.html";

            } catch (erro) {

                console.error("Erro ao sair:", erro);
                alert("Não foi possível conectar ao servidor.");

            }

        });

    }

});

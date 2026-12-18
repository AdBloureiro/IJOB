
 // ========================================
 // CONTROLE DE INATIVIDADE DO SERVOO
 // ========================================

let temporizadorInatividadeIJOB;

const TEMPO_INATIVIDADE_IJOB = 30 * 60 * 1000;

// Reinicia a contagem de inatividade
function reiniciarTemporizadorIJOB() {

    clearTimeout(temporizadorInatividadeIJOB);

    temporizadorInatividadeIJOB = setTimeout(async () => {

        alert("Sua sessão expirou por inatividade.");

        try {

            const resposta = await fetch("/logout", {
                method: "POST",
                credentials: "same-origin"
            });

            if (!resposta.ok) {
                alert("Não foi possível confirmar o encerramento da sessão. Você será direcionado ao login.");
            }

        } catch (erro) {

            console.error("Erro ao encerrar sessão:", erro);

            alert("Não foi possível comunicar com o servidor.");

        } finally {

            sessionStorage.removeItem("usuarioIJOB");
            sessionStorage.removeItem("telaAtualIJOB");
            sessionStorage.removeItem("localizacaoServico");

            window.location.href = "login.html";

        }

    }, TEMPO_INATIVIDADE_IJOB);
}

// Atividades que reiniciam o temporizador
const eventosInatividadeIJOB = [
    "click",
    "touchstart",
    "keydown",
    "input",
    "scroll"
];

eventosInatividadeIJOB.forEach(evento => {

    document.addEventListener(evento, () => {

        if (sessionStorage.getItem("usuarioIJOB")) {
            reiniciarTemporizadorIJOB();
        }

    }, { passive: true });

});

// Inicia o controle caso já exista usuário salvo
if (sessionStorage.getItem("usuarioIJOB")) {
    reiniciarTemporizadorIJOB();
}

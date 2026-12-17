
// ========================================
// CONTROLE DE NAVEGAÇÃO DO IJOB
// ========================================

const telasIJOB = [
    "loginOverlay",
    "Cadastro_Cliente",
    "Cadastro_Profissional",
    "Pagina_do_Cliente",
    "Pagina_do_Profissional",
    "Localizacao",
    "criarservico"
];

let historicoTelasIJOB = ["loginOverlay"];
let indiceTelaIJOB = 0;

// Mostra somente a tela escolhida
function mostrarTelaIJOB(idTela) {
    telasIJOB.forEach(id => {
        const tela = document.getElementById(id);

        if (tela) {
            tela.style.display = "none";
        }
    });

    const telaEscolhida = document.getElementById(idTela);

    if (telaEscolhida) {
        telaEscolhida.style.display = "block";

        sessionStorage.setItem("telaAtualIJOB", idTela);
    }

    const login = document.getElementById("loginOverlay");

    if (login) {
        login.style.visibility = "visible";
    }
}

// Abre uma tela e registra a navegação
function navegarPara(idTela) {

    if (!document.getElementById(idTela)) {
        console.error("Tela não encontrada:", idTela);
        return;
    }

    if (historicoTelasIJOB[indiceTelaIJOB] === idTela) {
        return;
    }

    // Descarta telas que estavam à frente no histórico
    historicoTelasIJOB = historicoTelasIJOB.slice(
        0,
        indiceTelaIJOB + 1
    );

    historicoTelasIJOB.push(idTela);
    indiceTelaIJOB++;

    window.history.pushState(
        {
            ijob: true,
            indice: indiceTelaIJOB
        },
        "",
        window.location.href
    );

    mostrarTelaIJOB(idTela);
}

// Detecta o botão Voltar do celular ou navegador
window.addEventListener("popstate", function(event) {

    if (!event.state || event.state.ijob !== true) {
        return;
    }

    indiceTelaIJOB = event.state.indice;

    const telaAnterior = historicoTelasIJOB[indiceTelaIJOB];

    if (telaAnterior) {
        mostrarTelaIJOB(telaAnterior);
    }
});

// Registra a primeira tela do IJOB
window.history.replaceState(
    { ijob: true, indice: 0 },
    "",
    window.location.href
);

// Verifica a sessão e recupera a tela
document.addEventListener('DOMContentLoaded', () => {
    restaurarSessaoIJOB();
});
function voltarLogin() {

    if (
        indiceTelaIJOB > 0 &&
        historicoTelasIJOB[indiceTelaIJOB - 1] === "loginOverlay"
    ) {
        window.history.back();
    } else {
        navegarPara("loginOverlay");
    }
}
function solicitarservico() {
    navegarPara("Localizacao");
}
// ========================================
// RESTAURAR TELA APÓS ATUALIZAR A PÁGINA
// ========================================
async function restaurarSessaoIJOB() {
    document.getElementById("loginOverlay").style.visibility = "hidden";
    try {
        const resposta = await fetch('/sessao', {
            method: 'GET',
            credentials: 'same-origin'
        });

        if (!resposta.ok) {
            sessionStorage.removeItem('telaAtualIJOB');
            sessionStorage.removeItem('usuarioIJOB');

            mostrarTelaIJOB('loginOverlay');
            return;
        }

        const resultado = await resposta.json();

        if (!resultado.autenticado) {
            mostrarTelaIJOB('loginOverlay');
            return;
        }

        const usuario = resultado.usuario;
        const telaSalva = sessionStorage.getItem('telaAtualIJOB');

        let telaInicial;

        if (usuario.tipo === 'cliente') {
            const telasPermitidas = [
                'Pagina_do_Cliente',
                'Localizacao',
                'criarservico'
            ];

            telaInicial = telasPermitidas.includes(telaSalva)
                ? telaSalva
                : 'Pagina_do_Cliente';

        } else if (usuario.tipo === 'prestador') {
            telaInicial = 'Pagina_do_Profissional';

        } else {
            mostrarTelaIJOB('loginOverlay');
            return;
        }

        sessionStorage.setItem(
            'usuarioIJOB',
            JSON.stringify(usuario)
        );

// Reinicia o controle de inatividade
reiniciarTemporizadorIJOB();
        historicoTelasIJOB = [telaInicial];
        indiceTelaIJOB = 0;

        window.history.replaceState(
            { ijob: true, indice: 0 },
            '',
            window.location.href
        );

        mostrarTelaIJOB(telaInicial);

    } catch (erro) {
        console.error('Erro ao restaurar sessão:', erro);
        mostrarTelaIJOB('loginOverlay');
    }
}
// ========================================
// SAIR DA CONTA IJOB
// ========================================
async function sairIJOB() {
    try {
        const resposta = await fetch('/logout', {
            method: 'POST',
            credentials: 'same-origin'
        });

        const resultado = await resposta.json();

        if (!resposta.ok) {
            alert(resultado.mensagem || 'Erro ao encerrar sessão.');
            return;
        }

        // Limpa dados temporários do usuário
        sessionStorage.removeItem('usuarioIJOB');
        sessionStorage.removeItem('telaAtualIJOB');
        sessionStorage.removeItem('localizacaoServico');

        // Reinicia o histórico de navegação
        historicoTelasIJOB = ['loginOverlay'];
        indiceTelaIJOB = 0;

        window.history.replaceState(
            { ijob: true, indice: 0 },
            '',
            window.location.href
        );

        mostrarTelaIJOB('loginOverlay');

        // Limpa os campos de login
        document.getElementById('email').value = '';
        document.getElementById('senha').value = '';

    } catch (erro) {
        console.error('Erro ao sair:', erro);
        alert('Não foi possível comunicar com o servidor.');
    }
}
// ========================================
// CONTROLE DE INATIVIDADE DO IJOB
// ========================================

let temporizadorInatividadeIJOB;

const TEMPO_INATIVIDADE_IJOB = 30 * 60 * 1000;

// Inicia ou reinicia a contagem
function reiniciarTemporizadorIJOB() {
    clearTimeout(temporizadorInatividadeIJOB);

    temporizadorInatividadeIJOB = setTimeout(() => {
        alert('Sua sessão foi encerrada por inatividade.');

        sairIJOB();

    }, TEMPO_INATIVIDADE_IJOB);
}

// Atividades que reiniciam o temporizador
const eventosInatividadeIJOB = [
    'click',
    'touchstart',
    'keydown',
    'input',
    'scroll'
];

eventosInatividadeIJOB.forEach(evento => {
    document.addEventListener(evento, () => {

        const usuario = sessionStorage.getItem('usuarioIJOB');

        if (usuario) {
            reiniciarTemporizadorIJOB();
        }

    }, { passive: true });
});

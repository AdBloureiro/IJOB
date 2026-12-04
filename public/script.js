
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

function selecionarTipoLogin(tipo) {
    const btnCliente = document.getElementById("btnCliente");
    const btnPrestador = document.getElementById("btnPrestador");
    const texto = document.getElementById("textoTipoLogin");

    const clienteSelecionado = tipo === "cliente";

    btnCliente.classList.toggle("ativo", clienteSelecionado);
    btnPrestador.classList.toggle("ativo", !clienteSelecionado);

    btnCliente.setAttribute("aria-pressed", clienteSelecionado);
    btnPrestador.setAttribute("aria-pressed", !clienteSelecionado);

    texto.textContent = clienteSelecionado
        ? "Encontre o profissional certo para o seu serviço"
        : "Encontre ou ofereça serviços profissionais";
}
//LOGIN NO IJOB

async function login() {

    const tipo = document.getElementById("btnCliente").classList.contains("ativo")
        ? "cliente"
        : "prestador";

    const email = document.getElementById("email").value.trim();
    const senha = document.getElementById("senha").value;

    if (!email || !senha) {
        alert("Por favor, preencha todos os campos.");
        return;
    }

    try {
        const resposta = await fetch('/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                tipo: tipo,
                email: email,
                senha: senha
            })
        });

        const resultado = await resposta.json();

        if (!resposta.ok) {
            alert(resultado.mensagem || "Não foi possível realizar o login.");
            return;
        }

        // Guarda os dados básicos do usuário autenticado
        sessionStorage.setItem(
            "usuarioIJOB",
            JSON.stringify(resultado.usuario)
        );

// Inicia o controle de inatividade
reiniciarTemporizadorIJOB();
        // Limpa os campos de login
        document.getElementById("email").value = "";
        document.getElementById("senha").value = "";

        // Abre a página conforme o tipo de conta
        if (resultado.usuario.tipo === "cliente") {
    navegarPara("Pagina_do_Cliente");
} else {
    navegarPara("Pagina_do_Profissional");
}

    } catch (erro) {
        console.error("Erro no login:", erro);
        alert("Não foi possível conectar ao servidor. Tente novamente.");
    }
}

function firstlogin() {

    const clienteSelecionado =
        document.getElementById("btnCliente").classList.contains("ativo");

    if (clienteSelecionado) {
        navegarPara("Cadastro_Cliente");
    } else {
        navegarPara("Cadastro_Profissional");
    }
}
function mostrarSenha(){

    const senha = document.getElementById("senha");
    const icone = document.querySelector(".btnMostrarSenha i");
    if(senha.type === "password"){
        senha.type = "text";
        icone.classList.remove("fa-eye-slash");
        icone.classList.add("fa-eye");
    }else{
        senha.type = "password";
        icone.classList.remove("fa-eye");
        icone.classList.add("fa-eye-slash");
    }
}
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


async function cadastrarCliente() {

    const nome = document.getElementById("Nome_Cliente").value.trim();
    const email = document.getElementById("Email_Cliente").value.trim();
    const contato = document.getElementById("Contato_Cliente").value.trim();
    const senha = document.getElementById("Senha_Cliente").value;
    const confirmarSenha = document.getElementById("Confirmar_Senha_Cliente").value;

    if (!nome || !email || !contato || !senha || !confirmarSenha) {
        alert("Por favor, preencha todos os campos obrigatórios.");
        return;
    }

    if (senha !== confirmarSenha) {
        alert("As senhas não são iguais.");
        return;
    }

    if (senha.length < 8) {
        alert("A senha deve ter pelo menos 8 caracteres.");
        return;
    }

    let resposta;
    let resultado;

    // Etapa 1: comunicação com o servidor
    try {
        resposta = await fetch('/cadastrar', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                tipo: 'cliente',
                nome: nome,
                email: email,
                senha: senha,
                contato: contato
            })
        });

        resultado = await resposta.json();

    } catch (erro) {
        console.error("Erro na comunicação:", erro);
        alert("Não foi possível conectar ao servidor. Tente novamente.");
        return;
    }

    if (!resposta.ok) {
        alert(resultado.mensagem || "Não foi possível realizar o cadastro.");
        return;
    }

    // Etapa 2: cadastro confirmado
    alert("Cadastro realizado com sucesso!");

    // Etapa 3: limpar os campos
    document.getElementById("Nome_Cliente").value = "";
    document.getElementById("Email_Cliente").value = "";
    document.getElementById("Contato_Cliente").value = "";
    document.getElementById("Senha_Cliente").value = "";
    document.getElementById("Confirmar_Senha_Cliente").value = "";

    // Etapa 4: voltar para o login
    voltarLogin();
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
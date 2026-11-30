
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

        // Limpa os campos de login
        document.getElementById("email").value = "";
        document.getElementById("senha").value = "";

        // Abre a página conforme o tipo de conta
        document.getElementById("loginOverlay").style.display = "none";

        if (resultado.usuario.tipo === "cliente") {
            document.getElementById("Pagina_do_Cliente").style.display = "block";
        } else {
            document.getElementById("Pagina_do_Profissional").style.display = "block";
        }

    } catch (erro) {
        console.error("Erro no login:", erro);
        alert("Não foi possível conectar ao servidor. Tente novamente.");
    }
}

function firstlogin() {
    const tipoLogin = document.getElementById("btnCliente").classList.contains("ativo") ? "cliente" : "prestador";
    
const clienteSelecionado = document.getElementById("btnCliente").classList.contains("ativo");

    document.getElementById("loginOverlay").style.display = "none";

    if (clienteSelecionado) {
        document.getElementById("Cadastro_Cliente").style.display = "block";
    } else {
        document.getElementById("Cadastro_Profissional").style.display = "block";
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

    document.getElementById("Cadastro_Cliente").style.display = "none";
    document.getElementById("Cadastro_Profissional").style.display = "none";
    document.getElementById("Pagina_do_Cliente").style.display = "none";
    document.getElementById("Pagina_do_Profissional").style.display = "none";
    document.getElementById("Localizacao").style.display = "none";
    document.getElementById("criarservico").style.display = "none";

    document.getElementById("loginOverlay").style.display = "block";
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
function solicitarservico(){
    document.getElementById("Pagina_do_Cliente").style.display = "none";
    document.getElementById("Localizacao").style.display = "block";
}
// LOCALIZAÇÃO
function localizacao() {
    window.open("https://www.google.com/maps", "_blank");
}
//Confirmar localização
function ConfirmarLocalizacao() {
    const endereco = document.getElementById("enderecoServico");
    const link = endereco.value.trim();
    if (link === "") {
        alert("Por favor, insira o endereço(link) do serviço.");
        return;
    }
    //validação do endereço de link
    try{
        const url = new URL(link);
         const dominioValido =
            url.protocol === "https:" && (url.hostname === "google.com" || url.hostname.endsWith(".google.com") || url.hostname === "maps.app.goo.gl" || url.hostname === "goo.gl");
    if (!dominioValido) {
        alert("Por favor, insira um link válido do Google Maps.");
        return;
    }
        }
    catch (error) {
        alert("O link informado é invalido!");
    }
    //guarda localização
    window.localizacaoServico = link;
    sessionStorage.setItem("localizacaoServico", link);
    //direciona para a criação do serviço
     document.getElementById("Localizacao").style.display = "none";
    document.getElementById("criarservico").style.display = "block";

}

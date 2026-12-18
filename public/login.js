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

    const botao = document.getElementById("btnLogin");

    try {

        botao.disabled = true;
        botao.textContent = "Entrando...";

        const resposta = await fetch("/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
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

        sessionStorage.setItem(
            "usuarioIJOB",
            JSON.stringify(resultado.usuario)
        );
        reiniciarTemporizadorIJOB();

        sessionStorage.setItem("telaAtualIJOB",
            resultado.usuario.tipo === "cliente"
                ? "Pagina_do_Cliente"
                : "Pagina_do_Profissional"
        );

        document.getElementById("email").value = "";
        document.getElementById("senha").value = "";

        window.location.href = resultado.usuario.tipo === "cliente"
            ? "cliente.html"
            : "profissional.html";

    } catch (erro) {

        console.error("Erro no login:", erro);
        alert("Não foi possível conectar ao servidor. Tente novamente.");

    } finally {

        botao.disabled = false;
        botao.textContent = "Entrar";

    }
}

    function firstlogin() {

    const clienteSelecionado =
        document.getElementById("btnCliente").classList.contains("ativo");

    if (clienteSelecionado) {
        window.location.href = "cadastro_cliente.html";
    } else {
        alert("O cadastro de profissional ainda está sendo preparado.");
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

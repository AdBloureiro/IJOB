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

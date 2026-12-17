
// ========================================
// CADASTRO DE CLIENTE - SERVOO
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    const formulario = document.getElementById("formCadastroCliente");

    formulario.addEventListener("submit", async (evento) => {

        // Impede o recarregamento da página
        evento.preventDefault();

        // Captura os dados
        const nome = document.getElementById("nome_cliente").value.trim();
        const email = document.getElementById("Email_Cliente").value.trim();
        const contato = document.getElementById("Contato_Cliente").value.trim();
        const senha = document.getElementById("Senha_Cliente").value;
        const confirmarSenha = document.getElementById("Confirmar_Senha_Cliente").value;

        // Validação dos campos
        if (!nome || !email || !contato || !senha || !confirmarSenha) {
            alert("Por favor, preencha todos os campos.");
            return;
        }

        // Verifica se as senhas são iguais
        if (senha !== confirmarSenha) {
            alert("As senhas não são iguais.");
            return;
        }

        // Verifica o tamanho da senha
        if (senha.length < 8) {
            alert("A senha deve ter pelo menos 8 caracteres.");
            return;
        }

        // Botão de cadastro
        const botao = formulario.querySelector(".btn-cadastro");
        const textoOriginal = botao.innerHTML;

        botao.disabled = true;
        botao.innerHTML = "Criando conta...";

        try {

            // Envia os dados ao servidor
            const resposta = await fetch("/cadastrar", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    tipo: "cliente",
                    nome: nome,
                    email: email,
                    senha: senha,
                    contato: contato
                })
            });

            const resultado = await resposta.json();

            // Verifica se houve erro
            if (!resposta.ok) {
                alert(resultado.mensagem || "Não foi possível realizar o cadastro.");
                return;
            }

            // Cadastro concluído
            alert("Cadastro realizado com sucesso!");

            // Redireciona para o login
            window.location.href = "login.html";

        } catch (erro) {

            console.error("Erro ao cadastrar cliente:", erro);

            alert("Não foi possível conectar ao servidor. Tente novamente.");

        } finally {

            botao.disabled = false;
            botao.innerHTML = textoOriginal;

        }

    });

});

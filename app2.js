const express = require('express');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcrypt');
const multer = require('multer');
const crypto = require('crypto');
const { Pool } = require('pg');
const session = require('express-session');
const PgSession = require('connect-pg-simple')(session);

const app = express();
// Conexão com o banco de dados Neon
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

// Testa a conexão com o PostgreSQL
pool.query('SELECT NOW()')
    .then(resultado => {
        console.log('Conexão com Neon realizada com sucesso!');
        console.log('Horário do banco:', resultado.rows[0].now);
    })
    .catch(erro => {
        console.error('Erro ao conectar com Neon:', erro.message);
    });
//caminho dos arquivos
const PastaPublica = path.join(__dirname, 'public');
const PastaDados = path.join(PastaPublica, 'dados');
const ArquivoUsuarios = path.join(PastaDados, 'usuarios.json');
const ArquivoSolicitacoes = path.join(PastaDados, 'solicitacoes.json');
const PastaAnexos = path.join(PastaDados, 'anexos');
//permisão de receber dados JSON do front-end
app.use(express.json());

// ========================================
// CONFIGURAÇÃO DAS SESSÕES DO IJOB
// ========================================

// Informa ao Express que estamos atrás do proxy do Render
app.set('trust proxy', 1);

// Verifica se a chave secreta foi configurada
if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET não foi configurada no Render.');
}


// Armazena as sessões no banco Neon

app.use(session({

    // Utiliza PostgreSQL para guardar as sessões
    store: new PgSession({
        pool: pool,
        tableName: 'session',
        createTableIfMissing: true
    }),

    // Chave secreta configurada no Render
    secret: process.env.SESSION_SECRET,

    // Configurações de armazenamento
    resave: false,
    saveUninitialized: false,
    rolling: true,

    // Configurações do cookie
    name: 'ijob.sid',
    cookie: {
        httpOnly: true,
        secure: true,
        sameSite: 'lax',
        maxAge: 30 * 60 * 1000
    }
}));

 // ========================================
 // CONTROLE DE INATIVIDADE NO SERVIDOR
 // ========================================

const TEMPO_INATIVIDADE_SERVIDOR = 30 * 60 * 1000;

app.use((req, res, next) => {

    if (!req.session || !req.session.usuario) {
        return next();
    }

    const agora = Date.now();
    const ultimaAtividade = req.session.ultimaAtividade;

    // Verifica se a sessão ficou inativa por 30 minutos
    if (
        ultimaAtividade &&
        agora - ultimaAtividade >= TEMPO_INATIVIDADE_SERVIDOR
    ) {

        return req.session.destroy((erro) => {

            if (erro) {
                console.error('Erro ao expirar sessão:', erro);
            }

            res.clearCookie('ijob.sid', {
                httpOnly: true,
                secure: true,
                sameSite: 'lax'
            });

            return res.status(401).json({
                autenticado: false,
                mensagem: 'Sessão expirada por inatividade.'
            });

        });

    }

    // Registra a última atividade
    req.session.ultimaAtividade = agora;

    next();
});


//bloqueio do acesso publico a pasta dados
app.use('/dados', (req, res, next) => {
  res.sendStatus(404);
});


// A linha abaixo faz a mágica: ela entrega o HTML, CSS e JS da pasta 'public'
app.use(express.static(PastaPublica));
// Garante que a pasta de anexos exista
if (!fs.existsSync(PastaAnexos)) {
    fs.mkdirSync(PastaAnexos, { recursive: true });
}
// Garante que o arquivo de solicitações exista
if (!fs.existsSync(ArquivoSolicitacoes)) {
    fs.writeFileSync(ArquivoSolicitacoes, '[]', 'utf8');
}
//garantia que exista a usuarios.json
if (!fs.existsSync(PastaDados)) {
  fs.mkdirSync(PastaDados,{recursive: true});
}
if (!fs.existsSync(ArquivoUsuarios)) {
    fs.writeFileSync(ArquivoUsuarios, '[]', 'utf8');
}
// Lê os usuários cadastrados
function lerUsuarios() {
    return JSON.parse(fs.readFileSync(ArquivoUsuarios, 'utf8'));
}
// Salva os usuários no JSON
function salvarUsuarios(usuarios) {
    fs.writeFileSync(
        ArquivoUsuarios,
        JSON.stringify(usuarios, null, 2),
        'utf8'
    );
}
// Configuração dos arquivos enviados pelos clientes
const armazenamento = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, PastaAnexos);
    },
    filename: (req, file, cb) => {
        const extensao = path.extname(file.originalname);
        cb(null, crypto.randomUUID() + extensao);
    }
});
const upload = multer({
    storage: armazenamento,
    limits: {
        fileSize: 20 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        const permitido =
            file.mimetype.startsWith('image/') ||
            file.mimetype.startsWith('video/');
        if (permitido) {
            cb(null, true);
        } else {
            cb(new Error('Envie somente fotos ou vídeos.'));
        }
    }
});
// Lê as solicitações
function lerSolicitacoes() {
    return JSON.parse(
        fs.readFileSync(ArquivoSolicitacoes, 'utf8')
    );
}

// Salva as solicitações
function salvarSolicitacoes(solicitacoes) {
    fs.writeFileSync(
        ArquivoSolicitacoes,
        JSON.stringify(solicitacoes, null, 2),
        'utf8'
    );
}


// Cadastro de cliente ou profissional
app.post('/cadastrar', async (req, res) => {
    try {
        const {
            tipo,
            nome,
            email,
            senha,
            documento,
            contato,
            servico
        } = req.body;

        // Validação dos campos obrigatórios
        if (
            !['cliente', 'prestador'].includes(tipo) ||
            typeof nome !== 'string' ||
            !nome.trim() ||
           typeof email !== 'string' ||
            !email.trim() ||
            typeof contato !== 'string' ||
            !contato.trim() ||
            typeof senha !== 'string' ||
            !senha
            ) {
            return res.status(400).json({
                mensagem: 'Preencha os campos obrigatórios.'
            });
        }

        // Validação do serviço do profissional
        if (
            tipo === 'prestador' &&
            (typeof servico !== 'string' || !servico.trim())
        ) {
            return res.status(400).json({
                mensagem: 'Informe o serviço oferecido.'
            });
        }

        // Validação da senha
        if (senha.length < 8) {
            return res.status(400).json({
                mensagem: 'A senha deve ter pelo menos 8 caracteres.'
            });
        }

        // Normaliza o e-mail
        const emailNormalizado = email.trim().toLowerCase();

        // Criptografa a senha com bcrypt
        const senhaHash = await bcrypt.hash(senha, 12);

        // Trata os campos opcionais
        const documentoNormalizado =
            typeof documento === 'string' && documento.trim()
                ? documento.trim()
                : null;

        const contatoNormalizado =
            typeof contato === 'string' && contato.trim()
                ? contato.trim()
                : null;

        // Salva o usuário diretamente no Neon
        const resultado = await pool.query(
            `INSERT INTO usuarios
            (tipo, nome, email, senha, documento, contato, servico)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING id`,
            [
                tipo,
                nome.trim(),
                emailNormalizado,
                senhaHash,
                documentoNormalizado,
                contatoNormalizado,
                tipo === 'prestador' ? servico.trim() : null
            ]
        );

        return res.status(201).json({
            mensagem: 'Cadastro realizado com sucesso!',
            id: resultado.rows[0].id
        });

    } catch (erro) {
        console.error('Erro ao cadastrar:', erro);

        // Verifica se o e-mail já existe
        if (erro.code === '23505') {
            return res.status(409).json({
                mensagem: 'Este e-mail já está cadastrado.'
            });
        }

        return res.status(500).json({
            mensagem: 'Não foi possível concluir o cadastro.'
        });
    }
});

// Validação do login pelo banco Neon
app.post('/login', async (req, res) => {
    try {
        const { tipo, email, senha } = req.body;

        // Verifica os campos obrigatórios
        if (
            !['cliente', 'prestador'].includes(tipo) ||
            typeof email !== 'string' ||
            !email.trim() ||
            typeof senha !== 'string' ||
            !senha
        ) {
            return res.status(400).json({
                mensagem: 'Informe o tipo de conta, e-mail e senha.'
            });
        }

        // Normaliza o e-mail
        const emailNormalizado = email.trim().toLowerCase();

        // Procura o usuário no Neon
        const resultado = await pool.query(
            `SELECT id, tipo, nome, email, senha
             FROM usuarios
             WHERE email = $1 AND tipo = $2`,
            [emailNormalizado, tipo]
        );

        const usuario = resultado.rows[0];

        // Verifica se a conta existe
        if (!usuario) {
            return res.status(401).json({
                mensagem: 'E-mail ou senha inválidos.'
            });
        }

        // Compara a senha digitada com o hash salvo no banco
        const senhaValida = await bcrypt.compare(
            senha,
            usuario.senha
        );

        if (!senhaValida) {
            return res.status(401).json({
                mensagem: 'E-mail ou senha inválidos.'
            });
        }

        
// Login validado: cria uma nova sessão
req.session.regenerate((erroSessao) => {

    if (erroSessao) {
        console.error('Erro ao criar sessão:', erroSessao);

        return res.status(500).json({
            mensagem: 'Não foi possível iniciar sua sessão.'
        });
    }

    // Guarda os dados básicos do usuário na sessão do servidor
    req.session.usuario = {
        id: usuario.id,
        tipo: usuario.tipo,
        nome: usuario.nome,
        email: usuario.email,
        req.session.ultimaAtividade = Date.now();
    };

    // Salva a sessão no Neon antes de responder
    req.session.save((erroSalvar) => {

        if (erroSalvar) {
            console.error('Erro ao salvar sessão:', erroSalvar);

            return res.status(500).json({
                mensagem: 'Não foi possível salvar sua sessão.'
            });
        }

        return res.status(200).json({
            mensagem: 'Login validado com sucesso!',
            usuario: {
                id: usuario.id,
                tipo: usuario.tipo,
                nome: usuario.nome,
                email: usuario.email
            }
        });
    });
});


    } catch (erro) {
        console.error('Erro no login:', erro);

        return res.status(500).json({
            mensagem: 'Não foi possível realizar o login.'
        });
    }
});

// ========================================
// VERIFICAR SESSÃO DO USUÁRIO
// ========================================
app.get('/sessao', (req, res) => {
    if (!req.session || !req.session.usuario) {
        return res.status(401).json({
            autenticado: false,
            mensagem: 'Nenhuma sessão ativa.'
        });
    }

    return res.status(200).json({
        autenticado: true,
        usuario: req.session.usuario
    });
});
// ========================================
// ENCERRAR SESSÃO DO USUÁRIO
// ========================================
app.post('/logout', (req, res) => {
    req.session.destroy((erro) => {
        if (erro) {
            console.error('Erro ao encerrar sessão:', erro);

            return res.status(500).json({
                mensagem: 'Não foi possível encerrar a sessão.'
            });
        }

        res.clearCookie('ijob.sid', {
            httpOnly: true,
            secure: true,
            sameSite: 'lax'
        });

        return res.status(200).json({
            mensagem: 'Sessão encerrada com sucesso!'
        });
    });
});
// Recebe uma nova solicitação de serviço
app.post('/solicitacoes', (req, res, next) => {
    upload.array('anexos', 5)(req, res, (erro) => {
        if (erro) {
            return res.status(400).json({
                mensagem: erro.message
            });
        }
        next();
    });
}, (req, res) => {
    try {
     const {
            clienteId,
            servico,
            descricao,
            localizacao
        } = req.body;
        // Verifica os campos obrigatórios
        if (
            !clienteId ||
            !servico?.trim() ||
            !descricao?.trim() ||
            !localizacao?.trim()
        ) {
            return res.status(400).json({
                mensagem: 'Preencha todos os campos da solicitação.'
            });
        }
        // Verifica se o cliente está cadastrado
        const usuarios = lerUsuarios();
        const cliente = usuarios.find(
            usuario =>
                usuario.id === clienteId &&
                usuario.tipo === 'cliente'
        );
        if (!cliente) {
            return res.status(401).json({
                mensagem: 'Cliente não identificado.'
            });
        }
        const solicitacoes = lerSolicitacoes();
        // Dados da nova solicitação
        const novaSolicitacao = {
            id: crypto.randomUUID(),
            clienteId: cliente.id,
            nomeCliente: cliente.nome,
            servico: servico.trim(),
            descricao: descricao.trim(),
            localizacao: localizacao.trim(),
            anexos: (req.files || []).map(arquivo => ({
                nomeOriginal: arquivo.originalname,
                nomeArquivo: arquivo.filename,
                tipo: arquivo.mimetype,
                tamanho: arquivo.size
            })),
            status: 'aberta',
            criadaEm: new Date().toISOString()
        };
        solicitacoes.push(novaSolicitacao);
        salvarSolicitacoes(solicitacoes);
        return res.status(201).json({
            mensagem: 'Solicitação enviada com sucesso!',
            id: novaSolicitacao.id
        });

    } catch (erro) {
        console.error('Erro ao salvar solicitação:', erro);
        return res.status(500).json({
            mensagem: 'Não foi possível enviar a solicitação.'
        });
    }
});
const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
  console.log("IJOB está online!");
  console.log(`Servidor iniciado na porta ${PORT}`);
});

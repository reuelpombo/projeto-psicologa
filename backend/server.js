// ======================================================
// 1. IMPORTAÇÃO DAS DEPENDÊNCIAS
// ======================================================

const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");

dotenv.config({
    path: path.join(__dirname, ".env")
});

// ======================================================
// 2. CONFIGURAÇÕES
// ======================================================

const app = express();

const PORT = Number(process.env.PORT || 3000);

const PSICOLOGO_ID = Number(
    process.env.PSICOLOGO_ID
);

const JWT_SECRET = process.env.JWT_SECRET;

const JWT_EXPIRES_IN =
    process.env.JWT_EXPIRES_IN || "1h";

const PRODUCAO =
    process.env.NODE_ENV === "production";

const COOKIE_NAME = "psicologa_token";

const JWT_ISSUER = "psicologa-api";
const JWT_AUDIENCE = "psicologa-admin";

app.disable("x-powered-by");

// ======================================================
// 3. SEGURANÇA E MIDDLEWARES
// ======================================================

app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'"],
            scriptSrcAttr: ["'none'"],
            styleSrc: [
                "'self'",
                "'unsafe-inline'",
                "https://fonts.googleapis.com"
            ],
            fontSrc: [
                "'self'",
                "https://fonts.gstatic.com"
            ],
            imgSrc: ["'self'", "data:"],
            connectSrc: ["'self'"],
            objectSrc: ["'none'"],
            frameAncestors: ["'none'"],
            baseUri: ["'self'"],
            formAction: ["'self'"],
            upgradeInsecureRequests: PRODUCAO ? [] : null
        }
    }
}));

const origensPermitidas = new Set(
    PRODUCAO
        ? [process.env.APP_ORIGIN].filter(Boolean)
        : [
            `http://127.0.0.1:${PORT}`,
            `http://localhost:${PORT}`
        ]
);

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || origensPermitidas.has(origin)) {
            return callback(null, true);
        }

        return callback(
            new Error("Origem não autorizada pelo CORS")
        );
    },

    credentials: true,

    methods: [
        "GET",
        "POST",
        "PATCH",
        "DELETE",
        "OPTIONS"
    ],

    allowedHeaders: [
        "Content-Type"
    ]
}));

app.use(express.json({
    limit: "10kb"
}));

app.use(cookieParser());

app.use("/api", (req, res, next) => {

    const metodosProtegidos = [
        "POST",
        "PATCH",
        "PUT",
        "DELETE"
    ];

    if (!metodosProtegidos.includes(req.method)) {
        return next();
    }

    const origin = req.get("Origin");

    const rotaPublica =
        req.method === "POST" &&
        req.path === "/agendamentos";

    if (origin && !origensPermitidas.has(origin)) {
        return res.status(403).json({
            sucesso: false,
            mensagem: "Origem nao autorizada."
        });
    }

    if (!rotaPublica && !origin) {
        return res.status(403).json({
            sucesso: false,
            mensagem: "Origem obrigatoria."
        });
    }

    next();
});

// ======================================================
// 4. LIMITADORES DE REQUISIÇÕES
// ======================================================

const limiteLogin = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,

    message: {
        sucesso: false,
        mensagem:
            "Muitas tentativas. Aguarde 15 minutos."
    }
});

const limiteAgendamento = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,

    message: {
        sucesso: false,
        mensagem:
            "Muitas solicitações. Tente novamente mais tarde."
    }
});

// ======================================================
// 5. CONEXÃO COM O MYSQL
// ======================================================

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,

    charset: "utf8mb4"
});

// ======================================================
// 6. CONFIGURAÇÕES DO COOKIE
// ======================================================

const cookieOptions = {
    httpOnly: true,
    secure: PRODUCAO,
    sameSite: "strict",
    path: "/api"
};

// ======================================================
// 7. MIDDLEWARE DE AUTENTICAÇÃO
// ======================================================

function autenticar(req, res, next) {

    const token = req.cookies[COOKIE_NAME];

    if (!token) {
        return res.status(401).json({
            sucesso: false,
            mensagem: "Acesso não autorizado."
        });
    }

    try {

        const dados = jwt.verify(
            token,
            JWT_SECRET,
            {
                algorithms: ["HS256"],
                issuer: JWT_ISSUER,
                audience: JWT_AUDIENCE
            }
        );

        const id = Number(dados.sub || dados.id_psicologo);

        if (!Number.isInteger(id) || id <= 0) {
            throw new Error("Identificador inválido");
        }

        req.psicologo = {
            id_psicologo: id
        };

        next();

    } catch (erro) {

        res.clearCookie(
            COOKIE_NAME,
            cookieOptions
        );

        return res.status(401).json({
            sucesso: false,
            mensagem:
                "Sessão inválida ou expirada."
        });
    }
}

app.use(
    ["/api/auth", "/api/dashboard"],
    (req, res, next) => {
        res.set("Cache-Control", "no-store");
        next();
    }
);

// ======================================================
// 8. ROTA DE TESTE DA API
// ======================================================

app.get("/api/health", async (req, res) => {

    try {

        await pool.query("SELECT 1");

        res.json({
            sucesso: true,
            mensagem: "API e MySQL conectados!"
        });

    } catch (erro) {

        res.status(503).json({
            sucesso: false,
            mensagem: "Banco de dados indisponível."
        });
    }
});

// ======================================================
// 9. AGENDAMENTO PÚBLICO
// ======================================================

app.post(
    "/api/agendamentos",
    limiteAgendamento,
    async (req, res) => {

        try {

            const {
                nome,
                whatsapp,
                modalidade,
                turno
            } = req.body || {};

            if (
                typeof nome !== "string" ||
                nome.trim().length < 3 ||
                nome.trim().length > 150 ||
                !/^[\p{L}\p{M}][\p{L}\p{M} .'\u2019-]*$/u.test(nome.trim())
            ) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: "Informe um nome válido."
                });
            }

            const telefone = String(
                whatsapp || ""
            ).replace(/\D/g, "");

            if (!/^\d{10,13}$/.test(telefone)) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: "Informe um WhatsApp válido."
                });
            }

            if (
                !["online", "presencial"]
                    .includes(modalidade)
            ) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: "Modalidade inválida."
                });
            }

            if (
                !["manha", "tarde", "noite"]
                    .includes(turno)
            ) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: "Turno inválido."
                });
            }

            const [resultado] = await pool.execute(
                `
                INSERT INTO solicitacao_agendamento
                (
                    id_psicologo,
                    nome,
                    whatsapp,
                    modalidade,
                    turno,
                    status
                )
                VALUES (?, ?, ?, ?, ?, 'pendente')
                `,
                [
                    PSICOLOGO_ID,
                    nome.trim(),
                    telefone,
                    modalidade,
                    turno
                ]
            );

            return res.status(201).json({
                sucesso: true,
                mensagem:
                    "Solicitação enviada com sucesso!",
                id_solicitacao:
                    resultado.insertId
            });

        } catch (erro) {

            console.error(
                "Erro no agendamento:",
                erro.code || erro.name
            );

            return res.status(500).json({
                sucesso: false,
                mensagem:
                    "Erro ao registrar solicitação."
            });
        }
    }
);

// ======================================================
// 10. LOGIN DA PSICÓLOGA
// ======================================================

app.post(
    "/api/auth/login",
    limiteLogin,
    async (req, res) => {

        try {

            const { email, senha } = req.body || {};

            if (
                typeof email !== "string" ||
                typeof senha !== "string" ||
                !email.trim() ||
                !senha ||
                email.length > 150 ||
                Buffer.byteLength(senha, "utf8") > 72
            ) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem:
                        "Informe e-mail e senha válidos."
                });
            }

            const [linhas] = await pool.execute(
                `
                SELECT
                    id_psicologo,
                    nome,
                    email,
                    senha_hash
                FROM psicologo
                WHERE email = ?
                LIMIT 1
                `,
                [email.trim().toLowerCase()]
            );

            if (linhas.length === 0) {
                return res.status(401).json({
                    sucesso: false,
                    mensagem: "E-mail ou senha incorretos."
                });
            }

            const psicologo = linhas[0];

            const senhaCorreta = await bcrypt.compare(
                senha,
                psicologo.senha_hash
            );

            if (!senhaCorreta) {
                return res.status(401).json({
                    sucesso: false,
                    mensagem: "E-mail ou senha incorretos."
                });
            }

            const token = jwt.sign(
                {},
                JWT_SECRET,
                {
                    algorithm: "HS256",
                    expiresIn: JWT_EXPIRES_IN,
                    issuer: JWT_ISSUER,
                    audience: JWT_AUDIENCE,
                    subject: String(
                        psicologo.id_psicologo
                    )
                }
            );

            res.cookie(
                COOKIE_NAME,
                token,
                cookieOptions
            );

            return res.json({
                sucesso: true,
                mensagem: "Login realizado com sucesso!",

                psicologo: {
                    id_psicologo:
                        psicologo.id_psicologo,

                    nome: psicologo.nome,

                    email: psicologo.email
                }
            });

        } catch (erro) {

            console.error(
                "Erro no login:",
                erro.code || erro.name
            );

            return res.status(500).json({
                sucesso: false,
                mensagem: "Erro interno no servidor."
            });
        }
    }
);

// ======================================================
// 11. VERIFICAR SESSÃO
// ======================================================

app.get(
    "/api/auth/me",
    autenticar,
    async (req, res) => {

        try {

            const [linhas] = await pool.execute(
                `
                SELECT
                    id_psicologo,
                    nome,
                    email,
                    crp
                FROM psicologo
                WHERE id_psicologo = ?
                LIMIT 1
                `,
                [req.psicologo.id_psicologo]
            );

            if (linhas.length === 0) {
                return res.status(401).json({
                    sucesso: false,
                    mensagem: "Sessão inválida."
                });
            }

            return res.json({
                sucesso: true,
                psicologo: linhas[0]
            });

        } catch (erro) {

            return res.status(500).json({
                sucesso: false,
                mensagem: "Erro ao verificar sessão."
            });
        }
    }
);

// ======================================================
// 12. LOGOUT
// ======================================================

app.post("/api/auth/logout", (req, res) => {

    res.clearCookie(
        COOKIE_NAME,
        cookieOptions
    );

    return res.json({
        sucesso: true,
        mensagem: "Sessão encerrada."
    });
});

// ======================================================
// 13. LISTAR SOLICITAÇÕES DE AGENDAMENTO
// ======================================================

app.get(
    "/api/dashboard/agendamentos",
    autenticar,
    async (req, res) => {

        try {

            const [linhas] = await pool.execute(
                `
                SELECT
                    id_solicitacao,
                    nome,
                    whatsapp,
                    modalidade,
                    turno,
                    status,
                    criado_em,
                    atualizado_em
                FROM solicitacao_agendamento
                WHERE id_psicologo = ?
                ORDER BY criado_em DESC
                `,
                [req.psicologo.id_psicologo]
            );

            return res.json({
                sucesso: true,
                agendamentos: linhas
            });

        } catch (erro) {

            return res.status(500).json({
                sucesso: false,
                mensagem:
                    "Erro ao buscar agendamentos."
            });
        }
    }
);

// ======================================================
// 14. ATUALIZAR STATUS DA SOLICITAÇÃO
// ======================================================

app.patch(
    "/api/dashboard/agendamentos/:id/status",
    autenticar,
    async (req, res) => {

        try {

            const id = Number(req.params.id);

            const { status } = req.body || {};

            const statusPermitidos = [
                "pendente",
                "contatada",
                "agendada",
                "recusada",
                "cancelada"
            ];

            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: "ID inválido."
                });
            }

            if (!statusPermitidos.includes(status)) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: "Status inválido."
                });
            }

            const [resultado] = await pool.execute(
                `
                UPDATE solicitacao_agendamento
                SET status = ?
                WHERE id_solicitacao = ?
                AND id_psicologo = ?
                `,
                [
                    status,
                    id,
                    req.psicologo.id_psicologo
                ]
            );

            if (resultado.affectedRows === 0) {
                return res.status(404).json({
                    sucesso: false,
                    mensagem:
                        "Solicitação não encontrada."
                });
            }

            return res.json({
                sucesso: true,
                mensagem:
                    "Status atualizado com sucesso."
            });

        } catch (erro) {

            return res.status(500).json({
                sucesso: false,
                mensagem: "Erro ao atualizar status."
            });
        }
    }
);

// ======================================================
// 15. RESUMO DO DASHBOARD
// ======================================================

app.get(
    "/api/dashboard/resumo",
    autenticar,
    async (req, res) => {

        try {

            const id = req.psicologo.id_psicologo;

            const [solicitacoes] = await pool.execute(
                `
                SELECT COUNT(*) AS total
                FROM solicitacao_agendamento
                WHERE id_psicologo = ?
                `,
                [id]
            );

            const [pendentes] = await pool.execute(
                `
                SELECT COUNT(*) AS total
                FROM solicitacao_agendamento
                WHERE id_psicologo = ?
                AND status = 'pendente'
                `,
                [id]
            );

            const [pacientes] = await pool.execute(
                `
                SELECT COUNT(*) AS total
                FROM paciente
                WHERE id_psicologo = ?
                `,
                [id]
            );

            const [consultas] = await pool.execute(
                `
                SELECT COUNT(*) AS total
                FROM consulta
                WHERE id_psicologo = ?
                AND status = 'agendada'
                AND data_consulta >= NOW()
                `,
                [id]
            );

            return res.json({
                sucesso: true,

                resumo: {
                    solicitacoes:
                        solicitacoes[0].total,

                    pendentes:
                        pendentes[0].total,

                    pacientes:
                        pacientes[0].total,

                    consultas:
                        consultas[0].total
                }
            });

        } catch (erro) {

            return res.status(500).json({
                sucesso: false,
                mensagem:
                    "Erro ao carregar dashboard."
            });
        }
    }
);

// ======================================================
// 15B. MÓDULO DE PACIENTES (CRUD DEMONSTRATIVO)
// ======================================================

app.get(
    "/api/dashboard/pacientes",
    autenticar,
    async (req, res) => {
        try {
            const [linhas] = await pool.execute(
                `
                SELECT
                    id_paciente,
                    nome_completo,
                    data_nascimento,
                    telefone,
                    email,
                    cpf,
                    relato_inicial,
                    data_inicio,
                    criado_em
                FROM paciente
                WHERE id_psicologo = ?
                ORDER BY criado_em DESC
                `,
                [req.psicologo.id_psicologo]
            );

            return res.json({
                sucesso: true,
                pacientes: linhas
            });
        } catch (erro) {
            return res.status(500).json({
                sucesso: false,
                mensagem: "Erro ao listar pacientes."
            });
        }
    }
);

app.post(
    "/api/dashboard/pacientes",
    autenticar,
    async (req, res) => {
        try {
            const {
                nome_completo,
                data_nascimento,
                telefone,
                email,
                cpf,
                relato_inicial,
                data_inicio
            } = req.body || {};

            if (
                typeof nome_completo !== "string" ||
                nome_completo.trim().length < 3 ||
                nome_completo.trim().length > 150
            ) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: "Informe o nome fictício do paciente (mínimo 3 caracteres)."
                });
            }

            if (!data_nascimento || !/^\d{4}-\d{2}-\d{2}$/.test(data_nascimento)) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: "Informe uma data de nascimento válida."
                });
            }

            const telefoneLimpo = String(telefone || "").replace(/\D/g, "");
            if (!/^\d{10,13}$/.test(telefoneLimpo)) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: "Informe um telefone fictício válido (10 a 13 dígitos)."
                });
            }

            const inicioValido =
                data_inicio && /^\d{4}-\d{2}-\d{2}$/.test(data_inicio)
                    ? data_inicio
                    : new Date().toISOString().slice(0, 10);

            const emailLimpo =
                typeof email === "string" && email.trim()
                    ? email.trim().toLowerCase().slice(0, 150)
                    : null;

            const cpfLimpo =
                typeof cpf === "string" && cpf.replace(/\D/g, "").length === 11
                    ? cpf.replace(/\D/g, "")
                    : null;

            const relatoLimpo =
                typeof relato_inicial === "string" && relato_inicial.trim()
                    ? relato_inicial.trim()
                    : null;

            const [resultado] = await pool.execute(
                `
                INSERT INTO paciente
                (
                    id_psicologo,
                    nome_completo,
                    data_nascimento,
                    telefone,
                    email,
                    cpf,
                    relato_inicial,
                    data_inicio
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                `,
                [
                    req.psicologo.id_psicologo,
                    nome_completo.trim(),
                    data_nascimento,
                    telefoneLimpo,
                    emailLimpo,
                    cpfLimpo,
                    relatoLimpo,
                    inicioValido
                ]
            );

            return res.status(201).json({
                sucesso: true,
                mensagem: "Paciente demonstrativo cadastrado com sucesso!",
                id_paciente: resultado.insertId
            });
        } catch (erro) {
            if (erro.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    sucesso: false,
                    mensagem: "Já existe um paciente com este CPF fictício."
                });
            }

            console.error("Erro ao cadastrar paciente:", erro.code || erro.name);
            return res.status(500).json({
                sucesso: false,
                mensagem: "Erro ao cadastrar paciente."
            });
        }
    }
);

app.delete(
    "/api/dashboard/pacientes/:id",
    autenticar,
    async (req, res) => {
        try {
            const id = Number(req.params.id);

            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: "ID de paciente inválido."
                });
            }

            const [resultado] = await pool.execute(
                `
                DELETE FROM paciente
                WHERE id_paciente = ?
                AND id_psicologo = ?
                `,
                [id, req.psicologo.id_psicologo]
            );

            if (resultado.affectedRows === 0) {
                return res.status(404).json({
                    sucesso: false,
                    mensagem: "Paciente não encontrado."
                });
            }

            return res.json({
                sucesso: true,
                mensagem: "Registro de paciente removido."
            });
        } catch (erro) {
            if (erro.code === "ER_ROW_IS_REFERENCED_2") {
                return res.status(409).json({
                    sucesso: false,
                    mensagem: "Não é possível excluir: paciente possui consultas ou evoluções vinculadas."
                });
            }

            return res.status(500).json({
                sucesso: false,
                mensagem: "Erro ao remover paciente."
            });
        }
    }
);

// ======================================================
// 16. DISTRIBUIÇÃO DOS ARQUIVOS ESTÁTICOS
// ======================================================

app.use(
    "/admin",
    express.static(
        path.join(__dirname, "../admin"),
        {
            dotfiles: "deny",
            index: "index.html"
        }
    )
);

app.use(
    express.static(
        path.join(__dirname, "../public"),
        {
            dotfiles: "deny",
            index: "index.html"
        }
    )
);

// ======================================================
// 17. ROTA NÃO ENCONTRADA
// ======================================================

app.use((req, res) => {

    return res.status(404).json({
        sucesso: false,
        mensagem: "Rota não encontrada."
    });
});

// ======================================================
// 18. TRATAMENTO GLOBAL DE ERROS
// ======================================================

app.use((erro, req, res, next) => {

    if (res.headersSent) {
        return next(erro);
    }

    console.error(
        "Erro na API:",
        erro.code || erro.name
    );

    if (erro.type === "entity.parse.failed") {
        return res.status(400).json({
            sucesso: false,
            mensagem: "JSON inválido."
        });
    }

    if (erro.type === "entity.too.large") {
        return res.status(413).json({
            sucesso: false,
            mensagem: "Requisição muito grande."
        });
    }

    if (
        erro.message ===
        "Origem não autorizada pelo CORS"
    ) {
        return res.status(403).json({
            sucesso: false,
            mensagem: "Origem não autorizada."
        });
    }

    return res.status(500).json({
        sucesso: false,
        mensagem: "Erro interno no servidor."
    });
});

// ======================================================
// 19. INICIALIZAÇÃO DO SERVIDOR
// ======================================================

async function iniciarServidor() {

    try {

        if (
            !JWT_SECRET ||
            JWT_SECRET.length < 64
        ) {
            throw new Error(
                "Configure uma JWT_SECRET segura no .env"
            );
        }

        if (PRODUCAO && !process.env.APP_ORIGIN) {
            throw new Error(
                "Configure APP_ORIGIN em produção."
            );
        }

        if (
            !Number.isInteger(PSICOLOGO_ID) ||
            PSICOLOGO_ID <= 0
        ) {
            throw new Error(
                "PSICOLOGO_ID inválido no .env"
            );
        }

        await pool.query("SELECT 1");

        const [linhas] = await pool.execute(
            `
            SELECT id_psicologo
            FROM psicologo
            WHERE id_psicologo = ?
            `,
            [PSICOLOGO_ID]
        );

        if (linhas.length === 0) {
            throw new Error(
                "Psicólogo não encontrado no banco."
            );
        }

        app.listen(
            PORT,
            "127.0.0.1",
            () => {

                console.log(
                    "=================================="
                );

                console.log(
                    "MySQL conectado com sucesso!"
                );

                console.log(
                    "Servidor iniciado com sucesso!"
                );

                console.log(
                    `API: http://127.0.0.1:${PORT}`
                );

                console.log(
                    "Autenticação JWT habilitada!"
                );

                console.log(
                    "=================================="
                );
            }
        );

    } catch (erro) {

        console.error(
            "Erro ao iniciar servidor:",
            erro.message
        );

        process.exit(1);
    }
}

iniciarServidor();
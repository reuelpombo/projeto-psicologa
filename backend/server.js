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

function validarDadosPaciente(corpo) {
    const {
        nome_completo,
        data_nascimento,
        telefone,
        email,
        cpf,
        relato_inicial,
        data_inicio
    } = corpo || {};

    if (
        typeof nome_completo !== "string" ||
        nome_completo.trim().length < 3 ||
        nome_completo.trim().length > 150
    ) {
        return {
            erro: "Informe o nome fictício do paciente (mínimo 3 caracteres)."
        };
    }

    if (!data_nascimento || !/^\d{4}-\d{2}-\d{2}$/.test(data_nascimento)) {
        return {
            erro: "Informe uma data de nascimento válida."
        };
    }

    const telefoneLimpo = String(telefone || "").replace(/\D/g, "");
    if (!/^\d{10,13}$/.test(telefoneLimpo)) {
        return {
            erro: "Informe um telefone fictício válido (10 a 13 dígitos)."
        };
    }

    const inicioValido =
        data_inicio && /^\d{4}-\d{2}-\d{2}$/.test(data_inicio)
            ? data_inicio
            : new Date().toISOString().slice(0, 10);

    const emailLimpo =
        typeof email === "string" && email.trim()
            ? email.trim().toLowerCase().slice(0, 150)
            : null;

    const cpfDigitos = typeof cpf === "string" ? cpf.replace(/\D/g, "") : "";
    if (cpfDigitos && cpfDigitos.length !== 11) {
        return {
            erro: "Informe um CPF fictício com 11 dígitos ou deixe em branco."
        };
    }

    const cpfLimpo = cpfDigitos.length === 11 ? cpfDigitos : null;

    const relatoLimpo =
        typeof relato_inicial === "string" && relato_inicial.trim()
            ? relato_inicial.trim()
            : null;

    return {
        dados: {
            nome_completo: nome_completo.trim(),
            data_nascimento,
            telefone: telefoneLimpo,
            email: emailLimpo,
            cpf: cpfLimpo,
            relato_inicial: relatoLimpo,
            data_inicio: inicioValido
        }
    };
}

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
            const validacao = validarDadosPaciente(req.body);
            if (validacao.erro) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: validacao.erro
                });
            }

            const p = validacao.dados;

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
                    p.nome_completo,
                    p.data_nascimento,
                    p.telefone,
                    p.email,
                    p.cpf,
                    p.relato_inicial,
                    p.data_inicio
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

app.patch(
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

            const validacao = validarDadosPaciente(req.body);
            if (validacao.erro) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: validacao.erro
                });
            }

            const p = validacao.dados;

            const [resultado] = await pool.execute(
                `
                UPDATE paciente
                SET
                    nome_completo = ?,
                    data_nascimento = ?,
                    telefone = ?,
                    email = ?,
                    cpf = ?,
                    relato_inicial = ?,
                    data_inicio = ?
                WHERE id_paciente = ?
                AND id_psicologo = ?
                `,
                [
                    p.nome_completo,
                    p.data_nascimento,
                    p.telefone,
                    p.email,
                    p.cpf,
                    p.relato_inicial,
                    p.data_inicio,
                    id,
                    req.psicologo.id_psicologo
                ]
            );

            if (resultado.affectedRows === 0) {
                return res.status(404).json({
                    sucesso: false,
                    mensagem: "Paciente não encontrado."
                });
            }

            return res.json({
                sucesso: true,
                mensagem: "Paciente demonstrativo atualizado com sucesso!"
            });
        } catch (erro) {
            if (erro.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    sucesso: false,
                    mensagem: "Já existe outro paciente com este CPF fictício."
                });
            }

            console.error("Erro ao atualizar paciente:", erro.code || erro.name);
            return res.status(500).json({
                sucesso: false,
                mensagem: "Erro ao atualizar paciente."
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
// 15.1 AGENDA DE CONSULTAS (acesso autenticado)
// ======================================================

const estadosConsulta = ["agendada", "compareceu", "faltou", "cancelada"];
const rotaConsulta = "/api/dashboard/consultas";

app.get(rotaConsulta, autenticar, async (req, res) => {
    try {
        const [consultas] = await pool.execute(`
            SELECT c.id_consulta, c.id_paciente, p.nome_completo,
                   DATE_FORMAT(c.data_consulta, '%Y-%m-%dT%H:%i') AS data_consulta,
                   c.status, c.observacoes
            FROM consulta c JOIN paciente p ON p.id_paciente = c.id_paciente
                AND p.id_psicologo = c.id_psicologo
            WHERE c.id_psicologo = ? ORDER BY c.data_consulta`, [req.psicologo.id_psicologo]);
        res.json({ sucesso: true, consultas });
    } catch (erro) { erroConsulta(res, erro); }
});

function erroConsulta(res, erro) {
    console.error("Erro na agenda:", erro.code || erro.name);
    if (erro.code === "ER_DUP_ENTRY") return res.status(409).json({ sucesso: false, mensagem: "Horário já registrado, inclusive se cancelado." });
    return res.status(500).json({ sucesso: false, mensagem: "Erro ao processar consulta." });
}

// Valida os campos e vincula a consulta apenas a pacientes do profissional autenticado.
async function salvarConsulta(req, res) {
    try {
        const { id_paciente, data_consulta, status = "agendada", observacoes = "" } = req.body || {};
        const id = Number(id_paciente);
        const profissional = req.psicologo.id_psicologo;
        const edicao = req.method === "PATCH";
        const consultaId = Number(req.params.id);
        const dataValida = typeof data_consulta === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(data_consulta) &&
            !Number.isNaN(Date.parse(data_consulta + ":00Z")) && new Date(data_consulta + ":00Z").toISOString().slice(0,16) === data_consulta && Number(data_consulta.slice(0,4)) >= 1000;
        if (!Number.isSafeInteger(id) || id <= 0 || !dataValida || !estadosConsulta.includes(status) || typeof observacoes !== "string" || observacoes.length > 2000 || (edicao && (!Number.isSafeInteger(consultaId) || consultaId <= 0)) || (!edicao && status !== "agendada")) {
            return res.status(400).json({ sucesso: false, mensagem: "Dados da consulta inválidos." });
        }
        const data = data_consulta.replace("T", " ") + ":00";
        const [paciente] = await pool.execute("SELECT id_paciente FROM paciente WHERE id_paciente = ? AND id_psicologo = ?", [id, profissional]);
        if (!paciente.length) return res.status(404).json({ sucesso: false, mensagem: "Paciente não encontrado." });
        if (edicao) {
            const [existente] = await pool.execute("SELECT id_consulta FROM consulta WHERE id_consulta = ? AND id_psicologo = ?", [consultaId, profissional]);
            if (!existente.length) return res.status(404).json({ sucesso: false, mensagem: "Consulta não encontrada." });
            await pool.execute("UPDATE consulta SET id_paciente = ?, data_consulta = ?, status = ?, observacoes = ? WHERE id_consulta = ? AND id_psicologo = ?", [id, data, status, observacoes.trim() || null, consultaId, profissional]);
        } else {
            await pool.execute("INSERT INTO consulta (id_paciente, id_psicologo, data_consulta, status, observacoes) VALUES (?, ?, ?, ?, ?)", [id, profissional, data, status, observacoes.trim() || null]);
        }
        res.status(edicao ? 200 : 201).json({ sucesso: true, mensagem: "Consulta salva com sucesso." });
    } catch (erro) { erroConsulta(res, erro); }
}
app.post(rotaConsulta, autenticar, salvarConsulta);
app.patch(rotaConsulta + "/:id", autenticar, salvarConsulta);

// ======================================================

// 16. DISTRIBUIÇÃO DOS ARQUIVOS ESTÁTICOS

// ======================================================
// MÓDULO 3 — PRONTUÁRIOS E EVOLUÇÕES
// ======================================================

const rotaEvolucao = "/api/dashboard/evolucoes";

// CONSULTAR HISTÓRICO DO PACIENTE

app.get(rotaEvolucao, autenticar, async (req, res) => {

    try {

        const [evolucoes] = await pool.execute(
            `
            SELECT
                e.id_evolucao,
                e.id_paciente,
                e.id_consulta,
                DATE_FORMAT(
                    e.data_evolucao,
                    '%Y-%m-%d'
                ) AS data_evolucao,
                e.conteudo
            FROM evolucao e
            JOIN paciente p
                ON p.id_paciente = e.id_paciente
                AND p.id_psicologo = e.id_psicologo
            WHERE e.id_psicologo = ?
                AND e.id_paciente = ?
            ORDER BY
                e.data_evolucao DESC,
                e.id_evolucao DESC
            `,
            [
                req.psicologo.id_psicologo,
                Number(req.query.id_paciente) || 0
            ]
        );

        return res.json({
            sucesso: true,
            evolucoes
        });

    } catch (erro) {

        console.error(
            "Erro ao consultar evoluções:",
            erro.code || erro.name
        );

        return res.status(500).json({
            sucesso: false,
            mensagem: "Erro ao consultar evoluções."
        });

    }

});

// CADASTRAR EVOLUÇÃO

app.post(rotaEvolucao, autenticar, async (req, res) => {

    try {

        const {
            id_paciente,
            id_consulta,
            data_evolucao,
            conteudo
        } = req.body || {};

        const profissional =
            req.psicologo.id_psicologo;

        // Validar os dados recebidos

        if (
            !Number.isSafeInteger(id_paciente) ||
            id_paciente <= 0 ||
            (
                id_consulta != null &&
                (
                    !Number.isSafeInteger(id_consulta) ||
                    id_consulta <= 0
                )
            ) ||
            typeof data_evolucao !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(data_evolucao) ||
            !Number.isFinite(Date.parse(data_evolucao)) ||
            new Date(data_evolucao)
                .toISOString()
                .slice(0, 10) !== data_evolucao ||
            typeof conteudo !== "string" ||
            !conteudo.trim() ||
            conteudo.length > 2000
        ) {

            return res.status(400).json({
                sucesso: false,
                mensagem: "Dados inválidos."
            });

        }

        // Registrar somente pacientes e consultas
        // vinculados ao profissional autenticado

        const [resultado] = await pool.execute(
            `
            INSERT INTO evolucao (
                id_paciente,
                id_psicologo,
                id_consulta,
                data_evolucao,
                conteudo
            )

            SELECT
                p.id_paciente,
                p.id_psicologo,
                ?,
                ?,
                ?

            FROM paciente p

            WHERE p.id_paciente = ?
                AND p.id_psicologo = ?

                AND (
                    ? IS NULL

                    OR EXISTS (
                        SELECT 1
                        FROM consulta c
                        WHERE c.id_consulta = ?
                            AND c.id_paciente = p.id_paciente
                            AND c.id_psicologo = p.id_psicologo
                    )
                )
            `,
            [
                id_consulta ?? null,
                data_evolucao,
                conteudo.trim(),
                id_paciente,
                profissional,
                id_consulta ?? null,
                id_consulta ?? null
            ]
        );

        if (!resultado.affectedRows) {

            return res.status(404).json({
                sucesso: false,
                mensagem: "Paciente ou consulta não encontrados."
            });

        }

        return res.status(201).json({
            sucesso: true,
            mensagem: "Evolução registrada com sucesso."
        });

    } catch (erro) {

        console.error(
            "Erro ao registrar evolução:",
            erro.code || erro.name
        );

        return res.status(500).json({
            sucesso: false,
            mensagem: "Erro ao registrar evolução."
        });

    }

});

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
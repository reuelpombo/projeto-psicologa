
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { rateLimit } = require('express-rate-limit');

const pool = require('../database');
const autenticar = require('../middleware/auth');

const router = express.Router();

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/'
};

const limitarLogin = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        sucesso: false,
        mensagem: 'Muitas tentativas. Tente novamente em 15 minutos.'
    }
});

// Proteção contra requisições de outras origens
function verificarOrigem(req, res, next) {
    const origemPermitida =
        process.env.ADMIN_ORIGIN ||
        `http://localhost:${process.env.PORT || 3000}`;

    if (req.get('origin') !== origemPermitida) {
        return res.status(403).json({
            sucesso: false,
            mensagem: 'Origem não autorizada.'
        });
    }

    next();
}

// LOGIN
router.post(
    '/login',
    verificarOrigem,
    limitarLogin,
    async (req, res) => {
        try {
            const { email, senha } = req.body || {};

            if (
                typeof email !== 'string' ||
                typeof senha !== 'string' ||
                !email.trim() ||
                !senha ||
                email.length > 150 ||
                Buffer.byteLength(senha, 'utf8') > 72
            ) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: 'Informe um e-mail e uma senha válidos.'
                });
            }

            const [registros] = await pool.execute(
                `SELECT id_psicologo, nome, email, senha_hash
                 FROM psicologo
                 WHERE email = ?
                 LIMIT 1`,
                [email.trim()]
            );

            const psicologo = registros[0];

            if (
                !psicologo ||
                !(await bcrypt.compare(
                    senha,
                    psicologo.senha_hash
                ))
            ) {
                return res.status(401).json({
                    sucesso: false,
                    mensagem: 'E-mail ou senha incorretos.'
                });
            }

            const token = jwt.sign(
                {
                    id_psicologo: psicologo.id_psicologo
                },
                process.env.JWT_SECRET,
                {
                    algorithm: 'HS256',
                    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
                    issuer: 'psicologa-api',
                    audience: 'psicologa-admin'
                }
            );

            res.cookie('psicologa_token', token, {
                ...cookieOptions,
                maxAge: 60 * 60 * 1000
            });

            return res.json({
                sucesso: true,
                mensagem: 'Login realizado com sucesso.',
                psicologo: {
                    id_psicologo: psicologo.id_psicologo,
                    nome: psicologo.nome,
                    email: psicologo.email
                }
            });

        } catch (erro) {
            console.error('Erro no login:', erro.code || erro.name);

            return res.status(500).json({
                sucesso: false,
                mensagem: 'Erro interno do servidor.'
            });
        }
    }
);

// VERIFICAR SESSÃO
router.get('/me', autenticar, async (req, res) => {
    try {
        const [registros] = await pool.execute(
            `SELECT id_psicologo, nome, email, crp
             FROM psicologo
             WHERE id_psicologo = ?`,
            [req.psicologo.id_psicologo]
        );

        if (!registros.length) {
            return res.status(401).json({
                sucesso: false,
                mensagem: 'Usuário não encontrado.'
            });
        }

        res.json({
            sucesso: true,
            psicologo: registros[0]
        });

    } catch (erro) {
        res.status(500).json({
            sucesso: false,
            mensagem: 'Erro ao verificar sessão.'
        });
    }
});

// LOGOUT
router.post('/logout', verificarOrigem, (req, res) => {
    res.clearCookie('psicologa_token', cookieOptions);

    res.json({
        sucesso: true,
        mensagem: 'Sessão encerrada.'
    });
});

module.exports = router;

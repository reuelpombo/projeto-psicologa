const jwt = require('jsonwebtoken');

function autenticar(req, res, next) {
    const token = req.cookies.psicologa_token;

    if (!token) {
        return res.status(401).json({
            sucesso: false,
            mensagem: 'Acesso não autorizado.'
        });
    }

    try {
        const dados = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ['HS256'],
                issuer: 'psicologa-api',
                audience: 'psicologa-admin'
            }
        );

        const id = Number(dados.sub || dados.id_psicologo);

        if (!Number.isInteger(id) || id <= 0) {
            throw new Error('Identificador inválido');
        }

        req.psicologo = {
            id_psicologo: id
        };

        next();

    } catch (erro) {
        return res.status(401).json({
            sucesso: false,
            mensagem: 'Sessão inválida ou expirada.'
        });
    }
}

module.exports = autenticar;
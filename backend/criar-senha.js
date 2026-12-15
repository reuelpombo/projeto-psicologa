require("dotenv").config({
    path: require("path").join(__dirname, ".env")
});

const bcrypt = require("bcryptjs");
const mysql = require("mysql2/promise");

async function criarSenha() {

    let conexao;

    try {

        const senha = process.env.NOVA_SENHA;
        const usuario = process.env.MANUTENCAO_USER;
        const senhaBanco = process.env.MANUTENCAO_PASSWORD;
        const id = Number(process.env.PSICOLOGO_ID);

        if (
            !senha ||
            senha.length < 12 ||
            Buffer.byteLength(senha, "utf8") > 72
        ) {
            throw new Error(
                "Use uma senha com pelo menos 12 caracteres e ate 72 bytes."
            );
        }

        if (!usuario || !senhaBanco) {
            throw new Error(
                "Credenciais de manutencao ausentes."
            );
        }

        if (!Number.isSafeInteger(id) || id <= 0) {
            throw new Error(
                "ID da psicologa invalido."
            );
        }

        conexao = await mysql.createConnection({
            host: process.env.DB_HOST,
            port: Number(process.env.DB_PORT || 3306),
            user: usuario,
            password: senhaBanco,
            database: process.env.DB_NAME,
            charset: "utf8mb4"
        });

        const senhaHash = await bcrypt.hash(senha, 12);

        const [resultado] = await conexao.execute(
            `UPDATE psicologo
             SET senha_hash = ?
             WHERE id_psicologo = ?`,
            [senhaHash, id]
        );

        if (resultado.affectedRows !== 1) {
            throw new Error(
                "Nao foi possivel atualizar a senha."
            );
        }

        console.log(
            "Senha atualizada com sucesso!"
        );

    } catch (erro) {

        console.error(
            "Falha na atualizacao da senha:",
            erro.code || "Verifique os dados de manutencao."
        );

        process.exitCode = 1;

    } finally {

        if (conexao) {
            await conexao.end();
        }

    }
}

criarSenha();
const loginForm = document.getElementById("loginForm");
const campoEmail = document.getElementById("email");
const campoSenha = document.getElementById("senha");
const btnLogin = document.getElementById("btnLogin");
const btnMostrarSenha = document.getElementById("mostrarSenha");
const mensagemLogin = document.getElementById("mensagemLogin");

function mostrarMensagem(texto) {
    mensagemLogin.textContent = texto;
    mensagemLogin.hidden = !texto;
}

btnMostrarSenha.addEventListener("click", () => {
    const oculta = campoSenha.type === "password";

    campoSenha.type = oculta ? "text" : "password";

    btnMostrarSenha.textContent = oculta
        ? "Ocultar"
        : "Mostrar";

    btnMostrarSenha.setAttribute(
        "aria-pressed",
        String(oculta)
    );
});

async function verificarSessao() {
    try {
        const resposta = await fetch("/api/auth/me", {
            credentials: "same-origin",
            cache: "no-store",
            signal: AbortSignal.timeout(15000)
        });

        if (resposta.ok) {
            const dados = await resposta.json();

            if (dados.sucesso) {
                window.location.replace(
                    "/admin/dashboard.html"
                );
            }
        }

    } catch {
        mostrarMensagem(
            "Não foi possível verificar a sessão."
        );
    }
}

loginForm.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    if (btnLogin.disabled) return;

    mostrarMensagem("");

    const email = campoEmail.value.trim();
    const senha = campoSenha.value;

    if (!email || !senha) {
        mostrarMensagem("Preencha o e-mail e a senha.");
        return;
    }

    if (
        email.length > 150 ||
        new TextEncoder().encode(senha).length > 72
    ) {
        mostrarMensagem("Credenciais inválidas.");
        return;
    }

    btnLogin.disabled = true;
    btnLogin.textContent = "Entrando...";

    try {
        const resposta = await fetch("/api/auth/login", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "same-origin",
            cache: "no-store",
            signal: AbortSignal.timeout(15000),

            body: JSON.stringify({
                email,
                senha
            })
        });

        const dados = await resposta.json();

        if (!resposta.ok || !dados.sucesso) {
            mostrarMensagem(
                dados.mensagem || "Erro ao realizar login."
            );
            return;
        }

        campoSenha.value = "";
        campoSenha.type = "password";

        window.location.replace(
            "/admin/dashboard.html"
        );

    } catch {
        mostrarMensagem(
            "Erro de conexão com o servidor."
        );

    } finally {
        btnLogin.disabled = false;
        btnLogin.textContent = "Entrar no painel";
    }
});

verificarSessao();
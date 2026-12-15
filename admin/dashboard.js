// ======================================================
// 1. ELEMENTOS DO DASHBOARD
// ======================================================

const dashboard = document.getElementById("dashboard");
const carregamento = document.getElementById("carregamento");
const textoCarregamento = document.getElementById("textoCarregamento");
const tabela = document.getElementById("tabelaSolicitacoes");
const mensagem = document.getElementById("mensagemDashboard");

const campoBusca = document.getElementById("busca");
const filtroStatus = document.getElementById("filtroStatus");
const filtroModalidade = document.getElementById("filtroModalidade");

const btnAtualizar = document.getElementById("btnAtualizar");
const btnSair = document.getElementById("btnSair");

// Elementos de Pacientes
const formPaciente = document.getElementById("formPaciente");
const tabelaPacientes = document.getElementById("tabelaPacientes");
const mensagemPacientes = document.getElementById("mensagemPacientes");
const buscaPaciente = document.getElementById("buscaPaciente");
const btnSalvarPaciente = document.getElementById("btnSalvarPaciente");

let agendamentos = [];
let pacientes = [];
let ocupado = false;

const statusLabels = {
    pendente: "Pendente",
    contatada: "Contatada",
    agendada: "Agendada",
    recusada: "Recusada",
    cancelada: "Cancelada"
};

const modalidadeLabels = {
    online: "Online",
    presencial: "Presencial"
};

const turnoLabels = {
    manha: "Manhã",
    tarde: "Tarde",
    noite: "Noite"
};

// ======================================================
// 2. COMUNICAÇÃO COM A API
// ======================================================

async function requisicao(url, opcoes = {}) {

    const resposta = await fetch(url, {
        ...opcoes,
        credentials: "same-origin",
        cache: "no-store",
        signal: AbortSignal.timeout(15000)
    });

    if (resposta.status === 401) {

        dashboard.hidden = true;
        agendamentos = [];
        pacientes = [];
        tabela.replaceChildren();
        tabelaPacientes.replaceChildren();

        window.location.replace("/admin/");

        throw new Error("Sessão expirada.");
    }

    const dados = await resposta.json();

    if (!resposta.ok || !dados.sucesso) {
        throw new Error(
            dados.mensagem || "Erro na comunicação com a API."
        );
    }

    return dados;
}

// ======================================================
// 3. MENSAGENS
// ======================================================

function mostrarMensagem(texto, sucesso = false) {

    mensagem.textContent = texto;
    mensagem.hidden = !texto;

    mensagem.classList.toggle("sucesso", sucesso);
}

function mostrarMensagemPacientes(texto, sucesso = false) {

    mensagemPacientes.textContent = texto;
    mensagemPacientes.hidden = !texto;

    mensagemPacientes.classList.toggle("sucesso", sucesso);
}

// ======================================================
// 4. VERIFICAR SESSÃO
// ======================================================

async function verificarSessao() {

    await requisicao("/api/auth/me");

    document.getElementById("boasVindas").textContent =
        "Bem-vinda, Helena Martins.";

    document.getElementById("perfilNome").textContent =
        "Helena Martins";

    document.getElementById("perfilInicial").textContent =
        "H";

    document.getElementById("perfilCrp").textContent =
        "Perfil demonstrativo";
}

// ======================================================
// 5. CARREGAR INDICADORES
// ======================================================

async function carregarResumo() {

    const dados = await requisicao("/api/dashboard/resumo");

    const resumo = dados.resumo;

    document.getElementById("totalSolicitacoes").textContent =
        resumo.solicitacoes;

    document.getElementById("totalPendentes").textContent =
        resumo.pendentes;

    document.getElementById("totalPacientes").textContent =
        resumo.pacientes;

    document.getElementById("totalConsultas").textContent =
        resumo.consultas;
}

// ======================================================
// 6. CARREGAR AGENDAMENTOS E PACIENTES
// ======================================================

async function carregarAgendamentos() {

    const dados = await requisicao(
        "/api/dashboard/agendamentos"
    );

    agendamentos = dados.agendamentos.map(item => ({
        id_solicitacao: item.id_solicitacao,
        nome: `Paciente Teste ${item.id_solicitacao}`,
        whatsapp: "00000000000",
        modalidade: item.modalidade,
        turno: item.turno,
        status: item.status,
        criado_em: item.criado_em
    }));

    renderizarTabela();
}

async function carregarPacientes() {

    const dados = await requisicao(
        "/api/dashboard/pacientes"
    );

    pacientes = dados.pacientes || [];

    renderizarTabelaPacientes();
}

// ======================================================
// 7. FORMATAÇÃO
// ======================================================

function formatarData(valor) {

    if (!valor) return "—";

    const data = new Date(valor);

    if (Number.isNaN(data.getTime())) return "—";

    return data.toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

function formatarDataSimples(valor) {

    if (!valor) return "—";

    const texto = String(valor).slice(0, 10);
    const partes = texto.split("-");

    if (partes.length === 3) {
        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    return texto;
}

function formatarTelefone(valor) {

    const numero = String(valor || "").replace(/\D/g, "");

    if (numero.length === 11) {
        return numero.replace(
            /^(\d{2})(\d{5})(\d{4})$/,
            "($1) $2-$3"
        );
    }

    if (numero.length === 10) {
        return numero.replace(
            /^(\d{2})(\d{4})(\d{4})$/,
            "($1) $2-$3"
        );
    }

    return numero || "—";
}

function normalizar(valor) {

    return String(valor || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

// ======================================================
// 8. CONTATO DEMONSTRATIVO E CONVERSÃO
// ======================================================

function simularContato(id) {

    mostrarMensagem(
        `Contato simulado com Paciente Teste ${id}. ` +
        "Nenhuma mensagem real foi enviada.",
        true
    );
}

function preencherPacienteDeSolicitacao(item) {

    document.getElementById("pacNome").value = item.nome;
    document.getElementById("pacTelefone").value = "00000000000";
    document.getElementById("pacInicio").value =
        new Date().toISOString().slice(0, 10);
    document.getElementById("pacRelato").value =
        `Convertido da solicitação #${item.id_solicitacao} (${modalidadeLabels[item.modalidade] || item.modalidade} - ${turnoLabels[item.turno] || item.turno}).`;

    const secaoPacientes = document.getElementById("pacientes");
    secaoPacientes.scrollIntoView({ behavior: "smooth" });
    document.getElementById("pacNascimento").focus();

    mostrarMensagemPacientes(
        `Dados de "${item.nome}" preenchidos abaixo. Informe a data de nascimento e clique em Cadastrar.`,
        true
    );
}

// ======================================================
// 9. FILTROS
// ======================================================

function filtrarAgendamentos() {

    const busca = normalizar(campoBusca.value);
    const status = filtroStatus.value;
    const modalidade = filtroModalidade.value;

    const buscaNumerica = busca.replace(/\D/g, "");

    return agendamentos.filter(item => {

        const nome = normalizar(item.nome);

        const telefone = String(
            item.whatsapp || ""
        ).replace(/\D/g, "");

        const correspondeBusca =
            !busca ||
            nome.includes(busca) ||
            (
                /^[\d\s()+.-]+$/.test(busca) &&
                buscaNumerica.length > 0 &&
                telefone.includes(buscaNumerica)
            );

        const correspondeStatus =
            !status || item.status === status;

        const correspondeModalidade =
            !modalidade || item.modalidade === modalidade;

        return correspondeBusca &&
            correspondeStatus &&
            correspondeModalidade;
    });
}

function filtrarPacientes() {

    const busca = normalizar(buscaPaciente.value);
    const buscaNumerica = busca.replace(/\D/g, "");

    return pacientes.filter(item => {
        const nome = normalizar(item.nome_completo);
        const telefone = String(item.telefone || "").replace(/\D/g, "");

        return (
            !busca ||
            nome.includes(busca) ||
            (buscaNumerica.length > 0 && telefone.includes(buscaNumerica))
        );
    });
}

// ======================================================
// 10. CRIAR CÉLULAS
// ======================================================

function criarCelula(linha, valor) {

    const celula = document.createElement("td");

    celula.textContent = valor ?? "—";

    linha.appendChild(celula);

    return celula;
}

// ======================================================
// 11. ALTERAR STATUS
// ======================================================

async function atualizarStatus(id, status) {

    const idValido = Number(id);

    if (!Number.isSafeInteger(idValido) || idValido <= 0) {
        throw new Error("Identificador inválido.");
    }

    if (!Object.hasOwn(statusLabels, status)) {
        throw new Error("Status inválido.");
    }

    return requisicao(
        `/api/dashboard/agendamentos/${idValido}/status`,
        {
            method: "PATCH",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({ status })
        }
    );
}

// ======================================================
// 12. RENDERIZAR TABELA DE SOLICITAÇÕES
// ======================================================

function renderizarTabela() {

    const registros = filtrarAgendamentos();

    tabela.replaceChildren();

    document.getElementById("totalRegistros").textContent =
        `Exibindo ${registros.length} de ${agendamentos.length} solicitações.`;

    if (registros.length === 0) {

        const linha = document.createElement("tr");

        const celula = criarCelula(
            linha,
            "Nenhuma solicitação encontrada."
        );

        celula.colSpan = 8;
        celula.className = "empty-state";

        tabela.appendChild(linha);

        return;
    }

    registros.forEach(item => {

        const linha = document.createElement("tr");

        criarCelula(linha, item.id_solicitacao);
        criarCelula(linha, item.nome);
        criarCelula(linha, formatarTelefone(item.whatsapp));

        criarCelula(
            linha,
            modalidadeLabels[item.modalidade] || item.modalidade
        );

        criarCelula(
            linha,
            turnoLabels[item.turno] || item.turno
        );

        criarCelula(linha, formatarData(item.criado_em));

        // SELETOR DE STATUS

        const celulaStatus = document.createElement("td");
        const seletor = document.createElement("select");

        seletor.className = "status-select";

        seletor.setAttribute(
            "aria-label",
            `Status da solicitação ${item.id_solicitacao}`
        );

        Object.entries(statusLabels).forEach(([valor, texto]) => {

            const option = document.createElement("option");

            option.value = valor;
            option.textContent = texto;
            option.selected = valor === item.status;

            seletor.appendChild(option);
        });

        function atualizarCor() {
            seletor.className =
                `status-select status-${seletor.value}`;
        }

        atualizarCor();

        celulaStatus.appendChild(seletor);
        linha.appendChild(celulaStatus);

        // BOTÕES DE AÇÃO

        const celulaAcoes = document.createElement("td");
        const acoes = document.createElement("div");

        acoes.className = "action-buttons";

        // CONTATO SIMULADO

        const btnContato = document.createElement("button");

        btnContato.type = "button";
        btnContato.className = "btn-whatsapp";
        btnContato.textContent = "Simular contato";

        btnContato.title =
            "Demonstração sem envio de mensagens reais";

        btnContato.addEventListener("click", () => {
            simularContato(item.id_solicitacao);
        });

        acoes.appendChild(btnContato);

        // CONVERTER EM PACIENTE

        const btnConverter = document.createElement("button");

        btnConverter.type = "button";
        btnConverter.className = "btn-secondary";
        btnConverter.textContent = "Cadastrar paciente";

        btnConverter.addEventListener("click", () => {
            preencherPacienteDeSolicitacao(item);
        });

        acoes.appendChild(btnConverter);

        // SALVAR STATUS

        const btnSalvar = document.createElement("button");

        btnSalvar.type = "button";
        btnSalvar.className = "btn-save";
        btnSalvar.textContent = "Salvar";
        btnSalvar.disabled = true;

        seletor.addEventListener("change", () => {

            atualizarCor();

            btnSalvar.disabled =
                seletor.value === item.status;
        });

        btnSalvar.addEventListener("click", async () => {

            if (ocupado) return;

            ocupado = true;

            const novoStatus = seletor.value;

            btnSalvar.disabled = true;
            seletor.disabled = true;
            btnAtualizar.disabled = true;
            btnSalvar.textContent = "Salvando...";

            mostrarMensagem("");

            try {

                await atualizarStatus(
                    item.id_solicitacao,
                    novoStatus
                );

                item.status = novoStatus;

                renderizarTabela();

                mostrarMensagem(
                    "Status atualizado com sucesso!",
                    true
                );

                try {

                    await carregarResumo();

                } catch {

                    mostrarMensagem(
                        "Status salvo, mas os indicadores não foram atualizados."
                    );
                }

            } catch (erro) {

                mostrarMensagem(erro.message);

            } finally {

                ocupado = false;
                seletor.disabled = false;
                btnAtualizar.disabled = false;
                btnSalvar.textContent = "Salvar";

                btnSalvar.disabled =
                    seletor.value === item.status;
            }
        });

        acoes.appendChild(btnSalvar);

        celulaAcoes.appendChild(acoes);
        linha.appendChild(celulaAcoes);

        tabela.appendChild(linha);
    });
}

// ======================================================
// 12B. RENDERIZAR TABELA DE PACIENTES
// ======================================================

function renderizarTabelaPacientes() {

    const registros = filtrarPacientes();

    tabelaPacientes.replaceChildren();

    document.getElementById("totalRegistrosPacientes").textContent =
        `Exibindo ${registros.length} de ${pacientes.length} pacientes demonstrativos.`;

    if (registros.length === 0) {

        const linha = document.createElement("tr");
        const celula = criarCelula(
            linha,
            "Nenhum paciente demonstrativo cadastrado."
        );

        celula.colSpan = 7;
        celula.className = "empty-state";

        tabelaPacientes.appendChild(linha);
        return;
    }

    registros.forEach(item => {

        const linha = document.createElement("tr");

        criarCelula(linha, item.id_paciente);
        criarCelula(linha, item.nome_completo);
        criarCelula(linha, formatarDataSimples(item.data_nascimento));
        criarCelula(linha, formatarTelefone(item.telefone));
        criarCelula(linha, formatarDataSimples(item.data_inicio));
        criarCelula(linha, item.relato_inicial || "—");

        const celulaAcoes = document.createElement("td");
        const btnExcluir = document.createElement("button");

        btnExcluir.type = "button";
        btnExcluir.className = "btn-danger";
        btnExcluir.textContent = "Remover";

        btnExcluir.addEventListener("click", async () => {

            if (ocupado) return;
            ocupado = true;
            btnExcluir.disabled = true;
            mostrarMensagemPacientes("");

            try {
                await requisicao(
                    `/api/dashboard/pacientes/${item.id_paciente}`,
                    { method: "DELETE" }
                );

                await Promise.all([
                    carregarPacientes(),
                    carregarResumo()
                ]);

                mostrarMensagemPacientes(
                    "Paciente demonstrativo removido.",
                    true
                );
            } catch (erro) {
                mostrarMensagemPacientes(erro.message);
                btnExcluir.disabled = false;
            } finally {
                ocupado = false;
            }
        });

        celulaAcoes.appendChild(btnExcluir);
        linha.appendChild(celulaAcoes);

        tabelaPacientes.appendChild(linha);
    });
}

// ======================================================
// 13. CADASTRAR PACIENTE DEMONSTRATIVO
// ======================================================

formPaciente.addEventListener("submit", async evento => {

    evento.preventDefault();

    if (ocupado) return;
    ocupado = true;

    btnSalvarPaciente.disabled = true;
    btnSalvarPaciente.textContent = "Cadastrando...";
    mostrarMensagemPacientes("");

    const payload = {
        nome_completo: document.getElementById("pacNome").value.trim(),
        data_nascimento: document.getElementById("pacNascimento").value,
        telefone: document.getElementById("pacTelefone").value.trim(),
        data_inicio: document.getElementById("pacInicio").value,
        email: document.getElementById("pacEmail").value.trim(),
        cpf: document.getElementById("pacCpf").value.trim(),
        relato_inicial: document.getElementById("pacRelato").value.trim()
    };

    try {
        await requisicao("/api/dashboard/pacientes", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        formPaciente.reset();
        document.getElementById("pacInicio").value =
            new Date().toISOString().slice(0, 10);

        await Promise.all([
            carregarPacientes(),
            carregarResumo()
        ]);

        mostrarMensagemPacientes(
            "Paciente demonstrativo cadastrado com sucesso!",
            true
        );
    } catch (erro) {
        mostrarMensagemPacientes(erro.message);
    } finally {
        ocupado = false;
        btnSalvarPaciente.disabled = false;
        btnSalvarPaciente.textContent = "Cadastrar paciente fictício";
    }
});

// ======================================================
// 14. EVENTOS DOS FILTROS E ATUALIZAÇÃO
// ======================================================

campoBusca.addEventListener("input", renderizarTabela);
filtroStatus.addEventListener("change", renderizarTabela);
filtroModalidade.addEventListener("change", renderizarTabela);
buscaPaciente.addEventListener("input", renderizarTabelaPacientes);

btnAtualizar.addEventListener("click", async () => {

    if (ocupado) return;

    ocupado = true;

    btnAtualizar.disabled = true;
    btnAtualizar.textContent = "Atualizando...";

    mostrarMensagem("");

    try {

        await Promise.all([
            carregarResumo(),
            carregarAgendamentos(),
            carregarPacientes()
        ]);

        mostrarMensagem("Informações atualizadas.", true);

    } catch (erro) {

        mostrarMensagem(erro.message);

    } finally {

        ocupado = false;

        btnAtualizar.disabled = false;
        btnAtualizar.textContent = "Atualizar";
    }
});

// ======================================================
// 15. MENU LATERAL
// ======================================================

document.querySelectorAll(".sidebar-menu a").forEach(link => {

    link.addEventListener("click", () => {

        document.querySelectorAll(".sidebar-menu a")
            .forEach(item => item.classList.remove("active"));

        link.classList.add("active");
    });
});

// ======================================================
// 16. ENCERRAR SESSÃO
// ======================================================

btnSair.addEventListener("click", async () => {

    btnSair.disabled = true;

    try {

        await requisicao("/api/auth/logout", {
            method: "POST"
        });

        dashboard.hidden = true;
        agendamentos = [];
        pacientes = [];
        tabela.replaceChildren();
        tabelaPacientes.replaceChildren();

        window.location.replace("/admin/");

    } catch (erro) {

        mostrarMensagem(erro.message);

        btnSair.disabled = false;
    }
});

// ======================================================
// 17. INICIALIZAR DASHBOARD
// ======================================================

async function iniciarDashboard() {

    try {

        document.getElementById("pacInicio").value =
            new Date().toISOString().slice(0, 10);

        textoCarregamento.textContent =
            "Verificando sessão...";

        await verificarSessao();

        textoCarregamento.textContent =
            "Carregando informações do painel...";

        await Promise.all([
            carregarResumo(),
            carregarAgendamentos(),
            carregarPacientes()
        ]);

        carregamento.hidden = true;
        dashboard.hidden = false;

    } catch {

        dashboard.hidden = true;

        textoCarregamento.textContent =
            "Não foi possível carregar o painel.";

        document.querySelector(".spinner").hidden = true;

        document.getElementById("voltarLogin").hidden = false;
    }
}

iniciarDashboard();

// ======================================================
// 18. PROTEÇÃO DO HISTÓRICO
// ======================================================

window.addEventListener("pagehide", () => {

    dashboard.hidden = true;
});

window.addEventListener("pageshow", evento => {

    if (evento.persisted) {

        dashboard.hidden = true;

        window.location.reload();
    }
});
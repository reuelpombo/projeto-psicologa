// ======================================================
// 1. ELEMENTOS DO DASHBOARD
// ======================================================

const el = id => document.getElementById(id);

const dashboard = el("dashboard");
const carregamento = el("carregamento");
const textoCarregamento = el("textoCarregamento");

let agendamentos = [];
let pacientes = [];
let consultas = [];
let ocupado = false;
let versaoHistorico = 0;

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

const estadosAgenda = {
    agendada: "Agendada",
    compareceu: "Compareceu",
    faltou: "Faltou",
    cancelada: "Cancelada"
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
        limparDados();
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

function enviarDados(url, metodo, dados) {

    return requisicao(url, {
        method: metodo,
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(dados)
    });
}

function limparDados() {

    dashboard.hidden = true;

    agendamentos = [];
    pacientes = [];
    consultas = [];

    versaoHistorico++;

    [
        "tabelaSolicitacoes",
        "tabelaPacientes",
        "tabelaConsultas",
        "tabelaEvolucoes",
        "consultaPaciente",
        "evoPaciente",
        "evoConsulta"
    ].forEach(id => el(id)?.replaceChildren());

    document.querySelectorAll("form").forEach(form => {
        form.reset();
    });
}

// ======================================================
// 3. MENSAGENS
// ======================================================

function mostrarMensagem(id, texto, sucesso = false) {

    const elemento = el(id);

    if (!elemento) return;

    elemento.textContent = texto;
    elemento.hidden = !texto;

    elemento.classList.toggle("sucesso", sucesso);
}

// ======================================================
// 4. FORMATAÇÃO E FUNÇÕES AUXILIARES
// ======================================================

function hoje() {

    const data = new Date();

    const ano = data.getFullYear();

    const mes = String(
        data.getMonth() + 1
    ).padStart(2, "0");

    const dia = String(
        data.getDate()
    ).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
}

function normalizar(valor) {

    return String(valor || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

function paraInputData(valor) {

    return valor ? String(valor).slice(0, 10) : "";
}

function formatarDataSimples(valor) {

    if (!valor) return "—";

    const partes = paraInputData(valor).split("-");

    if (partes.length === 3) {
        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    return valor;
}

function formatarData(valor) {

    if (!valor) return "—";

    const data = new Date(valor);

    if (Number.isNaN(data.getTime())) return "—";

    return data.toLocaleString("pt-BR");
}

function formatarConsulta(valor) {

    if (!valor) return "—";

    const texto = String(valor);

    return formatarDataSimples(texto)
        + " " + texto.slice(11, 16);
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

function criarCelula(linha, valor) {

    const celula = document.createElement("td");

    celula.textContent = valor ?? "—";

    linha.appendChild(celula);

    return celula;
}

function tabelaVazia(corpo, texto, colunas) {

    const linha = corpo.insertRow();

    const celula = criarCelula(linha, texto);

    celula.colSpan = colunas;
    celula.className = "empty-state";
}

function criarBotao(texto, classe, acao) {

    const botao = document.createElement("button");

    botao.type = "button";
    botao.className = classe;
    botao.textContent = texto;

    botao.addEventListener("click", acao);

    return botao;
}

function correspondeBusca(nome, telefone, busca) {

    const numero = busca.replace(/\D/g, "");

    return !busca
        || normalizar(nome).includes(busca)
        || (
            /^[\d\s()+.-]+$/.test(busca)
            && numero.length > 0
            && String(telefone || "")
                .replace(/\D/g, "")
                .includes(numero)
        );
}

// ======================================================
// 5. VERIFICAR SESSÃO
// ======================================================

async function verificarSessao() {

    await requisicao("/api/auth/me");

    el("boasVindas").textContent =
        "Bem-vinda, Helena Martins.";

    el("perfilNome").textContent =
        "Helena Martins";

    el("perfilInicial").textContent = "H";

    el("perfilCrp").textContent =
        "Perfil demonstrativo";
}

// ======================================================
// 6. INDICADORES DO DASHBOARD
// ======================================================

async function carregarResumo() {

    const dados = await requisicao(
        "/api/dashboard/resumo"
    );

    const resumo = dados.resumo;

    el("totalSolicitacoes").textContent =
        resumo.solicitacoes;

    el("totalPendentes").textContent =
        resumo.pendentes;

    el("totalPacientes").textContent =
        resumo.pacientes;

    el("totalConsultas").textContent =
        resumo.consultas;
}

// ======================================================
// 7. CARREGAR SOLICITAÇÕES
// ======================================================

async function carregarAgendamentos() {

    const dados = await requisicao(
        "/api/dashboard/agendamentos"
    );

    agendamentos = (dados.agendamentos || []).map(item => ({
        ...item,
        nome: `Paciente Teste ${item.id_solicitacao}`,
        whatsapp: "00000000000"
    }));

    renderizarTabela();
}

// ======================================================
// 8. TABELA DE SOLICITAÇÕES
// ======================================================

function renderizarTabela() {

    const corpo = el("tabelaSolicitacoes");

    const busca = normalizar(el("busca").value);

    const status = el("filtroStatus").value;

    const modalidade = el("filtroModalidade").value;

    const registros = agendamentos.filter(item => {

        return correspondeBusca(
            item.nome,
            item.whatsapp,
            busca
        )
        && (!status || item.status === status)
        && (!modalidade || item.modalidade === modalidade);
    });

    corpo.replaceChildren();

    el("totalRegistros").textContent =
        `Exibindo ${registros.length} de ${agendamentos.length} solicitações.`;

    if (!registros.length) {

        tabelaVazia(
            corpo,
            "Nenhuma solicitação encontrada.",
            8
        );

        return;
    }

    registros.forEach(item => {

        const linha = corpo.insertRow();

        criarCelula(linha, item.id_solicitacao);
        criarCelula(linha, item.nome);

        criarCelula(
            linha,
            formatarTelefone(item.whatsapp)
        );

        criarCelula(
            linha,
            modalidadeLabels[item.modalidade]
        );

        criarCelula(
            linha,
            turnoLabels[item.turno]
        );

        criarCelula(
            linha,
            formatarData(item.criado_em)
        );

        const celulaStatus = linha.insertCell();

        const seletor = document.createElement("select");

        Object.entries(statusLabels).forEach(([valor, texto]) => {

            seletor.add(new Option(
                texto,
                valor,
                false,
                valor === item.status
            ));
        });

        seletor.className =
            `status-select status-${item.status}`;

        celulaStatus.appendChild(seletor);

        const celulaAcoes = linha.insertCell();

        const acoes = document.createElement("div");

        acoes.className = "action-buttons";

        const btnContato = criarBotao(
            "Simular contato",
            "btn-whatsapp",
            () => {

                mostrarMensagem(
                    "mensagemDashboard",
                    `Contato simulado com ${item.nome}. Nenhuma mensagem real foi enviada.`,
                    true
                );
            }
        );

        const btnConverter = criarBotao(
            "Cadastrar paciente",
            "btn-secondary",
            () => preencherPacienteDeSolicitacao(item)
        );

        const btnSalvar = criarBotao(
            "Salvar",
            "btn-save",
            async () => {

                if (ocupado) return;

                ocupado = true;

                btnSalvar.disabled = true;
                seletor.disabled = true;

                try {

                    await enviarDados(
                        `/api/dashboard/agendamentos/${item.id_solicitacao}/status`,
                        "PATCH",
                        { status: seletor.value }
                    );

                    item.status = seletor.value;

                    renderizarTabela();

                    mostrarMensagem(
                        "mensagemDashboard",
                        "Status atualizado com sucesso!",
                        true
                    );

                    await carregarResumo();

                } catch (erro) {

                    mostrarMensagem(
                        "mensagemDashboard",
                        erro.message
                    );

                } finally {

                    ocupado = false;
                    seletor.disabled = false;

                    btnSalvar.disabled =
                        seletor.value === item.status;
                }
            }
        );

        btnSalvar.disabled = true;

        seletor.addEventListener("change", () => {

            seletor.className =
                `status-select status-${seletor.value}`;

            btnSalvar.disabled =
                seletor.value === item.status;
        });

        acoes.append(
            btnContato,
            btnConverter,
            btnSalvar
        );

        celulaAcoes.appendChild(acoes);
    });
}

// ======================================================
// 9. CONVERTER SOLICITAÇÃO EM PACIENTE
// ======================================================

function preencherPacienteDeSolicitacao(item) {

    el("pacNome").value = item.nome;

    el("pacTelefone").value = "00000000000";

    el("pacInicio").value = hoje();

    el("pacRelato").value =
        `Convertido da solicitação #${item.id_solicitacao} (${modalidadeLabels[item.modalidade] || item.modalidade} - ${turnoLabels[item.turno] || item.turno}).`;

    el("pacientes").scrollIntoView({
        behavior: "smooth"
    });

    el("pacNascimento").focus();

    mostrarMensagem(
        "mensagemPacientes",
        "Dados preenchidos. Informe a data de nascimento.",
        true
    );
}

// ======================================================
// 10. CARREGAR PACIENTES
// ======================================================

async function carregarPacientes() {

    const dados = await requisicao(
        "/api/dashboard/pacientes"
    );

    pacientes = dados.pacientes || [];

    renderizarTabelaPacientes();

    preencherPacientesAgenda();

    preencherPacientesProntuario();
}

// ======================================================
// 11. TABELA DE PACIENTES
// ======================================================

function renderizarTabelaPacientes() {

    const corpo = el("tabelaPacientes");

    const busca = normalizar(
        el("buscaPaciente").value
    );

    const registros = pacientes.filter(item => {

        return correspondeBusca(
            item.nome_completo,
            item.telefone,
            busca
        );
    });

    corpo.replaceChildren();

    el("totalRegistrosPacientes").textContent =
        `Exibindo ${registros.length} de ${pacientes.length} pacientes.`;

    if (!registros.length) {

        tabelaVazia(
            corpo,
            "Nenhum paciente encontrado.",
            7
        );

        return;
    }

    registros.forEach(item => {

        const linha = corpo.insertRow();

        criarCelula(linha, item.id_paciente);

        criarCelula(linha, item.nome_completo);

        criarCelula(
            linha,
            formatarDataSimples(item.data_nascimento)
        );

        criarCelula(
            linha,
            formatarTelefone(item.telefone)
        );

        criarCelula(
            linha,
            formatarDataSimples(item.data_inicio)
        );

        criarCelula(
            linha,
            item.relato_inicial || "—"
        );

        const celula = linha.insertCell();

        const acoes = document.createElement("div");

        acoes.className = "action-buttons";

        const editar = criarBotao(
            "Editar",
            "btn-secondary",
            () => abrirEdicaoPaciente(item)
        );

        const prontuario = criarBotao(
            "Prontuário",
            "btn-secondary",
            () => {

                el("evoPaciente").value =
                    String(item.id_paciente);

                atualizarProntuario();

                el("prontuarios").scrollIntoView({
                    behavior: "smooth"
                });
            }
        );

        const remover = criarBotao(
            "Remover",
            "btn-danger",
            async () => {

                if (ocupado) return;

                if (!confirm("Remover este paciente fictício?")) {
                    return;
                }

                ocupado = true;

                remover.disabled = true;

                try {

                    await requisicao(
                        `/api/dashboard/pacientes/${item.id_paciente}`,
                        { method: "DELETE" }
                    );

                    if (
                        Number(el("editPacId").value)
                        === Number(item.id_paciente)
                    ) {
                        fecharEdicaoPaciente();
                    }

                    await Promise.all([
                        carregarPacientes(),
                        carregarResumo()
                    ]);

                    mostrarMensagem(
                        "mensagemPacientes",
                        "Paciente removido com sucesso.",
                        true
                    );

                } catch (erro) {

                    mostrarMensagem(
                        "mensagemPacientes",
                        erro.message
                    );

                } finally {

                    ocupado = false;
                    remover.disabled = false;
                }
            }
        );

        acoes.append(editar, prontuario, remover);

        celula.appendChild(acoes);
    });
}

// ======================================================
// 12. CADASTRAR PACIENTE
// ======================================================

function dadosPaciente(prefixo) {

    return {

        nome_completo:
            el(prefixo + "Nome").value.trim(),

        data_nascimento:
            el(prefixo + "Nascimento").value,

        telefone:
            el(prefixo + "Telefone").value.trim(),

        data_inicio:
            el(prefixo + "Inicio").value,

        email:
            el(prefixo + "Email").value.trim(),

        cpf:
            el(prefixo + "Cpf").value.trim(),

        relato_inicial:
            el(prefixo + "Relato").value.trim()
    };
}

el("formPaciente").addEventListener(
    "submit",
    async evento => {

        evento.preventDefault();

        if (ocupado) return;

        ocupado = true;

        const botao = el("btnSalvarPaciente");

        botao.disabled = true;
        botao.textContent = "Cadastrando...";

        try {

            await enviarDados(
                "/api/dashboard/pacientes",
                "POST",
                dadosPaciente("pac")
            );

            el("formPaciente").reset();

            el("pacInicio").value = hoje();

            await Promise.all([
                carregarPacientes(),
                carregarResumo()
            ]);

            mostrarMensagem(
                "mensagemPacientes",
                "Paciente cadastrado com sucesso!",
                true
            );

        } catch (erro) {

            mostrarMensagem(
                "mensagemPacientes",
                erro.message
            );

        } finally {

            ocupado = false;

            botao.disabled = false;

            botao.textContent =
                "Cadastrar paciente fictício";
        }
    }
);

// ======================================================
// 13. EDITAR PACIENTE
// ======================================================

function abrirEdicaoPaciente(item) {

    el("editPacId").value = item.id_paciente;

    el("editPacNome").value =
        item.nome_completo || "";

    el("editPacNascimento").value =
        paraInputData(item.data_nascimento);

    el("editPacTelefone").value =
        item.telefone || "";

    el("editPacInicio").value =
        paraInputData(item.data_inicio);

    el("editPacEmail").value =
        item.email || "";

    el("editPacCpf").value =
        item.cpf || "";

    el("editPacRelato").value =
        item.relato_inicial || "";

    el("tituloEdicaoPaciente").textContent =
        `Editando paciente #${item.id_paciente} — ${item.nome_completo}`;

    el("formEditarPaciente").hidden = false;

    el("formEditarPaciente").scrollIntoView({
        behavior: "smooth"
    });
}

function fecharEdicaoPaciente() {

    el("formEditarPaciente").reset();

    el("editPacId").value = "";

    el("formEditarPaciente").hidden = true;
}

el("btnCancelarEdicao").addEventListener(
    "click",
    fecharEdicaoPaciente
);

el("formEditarPaciente").addEventListener(
    "submit",
    async evento => {

        evento.preventDefault();

        if (ocupado) return;

        const id = Number(el("editPacId").value);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return;
        }

        ocupado = true;

        const botao = el("btnAtualizarPaciente");

        botao.disabled = true;

        try {

            await enviarDados(
                `/api/dashboard/pacientes/${id}`,
                "PATCH",
                dadosPaciente("editPac")
            );

            fecharEdicaoPaciente();

            await carregarPacientes();

            mostrarMensagem(
                "mensagemPacientes",
                "Paciente atualizado com sucesso!",
                true
            );

        } catch (erro) {

            mostrarMensagem(
                "mensagemPacientes",
                erro.message
            );

        } finally {

            ocupado = false;

            botao.disabled = false;
        }
    }
);

// ======================================================
// 14. AGENDA - SELETOR DE PACIENTES
// ======================================================

function preencherSeletorPacientes(id) {

    const seletor = el(id);

    const anterior = seletor.value;

    seletor.replaceChildren(
        new Option("Selecione um paciente", "")
    );

    pacientes.forEach(paciente => {

        seletor.add(new Option(
            paciente.nome_completo,
            String(paciente.id_paciente)
        ));
    });

    seletor.value = anterior;

    if (seletor.selectedIndex === -1) {
        seletor.value = "";
    }
}

function preencherPacientesAgenda() {

    preencherSeletorPacientes("consultaPaciente");
}

// ======================================================
// 15. CARREGAR CONSULTAS
// ======================================================

async function carregarConsultas() {

    const dados = await requisicao(
        "/api/dashboard/consultas"
    );

    consultas = dados.consultas || [];

    renderizarConsultas();

    preencherConsultasProntuario();
}

// ======================================================
// 16. RENDERIZAR AGENDA
// ======================================================

function renderizarConsultas() {

    const corpo = el("tabelaConsultas");

    corpo.replaceChildren();

    const busca = normalizar(
        el("buscaConsulta").value
    );

    const data = el("dataFiltroConsulta").value;

    const status = el("statusFiltroConsulta").value;

    const lista = consultas.filter(consulta => {

        return normalizar(consulta.nome_completo)
            .includes(busca)

            && (
                !data ||
                String(consulta.data_consulta).startsWith(data)
            )

            && (
                !status ||
                consulta.status === status
            );
    });

    if (!lista.length) {

        tabelaVazia(
            corpo,
            "Nenhuma consulta encontrada.",
            6
        );

        return;
    }

    lista.forEach(consulta => {

        const linha = corpo.insertRow();

        criarCelula(linha, consulta.id_consulta);

        criarCelula(linha, consulta.nome_completo);

        criarCelula(
            linha,
            formatarConsulta(consulta.data_consulta)
        );

        criarCelula(
            linha,
            estadosAgenda[consulta.status]
        );

        criarCelula(
            linha,
            consulta.observacoes || "—"
        );

        const celula = linha.insertCell();

        celula.appendChild(
            criarBotao(
                "Editar",
                "btn-secondary",
                () => abrirEdicaoConsulta(consulta)
            )
        );
    });
}

function abrirEdicaoConsulta(consulta) {

    el("consultaId").value =
        consulta.id_consulta;

    el("consultaPaciente").value =
        consulta.id_paciente;

    // Preserva o vínculo com o paciente original.

    el("consultaPaciente").disabled = true;

    el("consultaData").value =
        String(consulta.data_consulta)
            .replace(" ", "T")
            .slice(0, 16);

    el("consultaStatus").disabled = false;

    el("consultaStatus").value =
        consulta.status;

    el("consultaObs").value =
        consulta.observacoes || "";

    el("salvarConsulta").textContent =
        "Salvar alterações";

    el("cancelarEdicaoConsulta").hidden = false;

    el("formAgenda").scrollIntoView({
        behavior: "smooth"
    });
}

function limparAgenda() {

    el("formAgenda").reset();

    el("consultaId").value = "";

    el("consultaPaciente").disabled = false;

    el("consultaStatus").value = "agendada";

    el("consultaStatus").disabled = true;

    el("salvarConsulta").textContent =
        "Agendar consulta";

    el("cancelarEdicaoConsulta").hidden = true;
}

// ======================================================
// 17. CADASTRAR E EDITAR CONSULTAS
// ======================================================

el("formAgenda").addEventListener(
    "submit",
    async evento => {

        evento.preventDefault();

        if (ocupado) return;

        ocupado = true;

        const botao = el("salvarConsulta");

        botao.disabled = true;

        const id = el("consultaId").value;

        try {

            const dados = {

                id_paciente:
                    Number(el("consultaPaciente").value),

                data_consulta:
                    el("consultaData").value,

                status:
                    el("consultaStatus").value,

                observacoes:
                    el("consultaObs").value.trim()
            };

            await enviarDados(
                "/api/dashboard/consultas"
                    + (id ? "/" + id : ""),

                id ? "PATCH" : "POST",

                dados
            );

            limparAgenda();

            mostrarMensagem(
                "mensagemAgenda",
                "Consulta salva com sucesso!",
                true
            );

            await Promise.all([
                carregarConsultas(),
                carregarResumo()
            ]);

        } catch (erro) {

            mostrarMensagem(
                "mensagemAgenda",
                erro.message
            );

        } finally {

            ocupado = false;

            botao.disabled = false;
        }
    }
);

el("cancelarEdicaoConsulta").addEventListener(
    "click",
    limparAgenda
);

el("atualizarAgenda").addEventListener(
    "click",
    async () => {

        try {

            await Promise.all([
                carregarConsultas(),
                carregarResumo()
            ]);

            mostrarMensagem(
                "mensagemAgenda",
                "Agenda atualizada.",
                true
            );

        } catch (erro) {

            mostrarMensagem(
                "mensagemAgenda",
                erro.message
            );
        }
    }
);

// ======================================================
// 18. PRONTUÁRIO - PREENCHER LISTA DE PACIENTES
// ======================================================

function preencherPacientesProntuario() {

    const anterior = el("evoPaciente").value;

    preencherSeletorPacientes("evoPaciente");

    preencherConsultasProntuario();

    if (
        anterior &&
        anterior !== el("evoPaciente").value
    ) {
        carregarEvolucoes();
    }
}

// ======================================================
// 19. PRONTUÁRIO - CONSULTAS VINCULADAS
// ======================================================

function preencherConsultasProntuario() {

    const seletor = el("evoConsulta");

    const anterior = seletor.value;

    const pacienteId = el("evoPaciente").value;

    seletor.replaceChildren(
        new Option("Sem consulta vinculada", "")
    );

    seletor.disabled = !pacienteId;

    if (!pacienteId) return;

    // Mostrar somente consultas do paciente selecionado.

    const consultasPaciente = consultas.filter(consulta => {

        return String(consulta.id_paciente)
            === pacienteId;
    });

    consultasPaciente.forEach(consulta => {

        const texto =
            formatarConsulta(consulta.data_consulta)
            + " - "
            + (estadosAgenda[consulta.status] || consulta.status);

        seletor.add(new Option(
            texto,
            String(consulta.id_consulta)
        ));
    });

    seletor.value = anterior;

    if (seletor.selectedIndex === -1) {
        seletor.value = "";
    }
}

// ======================================================
// 20. PRONTUÁRIO - CARREGAR HISTÓRICO
// ======================================================

async function carregarEvolucoes() {

    const versao = ++versaoHistorico;

    const corpo = el("tabelaEvolucoes");

    const pacienteId = el("evoPaciente").value;

    corpo.replaceChildren();

    if (!pacienteId) {

        tabelaVazia(
            corpo,
            "Selecione um paciente para visualizar o histórico.",
            3
        );

        return;
    }

    tabelaVazia(
        corpo,
        "Carregando histórico...",
        3
    );

    try {

        const dados = await requisicao(
            "/api/dashboard/evolucoes?id_paciente="
            + encodeURIComponent(pacienteId)
        );

        // Evita exibir o histórico de outro paciente
        // caso a seleção seja alterada durante a busca.

        if (versao !== versaoHistorico) return;

        corpo.replaceChildren();

        const evolucoes = dados.evolucoes || [];

        if (!evolucoes.length) {

            tabelaVazia(
                corpo,
                "Nenhuma evolução registrada.",
                3
            );

            return;
        }

        evolucoes.forEach(evolucao => {

            const linha = corpo.insertRow();

            criarCelula(
                linha,
                formatarDataSimples(evolucao.data_evolucao)
            );

            criarCelula(
                linha,
                evolucao.id_consulta
                    ? `Consulta #${evolucao.id_consulta}`
                    : "Sem consulta"
            );

            const conteudo = criarCelula(
                linha,
                evolucao.conteudo
            );

            conteudo.style.whiteSpace = "pre-wrap";

            conteudo.style.overflowWrap = "anywhere";
        });

    } catch (erro) {

        if (versao !== versaoHistorico) return;

        corpo.replaceChildren();

        tabelaVazia(
            corpo,
            "Não foi possível carregar o histórico.",
            3
        );

        mostrarMensagem(
            "msgEvolucao",
            erro.message
        );
    }
}

// ======================================================
// 21. PRONTUÁRIO - ALTERAR PACIENTE
// ======================================================

function atualizarProntuario() {

    el("evoConsulta").value = "";

    mostrarMensagem("msgEvolucao", "");

    preencherConsultasProntuario();

    carregarEvolucoes();
}

el("evoPaciente").addEventListener(
    "change",
    atualizarProntuario
);

// ======================================================
// 22. PRONTUÁRIO - REGISTRAR EVOLUÇÃO
// ======================================================

el("formEvolucao").addEventListener(
    "submit",
    async evento => {

        evento.preventDefault();

        if (ocupado) return;

        const pacienteId = Number(
            el("evoPaciente").value
        );

        const consultaId =
            el("evoConsulta").value;

        const data =
            el("evoData").value;

        const conteudo =
            el("evoConteudo").value.trim();

        if (
            !Number.isSafeInteger(pacienteId)
            || pacienteId <= 0
            || !data
            || !conteudo
            || conteudo.length > 2000
        ) {

            mostrarMensagem(
                "msgEvolucao",
                "Preencha corretamente os campos obrigatórios."
            );

            return;
        }

        ocupado = true;

        const botao = el("formEvolucao")
            .querySelector("button");

        botao.disabled = true;

        botao.textContent = "Registrando...";

        el("evoPaciente").disabled = true;

        el("evoConsulta").disabled = true;

        el("evoData").disabled = true;

        el("evoConteudo").disabled = true;

        try {

            await enviarDados(
                "/api/dashboard/evolucoes",
                "POST",
                {
                    id_paciente: pacienteId,

                    id_consulta: consultaId
                        ? Number(consultaId)
                        : null,

                    data_evolucao: data,

                    conteudo: conteudo
                }
            );

            el("evoConteudo").value = "";

            el("evoConsulta").value = "";

            el("evoData").value = hoje();

            mostrarMensagem(
                "msgEvolucao",
                "Evolução registrada com sucesso!",
                true
            );

            await carregarEvolucoes();

        } catch (erro) {

            mostrarMensagem(
                "msgEvolucao",
                erro.message
            );

        } finally {

            ocupado = false;

            botao.disabled = false;

            botao.textContent = "Registrar evolução";

            el("evoPaciente").disabled = false;

            el("evoConsulta").disabled =
                !el("evoPaciente").value;

            el("evoData").disabled = false;

            el("evoConteudo").disabled = false;
        }
    }
);

// ======================================================
// 23. CONFIGURAÇÕES - APARÊNCIA DO PAINEL
// ======================================================

function aplicarTema(tema) {

    const contraste = tema === "contraste";

    document.body.classList.toggle(
        "tema-contraste",
        contraste
    );

    // Preferência visual demonstrativa.
    // Não altera os dados do banco.

    if (contraste) {

        document.body.style.filter =
            "contrast(1.25)";

    } else {

        document.body.style.filter = "";
    }
}

function carregarConfiguracoes() {

    let tema = "claro";

    try {

        tema = localStorage.getItem(
            "helena_tema"
        ) || "claro";

    } catch {
        // Mantém o tema padrão.
    }

    if (tema !== "contraste") {
        tema = "claro";
    }

    el("temaDemo").value = tema;

    aplicarTema(tema);
}

el("temaDemo").addEventListener(
    "change",
    () => {

        const tema = el("temaDemo").value;

        aplicarTema(tema);

        try {

            localStorage.setItem(
                "helena_tema",
                tema
            );

            el("msgTema").textContent =
                "Preferência visual salva com sucesso!";

        } catch {

            el("msgTema").textContent =
                "Tema aplicado, mas não foi possível salvar a preferência.";
        }
    }
);

// ======================================================
// 24. FILTROS
// ======================================================

el("busca").addEventListener(
    "input",
    renderizarTabela
);

el("filtroStatus").addEventListener(
    "change",
    renderizarTabela
);

el("filtroModalidade").addEventListener(
    "change",
    renderizarTabela
);

el("buscaPaciente").addEventListener(
    "input",
    renderizarTabelaPacientes
);

[
    "buscaConsulta",
    "dataFiltroConsulta",
    "statusFiltroConsulta"
].forEach(id => {

    el(id).addEventListener(
        "input",
        renderizarConsultas
    );
});

// ======================================================
// 25. ATUALIZAR DASHBOARD
// ======================================================

el("btnAtualizar").addEventListener(
    "click",
    async () => {

        if (ocupado) return;

        ocupado = true;

        const botao = el("btnAtualizar");

        botao.disabled = true;

        botao.textContent = "Atualizando...";

        try {

            await Promise.all([
                carregarResumo(),
                carregarAgendamentos(),
                carregarPacientes(),
                carregarConsultas()
            ]);

            await carregarEvolucoes();

            mostrarMensagem(
                "mensagemDashboard",
                "Informações atualizadas!",
                true
            );

        } catch (erro) {

            mostrarMensagem(
                "mensagemDashboard",
                erro.message
            );

        } finally {

            ocupado = false;

            botao.disabled = false;

            botao.textContent = "Atualizar";
        }
    }
);

// ======================================================
// 26. MENU LATERAL
// ======================================================

document.querySelectorAll(
    ".sidebar-menu a"
).forEach(link => {

    link.addEventListener("click", () => {

        document.querySelectorAll(
            ".sidebar-menu a"
        ).forEach(item => {

            item.classList.remove("active");
        });

        link.classList.add("active");
    });
});

// ======================================================
// 27. ENCERRAR SESSÃO
// ======================================================

el("btnSair").addEventListener(
    "click",
    async () => {

        el("btnSair").disabled = true;

        try {

            await requisicao(
                "/api/auth/logout",
                { method: "POST" }
            );

            limparDados();

            window.location.replace("/admin/");

        } catch (erro) {

            mostrarMensagem(
                "mensagemDashboard",
                erro.message
            );

            el("btnSair").disabled = false;
        }
    }
);

// ======================================================
// 28. PROTEÇÃO DO HISTÓRICO DO NAVEGADOR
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

// ======================================================
// 29. INICIALIZAR DASHBOARD
// ======================================================

async function iniciarDashboard() {

    try {

        el("pacInicio").value = hoje();

        el("evoData").value = hoje();

        limparAgenda();

        carregarConfiguracoes();

        textoCarregamento.textContent =
            "Verificando sessão...";

        await verificarSessao();

        textoCarregamento.textContent =
            "Carregando informações do painel...";

        await Promise.all([
            carregarResumo(),
            carregarAgendamentos(),
            carregarPacientes(),
            carregarConsultas()
        ]);

        preencherPacientesProntuario();

        preencherConsultasProntuario();

        await carregarEvolucoes();

        carregamento.hidden = true;

        dashboard.hidden = false;

    } catch (erro) {

        dashboard.hidden = true;

        textoCarregamento.textContent =
            "Não foi possível carregar o painel.";

        const spinner =
            document.querySelector(".spinner");

        if (spinner) {
            spinner.hidden = true;
        }

        el("voltarLogin").hidden = false;

        console.error(
            "Erro ao iniciar dashboard:",
            erro.message
        );
    }
}

// ======================================================
// 30. EXECUTAR SISTEMA
// ======================================================

iniciarDashboard();
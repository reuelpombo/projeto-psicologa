
import React, { useState, useEffect } from "react";
import * as ReactDOM from "react-dom/client";

// CONFIGURAÇÕES DEMONSTRATIVAS

const PERFIL = {
    nome: "Helena Martins",
    faculdade: "Universidade Fictícia Horizonte",
    paciente: "Paciente Teste",
    telefone: "00000000000",
    api: "/api/agendamentos"
};

// ILUSTRAÇÕES VETORIAIS

const GrowthHeadSVG = ({ size = 90 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
        <path
            d="M62 48 C58 32, 72 24, 65 10"
            stroke="#591C4B"
            strokeWidth="3.5"
            strokeLinecap="round"
        />

        <path
            d="M63 30 C50 28, 45 18, 54 14 C62 11, 64 22, 63 30 Z"
            fill="#8DB600"
            stroke="#591C4B"
            strokeWidth="2.5"
        />

        <path
            d="M66 20 C78 16, 86 22, 79 30 C72 36, 66 27, 66 20 Z"
            fill="#8DB600"
            stroke="#591C4B"
            strokeWidth="2.5"
        />

        <path
            d="M42 106 V90 C32 88, 28 80, 32 72 L24 66 L33 56 C33 42, 46 34, 62 38 L82 48 C86 62, 82 78, 72 86 V106 Z"
            fill="#57B8FF"
            stroke="#591C4B"
            strokeWidth="3.2"
            strokeLinejoin="round"
        />

        <path
            d="M33 73 C38 77, 44 75, 46 71"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinecap="round"
        />
    </svg>
);

const CareHandsBrainSVG = ({ size = 90 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
        <path
            d="M42 54 C34 54, 30 46, 35 40 C33 32, 42 25, 50 28 C55 22, 67 22, 72 28 C80 25, 89 32, 87 40 C92 46, 88 54, 80 54 L66 64 L66 54 Z"
            fill="#57B8FF"
            stroke="#591C4B"
            strokeWidth="3"
            strokeLinejoin="round"
        />

        <path
            d="M48 39 C54 36, 58 42, 62 38 C67 34, 73 39, 76 37"
            stroke="#591C4B"
            strokeWidth="2.5"
            strokeLinecap="round"
        />

        <path
            d="M16 64 C22 86, 42 96, 58 96 L58 84 C44 82, 32 72, 24 58 Z"
            fill="#F8B64C"
            stroke="#591C4B"
            strokeWidth="3"
            strokeLinejoin="round"
        />

        <path
            d="M104 64 C98 86, 78 96, 62 96 L62 84 C76 82, 88 72, 96 58 Z"
            fill="#F8B64C"
            stroke="#591C4B"
            strokeWidth="3"
            strokeLinejoin="round"
        />
    </svg>
);

const UmbrellaProtectionSVG = ({ size = 90 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
        <circle cx="26" cy="34" r="3" fill="#57B8FF" />
        <circle cx="94" cy="30" r="3" fill="#57B8FF" />
        <circle cx="100" cy="48" r="2.5" fill="#57B8FF" />

        <path
            d="M22 58 C26 28, 94 28, 98 58 C84 52, 72 54, 60 58 C48 54, 36 52, 22 58 Z"
            fill="#F8B64C"
            stroke="#591C4B"
            strokeWidth="3"
            strokeLinejoin="round"
        />

        <path
            d="M60 35 V96 C60 103, 72 103, 72 95"
            stroke="#591C4B"
            strokeWidth="3.2"
            strokeLinecap="round"
        />

        <ellipse
            cx="60"
            cy="104"
            rx="34"
            ry="5"
            fill="#57B8FF"
            opacity="0.5"
        />

        <rect
            x="42"
            y="74"
            width="36"
            height="24"
            rx="12"
            fill="#FFFFFF"
            stroke="#591C4B"
            strokeWidth="2.8"
        />

        <path
            d="M60 74 V98"
            stroke="#591C4B"
            strokeWidth="2.4"
        />
    </svg>
);

const ClarityBookSVG = ({ size = 90 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
        <path
            d="M20 38 C36 34, 50 38, 60 46 C70 38, 84 34, 100 38 V88 C84 84, 70 88, 60 96 C50 88, 36 84, 20 88 Z"
            fill="#FFFFFF"
            stroke="#591C4B"
            strokeWidth="3"
            strokeLinejoin="round"
        />

        <path
            d="M60 46 V96"
            stroke="#591C4B"
            strokeWidth="2.8"
        />

        <path
            d="M42 64 C37 58, 30 62, 33 69 C35 74, 42 78, 42 78 C42 78, 49 74, 51 69 C54 62, 47 58, 42 64 Z"
            fill="#EF473A"
        />

        <path
            d="M78 64 C73 58, 66 62, 69 69 C71 74, 78 78, 78 78 C78 78, 85 74, 87 69 C90 62, 83 58, 78 64 Z"
            fill="#EF473A"
        />
    </svg>
);

// AVATAR FICTÍCIO
// Não utiliza fotografias de pessoas reais.

const ProfileSVG = () => (
    <svg
        className="about-profile-photo"
        viewBox="0 0 185 215"
        role="img"
        aria-label="Ilustração de perfil fictício"
    >
        <rect
            width="185"
            height="215"
            fill="#F4EFE6"
        />

        <circle
            cx="92"
            cy="78"
            r="37"
            fill="#F8B64C"
            stroke="#591C4B"
            strokeWidth="3"
        />

        <path
            d="M30 215 V170 C30 115 155 115 155 170 V215 Z"
            fill="#57B8FF"
            stroke="#591C4B"
            strokeWidth="3"
        />

        <circle cx="79" cy="75" r="3" fill="#591C4B" />
        <circle cx="105" cy="75" r="3" fill="#591C4B" />

        <path
            d="M80 91 Q92 102 104 91"
            fill="none"
            stroke="#591C4B"
            strokeWidth="3"
            strokeLinecap="round"
        />
    </svg>
);

// CONTROLE DAS ANIMAÇÕES DE SCROLL

function useSmoothScroll() {
    const [scrollState, setScrollState] = useState({
        y: 0,
        progress: 0
    });

    useEffect(() => {
        let frame = null;

        const handleScroll = () => {
            if (frame !== null) return;

            frame = window.requestAnimationFrame(() => {
                const currentY = window.scrollY;

                const maxScroll =
                    document.documentElement.scrollHeight -
                    window.innerHeight;

                const progress =
                    maxScroll > 0
                        ? (currentY / maxScroll) * 100
                        : 0;

                setScrollState({
                    y: currentY,
                    progress: Math.min(100, Math.max(0, progress))
                });

                frame = null;
            });
        };

        window.addEventListener("scroll", handleScroll, {
            passive: true
        });

        handleScroll();

        return () => {
            window.removeEventListener("scroll", handleScroll);

            if (frame !== null) {
                window.cancelAnimationFrame(frame);
            }
        };
    }, []);

    return scrollState;
}

// COMPONENTE PRINCIPAL

function PsychologistLandingPage() {

    const { y: scrollY, progress } = useSmoothScroll();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [bookingSent, setBookingSent] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");

    const [formData, setFormData] = useState({
        modalidade: "Online (Videochamada)",
        horario: "Manhã"
    });

    // ÁREAS DEMONSTRATIVAS

    const specialties = [
        {
            title: "Psicologia Clínica e Saúde Mental",
            desc: "Exemplo de acompanhamento voltado ao acolhimento emocional, autoconhecimento e qualidade de vida.",
            icon: <CareHandsBrainSVG size={58} />
        },
        {
            title: "Infância e Adolescência",
            desc: "Exemplo de atuação voltada ao desenvolvimento emocional durante a infância e a adolescência.",
            icon: <GrowthHeadSVG size={58} />
        },
        {
            title: "Relacionamentos e Família",
            desc: "Exemplo de acompanhamento para fortalecimento de vínculos familiares e comunicação interpessoal.",
            icon: <ClarityBookSVG size={58} />
        },
        {
            title: "Desenvolvimento Humano e Saúde",
            desc: "Exemplo de atuação voltada ao desenvolvimento pessoal e ao bem-estar emocional.",
            icon: <UmbrellaProtectionSVG size={58} />
        }
    ];

    // EXPERIÊNCIAS COMPLETAMENTE FICTÍCIAS

    const experiences = [
        {
            period: "Período ilustrativo A",
            role: "Estágio em Psicologia",
            org: "Instituto Fictício de Bem-Estar",
            detail: "Experiência demonstrativa em atividades de acolhimento e desenvolvimento emocional."
        },
        {
            period: "Período ilustrativo B",
            role: "Projeto de Desenvolvimento Humano",
            org: "Centro Fictício Horizonte",
            detail: "Participação ilustrativa em projetos educacionais e atividades de desenvolvimento pessoal."
        },
        {
            period: "Período ilustrativo C",
            role: "Projeto de Convivência Comunitária",
            org: "Centro Comunitário Exemplo",
            detail: "Atividades demonstrativas relacionadas à convivência, comunicação e integração social."
        },
        {
            period: "Período ilustrativo D",
            role: "Projeto de Organização Institucional",
            org: "Instituição Demonstrativa Alfa",
            detail: "Exemplo de organização de atividades, planejamento e suporte institucional."
        }
    ];

    // FORMAÇÕES COMPLETAMENTE FICTÍCIAS

    const education = [
        {
            period: "Formação ilustrativa",
            course: "Graduação em Psicologia",
            institution: PERFIL.faculdade
        },
        {
            period: "Curso demonstrativo",
            course: "Desenvolvimento Humano e Educação",
            institution: "Instituto Fictício de Educação"
        },
        {
            period: "Formação complementar",
            course: "Gestão e Desenvolvimento Pessoal",
            institution: "Centro Educacional Exemplo"
        }
    ];

    // ABERTURA DO MODAL

    const handleOpenBooking = () => {
        if (isSubmitting) return;

        setSubmitError("");
        setBookingSent(false);
        setIsModalOpen(true);
    };

    const handleCloseBooking = () => {
        if (!isSubmitting) {
            setIsModalOpen(false);
        }
    };

    // ENVIO DE SOLICITAÇÃO FICTÍCIA

    const handleFormSubmit = async (e) => {

        e.preventDefault();

        if (isSubmitting) return;

        setIsSubmitting(true);
        setSubmitError("");

        try {

            const turnos = {
                "Manhã": "manha",
                "Tarde": "tarde",
                "Noite": "noite"
            };

            const resposta = await fetch(PERFIL.api, {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    nome: PERFIL.paciente,
                    whatsapp: PERFIL.telefone,

                    modalidade:
                        formData.modalidade === "Presencial"
                            ? "presencial"
                            : "online",

                    turno: turnos[formData.horario]
                })
            });

            const dados = await resposta.json();

            if (!resposta.ok || !dados.sucesso) {
                throw new Error(
                    dados.mensagem || "Falha no envio."
                );
            }

            setBookingSent(true);

        } catch (erro) {

            setSubmitError(
                erro instanceof TypeError
                    ? "Não foi possível conectar ao servidor."
                    : erro.message
            );

        } finally {

            setIsSubmitting(false);

        }
    };

    return (

        <div className="app-wrapper">

            {/* BARRA DE PROGRESSO */}

            <div
                className="scroll-progress-bar"
                style={{ width: `${progress}%` }}
            />

            {/* ILUSTRAÇÕES FLUTUANTES */}

            <div
                className="floating-illustrations-layer"
                aria-hidden="true"
            >

                <div
                    className="floating-figure"
                    style={{
                        top: "14%",
                        left: "4%",
                        transform: `translate3d(0, ${scrollY * 0.18}px, 0) rotate(${scrollY * 0.04}deg)`
                    }}
                >
                    <GrowthHeadSVG size={115} />
                </div>

                <div
                    className="floating-figure"
                    style={{
                        top: "26%",
                        right: "5%",
                        transform: `translate3d(${Math.sin(scrollY * 0.005) * 25}px, ${-scrollY * 0.14}px, 0)`
                    }}
                >
                    <CareHandsBrainSVG size={125} />
                </div>

                <div
                    className="floating-figure"
                    style={{
                        top: "58%",
                        left: "6%",
                        transform: `translate3d(0, ${-scrollY * 0.12}px, 0) rotate(${scrollY * 0.05}deg)`
                    }}
                >
                    <UmbrellaProtectionSVG size={120} />
                </div>

                <div
                    className="floating-figure"
                    style={{
                        top: "78%",
                        right: "7%",
                        transform: `translate3d(0, ${-scrollY * 0.16}px, 0)`
                    }}
                >
                    <ClarityBookSVG size={115} />
                </div>

            </div>

            {/* MENU DE NAVEGAÇÃO */}

            <nav className="navbar">

                <a href="#inicio" className="brand">
                    <span className="brand-dot" />
                    Helena Psicologia
                </a>

                <ul className="nav-links">
                    <li><a href="#sobre">Sobre Mim</a></li>
                    <li><a href="#atuacao">Áreas de Atuação</a></li>
                    <li><a href="#experiencia">Experiência</a></li>
                    <li><a href="#contato">Contato</a></li>
                </ul>

                <button
                    className="btn-primary"
                    onClick={handleOpenBooking}
                >
                    Simular Agendamento
                </button>

            </nav>

            {/* SEÇÃO PRINCIPAL */}

            <section id="inicio" className="hero">

                <div className="container hero-grid">

                    <div>

                        <span className="section-tag">
                            Projeto fictício de portfólio
                        </span>

                        <h1>
                            {PERFIL.nome}: cuidado, escuta e{" "}
                            <span>acolhimento</span>.
                        </h1>

                        <p>
                            Uma demonstração de plataforma digital
                            para psicologia, desenvolvimento humano
                            e gestão de atendimentos.
                        </p>

                        <p>
                            Todos os dados profissionais apresentados
                            são fictícios. Este projeto não oferece
                            atendimento psicológico real.
                        </p>

                        <div className="highlights-strip">

                            <span className="highlight-chip">
                                🎓 Formação Demonstrativa
                            </span>

                            <span className="highlight-chip">
                                🧠 Psicologia e Saúde Mental
                            </span>

                            <span className="highlight-chip">
                                👧 Desenvolvimento Humano
                            </span>

                            <span className="highlight-chip">
                                ❤️ Relacionamentos e Família
                            </span>

                        </div>

                        <div className="hero-actions">

                            <button
                                className="btn-primary"
                                onClick={handleOpenBooking}
                            >
                                Simular Atendimento
                            </button>

                            <a
                                href="#experiencia"
                                className="btn-outline"
                            >
                                Ver Experiência e Formação
                            </a>

                        </div>

                    </div>

                    <div className="hero-visual-stage">

                        <div
                            className="hero-card-center"
                            style={{
                                transform: `translate3d(0, ${scrollY * -0.06}px, 0) rotate(${scrollY * 0.01}deg)`
                            }}
                        >

                            <CareHandsBrainSVG size={110} />

                            <h3>Acolhimento Psicossocial</h3>

                            <p>
                                Olhar atento às pessoas,
                                às famílias e aos vínculos.
                            </p>

                        </div>

                        <div
                            className="orbit-badge"
                            style={{
                                top: "12px",
                                left: "0px",
                                transform: `translate3d(${scrollY * 0.08}px, ${scrollY * 0.05}px, 0)`
                            }}
                        >

                            <GrowthHeadSVG size={38} />
                            <span>Infância & Juventude</span>

                        </div>

                        <div
                            className="orbit-badge"
                            style={{
                                bottom: "18px",
                                right: "0px",
                                transform: `translate3d(${-scrollY * 0.08}px, ${-scrollY * 0.04}px, 0)`
                            }}
                        >

                            <ClarityBookSVG size={38} />
                            <span>Família & Vínculos</span>

                        </div>

                    </div>

                </div>

            </section>

            {/* SOBRE MIM */}

            <section id="sobre" className="about-section">

                <div className="container about-grid">

                    <div
                        className="about-illustration-box"
                        style={{
                            transform: `translate3d(0, ${Math.max(-25, Math.min(25, (scrollY - 550) * -0.05))}px, 0)`
                        }}
                    >

                        <ProfileSVG />

                        <h3 style={{ marginTop: "1rem" }}>
                            {PERFIL.nome}
                        </h3>

                        <p style={{
                            color: "var(--text-muted)",
                            fontSize: "0.95rem"
                        }}>
                            Perfil profissional fictício
                        </p>

                        <span className="badge-pill">
                            Projeto Demonstrativo
                        </span>

                    </div>

                    <div className="about-content">

                        <span className="section-tag">
                            Sobre Mim
                        </span>

                        <h2>
                            Uma trajetória ilustrativa de cuidado
                            e desenvolvimento humano.
                        </h2>

                        <p>
                            Helena Martins é uma personagem fictícia
                            criada exclusivamente para demonstrar
                            as funcionalidades deste sistema.
                        </p>

                        <p>
                            Sua formação, experiências e informações
                            profissionais são exemplos educacionais
                            e não representam uma profissional real.
                        </p>

                        <div className="pillars-list">

                            <div className="pillar-item">
                                🧠 Psicologia e Saúde Mental
                            </div>

                            <div className="pillar-item">
                                👧 Infância e Adolescência
                            </div>

                            <div className="pillar-item">
                                ❤️ Relacionamentos e Família
                            </div>

                            <div className="pillar-item">
                                🎓 Formação Demonstrativa
                            </div>

                        </div>

                    </div>

                </div>

            </section>

            {/* ÁREAS DE ATUAÇÃO */}

            <section id="atuacao">

                <div className="container">

                    <div className="section-header">

                        <span className="section-tag">
                            Áreas de Atuação
                        </span>

                        <h2>
                            Cuidado em diferentes fases da vida
                        </h2>

                        <p>
                            Exemplos fictícios de áreas profissionais
                            para demonstração da plataforma.
                        </p>

                    </div>

                    <div className="cards-grid">

                        {specialties.map((item, idx) => {

                            const offset =
                                ((scrollY - 1100) * 0.03) *
                                (idx % 2 === 0 ? 1 : -1);

                            const clampedOffset =
                                Math.max(-18, Math.min(18, offset));

                            return (

                                <div
                                    key={item.title}
                                    className="topic-card"
                                    style={{
                                        transform: `translate3d(0, ${clampedOffset}px, 0)`
                                    }}
                                >

                                    <div className="topic-icon-wrap">
                                        {item.icon}
                                    </div>

                                    <h3>{item.title}</h3>

                                    <p>{item.desc}</p>

                                </div>

                            );
                        })}

                    </div>

                </div>

            </section>

            {/* EXPERIÊNCIAS E FORMAÇÕES */}

            <section id="experiencia">

                <div className="container two-col-section">

                    <div>

                        <span className="section-tag">
                            Experiência Fictícia
                        </span>

                        <h2 className="col-heading">
                            Vivências Profissionais
                        </h2>

                        <div className="timeline">

                            {experiences.map((exp, idx) => (

                                <div
                                    key={exp.role}
                                    className="timeline-item"
                                    style={{
                                        transform: `translate3d(${Math.max(-15, Math.min(15, (scrollY - (1650 + idx * 110)) * 0.02))}px, 0, 0)`
                                    }}
                                >

                                    <span className="timeline-year">
                                        {exp.period}
                                    </span>

                                    <h3>{exp.role}</h3>

                                    <div className="timeline-org">
                                        {exp.org}
                                    </div>

                                    <p>{exp.detail}</p>

                                </div>

                            ))}

                        </div>

                    </div>

                    <div>

                        <span className="section-tag">
                            Formação Fictícia
                        </span>

                        <h2 className="col-heading">
                            Educação e Graduações
                        </h2>

                        {education.map((edu) => (

                            <div
                                key={edu.course}
                                className="education-card"
                            >

                                <div className="period">
                                    {edu.period}
                                </div>

                                <h3>{edu.course}</h3>

                                <div className="inst">
                                    {edu.institution}
                                </div>

                            </div>

                        ))}

                    </div>

                </div>

            </section>

            {/* CONTATO */}

            <section id="contato">

                <div className="container">

                    <div className="contact-box">

                        <div>

                            <h2>
                                Experimente nosso sistema de agendamento
                            </h2>

                            <p>
                                Simule uma solicitação utilizando
                                exclusivamente informações fictícias.
                                Nenhum atendimento real será realizado.
                            </p>

                            <button
                                className="btn-amber"
                                onClick={handleOpenBooking}
                            >
                                Simular Horário Agora
                            </button>

                        </div>

                        <div className="contact-details">

                            <div className="contact-detail-item">
                                <strong>Perfil:</strong>{" "}
                                {PERFIL.nome}
                            </div>

                            <div className="contact-detail-item">
                                <strong>Formação:</strong>{" "}
                                {PERFIL.faculdade}
                            </div>

                            <div className="contact-detail-item">
                                <strong>Finalidade:</strong>{" "}
                                Projeto educacional e portfólio
                            </div>

                            <div className="contact-detail-item">
                                <strong>Modalidades:</strong>{" "}
                                Online e presencial — simulação
                            </div>

                            <div className="contact-detail-item">
                                <strong>E-mail ilustrativo:</strong>{" "}
                                contato@example.com
                            </div>

                        </div>

                    </div>

                </div>

            </section>

            {/* RODAPÉ */}

            <footer>

                <p>
                    © {new Date().getFullYear()} Helena Psicologia
                    — Projeto Full Stack Demonstrativo.
                </p>

                <p>
                    Todos os nomes, instituições e informações
                    profissionais são fictícios.
                </p>

                <p>
                    Este projeto não oferece atendimento
                    psicológico real.
                </p>

            </footer>

            {/* MODAL DE AGENDAMENTO */}

            {isModalOpen && (

                <div
                    className="modal-backdrop"
                    onClick={handleCloseBooking}
                >

                    <div
                        className="modal-card"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Agendamento demonstrativo"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <button
                            type="button"
                            className="modal-close"
                            onClick={handleCloseBooking}
                            aria-label="Fechar janela"
                            disabled={isSubmitting}
                        >
                            ✕
                        </button>

                        {!bookingSent ? (

                            <>

                                <span className="section-tag">
                                    Agendamento Demonstrativo
                                </span>

                                <h3 style={{
                                    fontSize: "1.6rem",
                                    marginBottom: "0.4rem"
                                }}>
                                    Solicitar Horário
                                </h3>

                                <p style={{
                                    color: "var(--text-muted)",
                                    fontSize: "0.9rem",
                                    marginBottom: "1.2rem"
                                }}>
                                    Os dados abaixo são fictícios.
                                    Não informe dados pessoais reais.
                                </p>

                                <form onSubmit={handleFormSubmit}>

                                    <div className="form-group">

                                        <label htmlFor="demoNome">
                                            Nome fictício
                                        </label>

                                        <input
                                            id="demoNome"
                                            type="text"
                                            value={PERFIL.paciente}
                                            readOnly
                                        />

                                    </div>

                                    <div className="form-group">

                                        <label htmlFor="demoTelefone">
                                            Telefone fictício
                                        </label>

                                        <input
                                            id="demoTelefone"
                                            type="tel"
                                            value={PERFIL.telefone}
                                            readOnly
                                        />

                                    </div>

                                    <div className="form-group">

                                        <label htmlFor="modalidade">
                                            Modalidade Preferida
                                        </label>

                                        <select
                                            id="modalidade"
                                            disabled={isSubmitting}
                                            value={formData.modalidade}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    modalidade: e.target.value
                                                })
                                            }
                                        >

                                            <option>
                                                Online (Videochamada)
                                            </option>

                                            <option>
                                                Presencial
                                            </option>

                                        </select>

                                    </div>

                                    <div className="form-group">

                                        <label htmlFor="horario">
                                            Turno de Preferência
                                        </label>

                                        <select
                                            id="horario"
                                            disabled={isSubmitting}
                                            value={formData.horario}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    horario: e.target.value
                                                })
                                            }
                                        >

                                            <option>Manhã</option>
                                            <option>Tarde</option>
                                            <option>Noite</option>

                                        </select>

                                    </div>

                                    {submitError && (

                                        <p
                                            role="alert"
                                            style={{ color: "#B42318" }}
                                        >
                                            {submitError}
                                        </p>

                                    )}

                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="btn-primary"
                                        style={{
                                            width: "100%",
                                            justifyContent: "center",
                                            marginTop: "0.5rem"
                                        }}
                                    >

                                        {isSubmitting
                                            ? "Enviando..."
                                            : "Confirmar Simulação"}

                                    </button>

                                </form>

                            </>

                        ) : (

                            <div style={{
                                textAlign: "center",
                                padding: "1.5rem 0"
                            }}>

                                <GrowthHeadSVG size={95} />

                                <h3 style={{
                                    fontSize: "1.6rem",
                                    marginTop: "1rem"
                                }}>
                                    Simulação Enviada!
                                </h3>

                                <p style={{
                                    color: "var(--text-muted)",
                                    margin: "0.8rem 0 1.5rem"
                                }}>

                                    A solicitação fictícia foi
                                    registrada no sistema.

                                    Nenhum atendimento real
                                    foi agendado.

                                </p>

                                <button
                                    className="btn-primary"
                                    onClick={handleCloseBooking}
                                >
                                    Voltar ao Site
                                </button>

                            </div>

                        )}

                    </div>

                </div>

            )}

        </div>

    );
}

// INICIALIZAÇÃO DO REACT

const root = ReactDOM.createRoot(
    document.getElementById("root")
);

root.render(<PsychologistLandingPage />);
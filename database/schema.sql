-- =====================================================
-- PROJETO PSICOLOGA
-- Sistema de Psicologia e Gestao de Agendamentos
-- Banco de dados: MySQL 8.0+
-- Estrutura publica para fins educacionais
-- Sem dados pessoais ou credenciais
-- =====================================================

CREATE DATABASE IF NOT EXISTS psicologa
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE psicologa;

-- =====================================================
-- 1. TABELA PSICOLOGO
-- =====================================================

CREATE TABLE IF NOT EXISTS psicologo (
    id_psicologo INT NOT NULL AUTO_INCREMENT,
    nome VARCHAR(150) NOT NULL,
    crp VARCHAR(20) DEFAULT NULL,
    email VARCHAR(150) NOT NULL,
    senha_hash VARCHAR(255) NOT NULL,
    criado_em TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id_psicologo),
    UNIQUE KEY email (email),
    UNIQUE KEY crp (crp)

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 2. TABELA PACIENTE
-- =====================================================

CREATE TABLE IF NOT EXISTS paciente (
    id_paciente INT NOT NULL AUTO_INCREMENT,
    id_psicologo INT NOT NULL,
    nome_completo VARCHAR(150) NOT NULL,
    data_nascimento DATE NOT NULL,
    telefone VARCHAR(20) NOT NULL,
    email VARCHAR(150) DEFAULT NULL,
    cpf CHAR(11) DEFAULT NULL,
    relato_inicial TEXT,
    data_inicio DATE NOT NULL,
    criado_em TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id_paciente),
    UNIQUE KEY cpf (cpf),
    KEY id_psicologo (id_psicologo),

    CONSTRAINT paciente_ibfk_1
        FOREIGN KEY (id_psicologo)
        REFERENCES psicologo (id_psicologo)

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 3. TABELA CONSULTA
-- =====================================================

CREATE TABLE IF NOT EXISTS consulta (
    id_consulta INT NOT NULL AUTO_INCREMENT,
    id_paciente INT NOT NULL,
    id_psicologo INT NOT NULL,
    data_consulta DATETIME NOT NULL,

    status ENUM(
        'agendada',
        'compareceu',
        'faltou',
        'cancelada'
    ) NOT NULL DEFAULT 'agendada',

    observacoes TEXT,
    criado_em TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id_consulta),
    UNIQUE KEY id_psicologo (id_psicologo, data_consulta),
    KEY id_paciente (id_paciente),

    CONSTRAINT consulta_ibfk_1
        FOREIGN KEY (id_paciente)
        REFERENCES paciente (id_paciente),

    CONSTRAINT consulta_ibfk_2
        FOREIGN KEY (id_psicologo)
        REFERENCES psicologo (id_psicologo)

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 4. TABELA EVOLUCAO
-- =====================================================

CREATE TABLE IF NOT EXISTS evolucao (
    id_evolucao INT NOT NULL AUTO_INCREMENT,
    id_paciente INT NOT NULL,
    id_psicologo INT NOT NULL,
    id_consulta INT DEFAULT NULL,
    data_evolucao DATE NOT NULL,
    conteudo TEXT NOT NULL,
    criado_em TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id_evolucao),
    KEY id_paciente (id_paciente),
    KEY id_psicologo (id_psicologo),
    KEY id_consulta (id_consulta),

    CONSTRAINT evolucao_ibfk_1
        FOREIGN KEY (id_paciente)
        REFERENCES paciente (id_paciente),

    CONSTRAINT evolucao_ibfk_2
        FOREIGN KEY (id_psicologo)
        REFERENCES psicologo (id_psicologo),

    CONSTRAINT evolucao_ibfk_3
        FOREIGN KEY (id_consulta)
        REFERENCES consulta (id_consulta)
        ON DELETE SET NULL

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 5. TABELA SOLICITACAO DE AGENDAMENTO
-- =====================================================

CREATE TABLE IF NOT EXISTS solicitacao_agendamento (
    id_solicitacao INT NOT NULL AUTO_INCREMENT,
    id_psicologo INT NOT NULL,
    nome VARCHAR(150) NOT NULL,
    whatsapp VARCHAR(20) NOT NULL,

    modalidade ENUM(
        'online',
        'presencial'
    ) NOT NULL,

    turno ENUM(
        'manha',
        'tarde',
        'noite'
    ) NOT NULL,

    status ENUM(
        'pendente',
        'contatada',
        'agendada',
        'recusada',
        'cancelada'
    ) NOT NULL DEFAULT 'pendente',

    criado_em TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id_solicitacao),
    KEY id_psicologo (id_psicologo),
    KEY idx_status (status),
    KEY idx_criado_em (criado_em),

    CONSTRAINT solicitacao_agendamento_ibfk_1
        FOREIGN KEY (id_psicologo)
        REFERENCES psicologo (id_psicologo)

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- FIM DA ESTRUTURA DO BANCO DE DADOS
-- =====================================================
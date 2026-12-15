# 🧠 Helena Psicologia — Sistema de Gestão Psicológica

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)

**Versão:** 1.0.0 — Desenvolvimento educacional

**Desenvolvedor:** Reuel Pombo

**Categoria:** Aplicação Web Full Stack

**Status:** Em desenvolvimento e validação técnica.

---

## 1. Sobre o projeto

O Helena Psicologia é um sistema Full Stack desenvolvido com o objetivo de simular a digitalização e a automatização dos processos administrativos de um consultório de psicologia.

A aplicação possui uma interface pública, destinada à apresentação profissional e ao recebimento de solicitações de agendamento, e uma interface administrativa, destinada ao gerenciamento de pacientes, consultas e registros de acompanhamento.

O projeto foi desenvolvido para fins acadêmicos, aprendizado prático e composição de portfólio profissional, utilizando exclusivamente informações fictícias.

Não se trata de um sistema homologado para utilização clínica real.

## 2. Objetivos do desenvolvimento

- Aplicar conhecimentos de desenvolvimento Full Stack.
- Compreender a comunicação entre Front-end, Back-end e banco de dados.
- Desenvolver uma API REST utilizando Node.js e Express.
- Implementar operações CRUD.
- Trabalhar com bancos de dados relacionais.
- Compreender autenticação e autorização de usuários.
- Desenvolver interfaces administrativas.
- Aplicar conceitos de organização e arquitetura de software.
- Utilizar Git e GitHub para versionamento.
- Compreender os requisitos necessários para transformar um protótipo em um produto comercial.

## 3. Tecnologias utilizadas

| Tecnologia | Finalidade |
|---|---|
| HTML5 | Estruturação das interfaces |
| CSS3 | Estilização e responsividade |
| JavaScript | Manipulação do DOM e regras de interação |
| React | Componentização da interface pública |
| Node.js | Ambiente de execução do Back-end |
| Express.js | Servidor HTTP e gerenciamento de rotas |
| MySQL | Banco de dados relacional |
| MySQL2 | Comunicação entre Node.js e MySQL |
| JWT | Autenticação administrativa |
| Bcrypt | Hash de senhas |
| Dotenv | Gerenciamento de variáveis de ambiente |
| Git | Controle de versionamento |
| GitHub | Hospedagem do código-fonte |
| VS Code | Ambiente de desenvolvimento |
| MySQL Workbench | Administração do banco de dados |

## 4. Arquitetura do sistema

A aplicação utiliza uma arquitetura cliente-servidor, organizada em três camadas principais.

### Camada de apresentação — Front-end

Responsável pela interface pública, formulários, painel administrativo, tabelas, filtros e interações com o usuário.

### Camada de aplicação — Back-end

Responsável pelo processamento das requisições HTTP, autenticação, validação dos dados, regras de negócio e comunicação com o banco de dados.

### Camada de persistência — Banco de dados

Responsável pelo armazenamento estruturado das informações, utilizando tabelas relacionais, chaves primárias, chaves estrangeiras e restrições de integridade.

Fluxo simplificado:

**Usuário → Front-end → API REST → Back-end → MySQL**

O servidor processa as solicitações e retorna os resultados ao Front-end em formato JSON.

## 5. Funcionalidades desenvolvidas

### 5.1. Landing page

- [x] Página de apresentação profissional.
- [x] Apresentação das áreas de atuação.
- [x] Informações sobre serviços.
- [x] Interface visual personalizada.
- [x] Formulário de solicitação de agendamento.
- [x] Comunicação com o Back-end.
- [x] Persistência das solicitações no MySQL.
- [ ] Revisão completa de acessibilidade.
- [ ] Testes de responsividade em diferentes dispositivos.

### 5.2. Autenticação administrativa

- [x] Interface de login.
- [x] Validação de credenciais.
- [x] Utilização de hash de senha.
- [x] Implementação de JWT.
- [x] Middleware de autenticação.
- [x] Verificação de sessão.
- [x] Encerramento de sessão.
- [x] Redirecionamento de usuários não autenticados.
- [ ] Revisão profissional da arquitetura de autenticação.
- [ ] Revisão do gerenciamento e da expiração de sessões.
- [ ] Revisão das configurações de cookies e tokens.
- [ ] Proteção avançada contra tentativas de acesso indevido.
- [ ] Recuperação de senha.
- [ ] Autenticação multifator.

A autenticação existente é uma implementação educacional inicial e deverá passar por avaliação técnica antes de qualquer utilização comercial.

### 5.3. Dashboard administrativo

- [x] Menu lateral de navegação.
- [x] Identificação demonstrativa do profissional.
- [x] Indicadores de solicitações recebidas.
- [x] Indicadores de solicitações pendentes.
- [x] Indicadores de pacientes cadastrados.
- [x] Indicadores de consultas.
- [x] Atualização dinâmica das informações.
- [x] Comunicação com a API REST.
- [x] Exibição dos registros armazenados no banco.
- [ ] Gráficos estatísticos.
- [ ] Relatórios administrativos.
- [ ] Exportação de informações.

### 5.4. Gerenciamento de solicitações

- [x] Recebimento das solicitações enviadas pela landing page.
- [x] Listagem das solicitações.
- [x] Pesquisa por nome e telefone demonstrativos.
- [x] Filtro por modalidade.
- [x] Filtro por status.
- [x] Alteração de status.
- [x] Simulação de contato.
- [x] Preenchimento do cadastro de paciente a partir de uma solicitação.
- [x] Persistência das alterações no MySQL.
- [ ] Integração oficial com serviços de mensagens.
- [ ] Notificações automáticas.
- [ ] Histórico de alterações de status.

Os contatos realizados nesta versão são exclusivamente simulados.

### 5.5. Gerenciamento de pacientes — CRUD

- [x] Cadastro de pacientes fictícios.
- [x] Consulta dos pacientes cadastrados.
- [x] Pesquisa de pacientes.
- [x] Edição dos registros.
- [x] Remoção de pacientes, sujeita às restrições do banco.
- [x] Registro de informações cadastrais.
- [x] Registro de relato inicial demonstrativo.
- [x] Integração com o MySQL.
- [x] Confirmação antes da remoção, implementada na versão mais recente.
- [ ] Paginação dos registros.
- [ ] Arquivamento de pacientes.
- [ ] Histórico de alterações cadastrais.
- [ ] Revisão das regras de exclusão e retenção de dados.

Operações CRUD aplicadas:

| Operação | Descrição | Método HTTP |
|---|---|---|
| Create | Cadastrar paciente | POST |
| Read | Consultar pacientes | GET |
| Update | Atualizar paciente | PATCH |
| Delete | Remover paciente | DELETE |

### 5.6. Agenda de consultas

- [x] Cadastro de consultas.
- [x] Seleção de pacientes cadastrados.
- [x] Definição de data e horário.
- [x] Listagem de consultas.
- [x] Edição de consultas.
- [x] Alteração de status.
- [x] Filtro por paciente.
- [x] Filtro por data.
- [x] Filtro por status.
- [x] Registro de observações.
- [x] Restrição de horários exatamente duplicados.
- [x] Persistência no MySQL.
- [ ] Validação completa de datas passadas e futuras.
- [ ] Controle de duração das consultas.
- [ ] Prevenção de sobreposição de horários.
- [ ] Reutilização de horários de consultas canceladas.
- [ ] Visualização em formato de calendário.
- [ ] Notificações e lembretes automáticos.

Status disponíveis:

- Agendada.
- Compareceu.
- Faltou.
- Cancelada.

### 5.7. Prontuários e evoluções

Módulo implementado recentemente, aguardando validação integrada.

- [x] Interface de registro de evoluções.
- [x] Seletor de pacientes cadastrados.
- [x] Seleção de consultas relacionadas ao paciente.
- [x] Vínculo opcional com uma consulta.
- [x] Registro da data de evolução.
- [x] Campo de descrição do acompanhamento.
- [x] Interface de histórico individual.
- [x] Implementação das rotas de consulta e cadastro.
- [x] Validação inicial dos dados recebidos.
- [x] Verificação de vínculo entre paciente, consulta e profissional no Back-end.
- [x] Implementação da integração com a tabela de evoluções.
- [ ] Confirmação do funcionamento completo com o MySQL.
- [ ] Testes de isolamento entre pacientes e profissionais.
- [ ] Histórico de revisões e retificações.
- [ ] Auditoria de acessos aos prontuários.
- [ ] Exportação de prontuários.
- [ ] Revisão das exigências legais e profissionais.

Nesta versão, os registros de evolução não possuem opções de edição ou exclusão, visando preservar o histórico original.

### 5.8. Configurações administrativas

- [x] Interface de configurações.
- [x] Exibição de informações demonstrativas do profissional.
- [x] Identificação da versão do sistema.
- [x] Preferência visual de alto contraste.
- [x] Implementação do armazenamento local da preferência visual.
- [ ] Validação da implementação mais recente.
- [ ] Alteração de dados profissionais.
- [ ] Alteração segura de senha.
- [ ] Gerenciamento de usuários.
- [ ] Controle de níveis de acesso.
- [ ] Personalização avançada da interface.

## 6. Banco de dados

O sistema utiliza MySQL e uma estrutura relacional denominada `psicologa`.

### Tabelas desenvolvidas

| Tabela | Responsabilidade |
|---|---|
| psicologo | Informações e credenciais do profissional |
| paciente | Cadastro dos pacientes |
| consulta | Gerenciamento das consultas |
| evolucao | Registros de acompanhamento |
| solicitacao_agendamento | Solicitações recebidas pela página pública |

### Relacionamentos

- Um psicólogo pode possuir vários pacientes.
- Um psicólogo pode possuir várias consultas.
- Um psicólogo pode receber várias solicitações.
- Um paciente pode possuir várias consultas.
- Um paciente pode possuir várias evoluções.
- Uma evolução pode estar vinculada opcionalmente a uma consulta.

### Conceitos de banco de dados aplicados

- Chaves primárias — Primary Keys.
- Chaves estrangeiras — Foreign Keys.
- Relacionamentos de um para muitos.
- Restrições UNIQUE.
- Campos ENUM.
- Integridade referencial.
- Consultas SQL parametrizadas.
- Operações SELECT, INSERT, UPDATE e DELETE.
- Controle de permissões do usuário da aplicação.
- Registro de datas de criação e atualização.

### Melhorias futuras no banco

- Implementação de migrations.
- Implementação de seeds com dados fictícios.
- Revisão dos índices.
- Revisão das permissões.
- Automatização de backups.
- Testes de restauração.
- Auditoria das operações.
- Revisão das políticas de retenção de informações.

## 7. API REST

A comunicação entre o Front-end e o Back-end é realizada por meio de requisições HTTP.

### Autenticação

| Método | Endpoint | Finalidade |
|---|---|---|
| GET | /api/auth/me | Verificar sessão |
| POST | /api/auth/logout | Encerrar sessão |

### Dashboard

| Método | Endpoint | Finalidade |
|---|---|---|
| GET | /api/dashboard/resumo | Consultar indicadores |
| GET | /api/dashboard/agendamentos | Listar solicitações |
| PATCH | /api/dashboard/agendamentos/:id/status | Alterar status |

### Pacientes

| Método | Endpoint | Finalidade |
|---|---|---|
| GET | /api/dashboard/pacientes | Listar pacientes |
| POST | /api/dashboard/pacientes | Cadastrar paciente |
| PATCH | /api/dashboard/pacientes/:id | Atualizar paciente |
| DELETE | /api/dashboard/pacientes/:id | Remover paciente |

### Consultas

| Método | Endpoint | Finalidade |
|---|---|---|
| GET | /api/dashboard/consultas | Listar consultas |
| POST | /api/dashboard/consultas | Cadastrar consulta |
| PATCH | /api/dashboard/consultas/:id | Atualizar consulta |

### Prontuários

| Método | Endpoint | Finalidade |
|---|---|---|
| GET | /api/dashboard/evolucoes?id_paciente=ID | Consultar histórico |
| POST | /api/dashboard/evolucoes | Registrar evolução |

A documentação acima apresenta as principais rotas administrativas utilizadas pelo Front-end. A documentação completa da API, incluindo parâmetros, respostas, códigos de erro e rotas públicas, ainda deverá ser consolidada.

## 8. Estrutura principal do projeto

    projeto-psicologa/
    |
    |-- admin/
    |   |-- index.html
    |   |-- login.js
    |   |-- dashboard.html
    |   |-- dashboard.js
    |   |-- admin.css
    |
    |-- backend/
    |   |-- middleware/
    |   |   |-- auth.js
    |   |-- routes/
    |   |   |-- auth.routes.js
    |   |-- src/
    |   |-- database.js
    |   |-- criar-senha.js
    |   |-- server.js
    |   |-- package.json
    |   |-- package-lock.json
    |   |-- .env.example
    |
    |-- database/
    |   |-- schema.sql
    |
    |-- public/
    |   |-- index.html
    |   |-- app.js
    |   |-- style.css
    |
    |-- .gitignore
    |-- README.md

O arquivo `.env` e a pasta `node_modules` são utilizados localmente e não devem ser publicados no repositório.

## 9. Como executar o projeto

### Pré-requisitos

- Node.js.
- NPM.
- MySQL Server.
- MySQL Workbench ou outro cliente SQL.
- Git.
- Navegador atualizado.

### Etapa 1 — Clonar o repositório

Copiar a URL do repositório utilizando o botão Code do GitHub e executar:

    git clone URL_DO_REPOSITORIO

Entrar na pasta do projeto.

### Etapa 2 — Configurar o banco de dados

Importar o arquivo:

    database/schema.sql

Criar um usuário MySQL específico para a aplicação e configurar as permissões necessárias.

### Etapa 3 — Instalar as dependências

    cd backend
    npm install

### Etapa 4 — Configurar as variáveis de ambiente

Criar um arquivo `.env` utilizando o `.env.example` como referência.

Configurar as informações de conexão com o MySQL, porta do servidor e segredo utilizado na autenticação.

Não utilizar credenciais reais de outros ambientes.

### Etapa 5 — Criar o usuário administrativo

Utilizar o procedimento de criação de credenciais demonstrativas do projeto, incluindo o script `criar-senha.js`, conforme sua configuração.

As credenciais administrativas deverão ser fornecidas separadamente e não deverão ser publicadas neste README.

### Etapa 6 — Iniciar o servidor

Dentro da pasta backend:

    node server.js

### Etapa 7 — Acessar a aplicação

| Interface | Endereço local |
|---|---|
| Landing page | http://localhost:3000/ |
| Login administrativo | http://localhost:3000/admin/ |
| Dashboard | http://localhost:3000/admin/dashboard.html |

O acesso ao dashboard depende de uma sessão administrativa válida.

O endereço localhost somente funciona no computador em que o servidor está sendo executado.

## 10. Segurança implementada inicialmente

O projeto já possui alguns mecanismos básicos de segurança:

- Utilização de variáveis de ambiente.
- Exclusão de arquivos sensíveis do versionamento.
- Hash de senhas.
- Autenticação por JWT.
- Middleware de autenticação.
- Verificação de sessão.
- Consultas SQL parametrizadas em operações implementadas.
- Validação de dados em rotas administrativas.
- Utilização de permissões específicas no MySQL.
- Verificação de vínculo entre registros em operações implementadas.
- Renderização de informações dinâmicas utilizando textContent em tabelas administrativas.
- Tratamento de erros.

Essas medidas representam uma implementação inicial e não garantem, isoladamente, a segurança integral da aplicação.

## 11. Segurança — pontos que necessitam de orientação técnica

Um dos principais objetivos da avaliação acadêmica é identificar falhas na arquitetura atual e compreender como implementar corretamente os mecanismos de segurança.

### Autenticação e autorização

- [ ] Revisar a implementação do JWT.
- [ ] Revisar o armazenamento e transporte dos tokens.
- [ ] Revisar a utilização de cookies HttpOnly, Secure e SameSite.
- [ ] Implementar uma estratégia adequada de expiração e revogação de sessões.
- [ ] Revisar a proteção contra CSRF.
- [ ] Implementar controle de acesso baseado em permissões.
- [ ] Revisar a autorização em todas as rotas administrativas.
- [ ] Testar tentativas de acesso sem autenticação.
- [ ] Testar tentativas de acesso a registros pertencentes a outros usuários.

### Proteção da aplicação

- [ ] Revisar a proteção contra SQL Injection.
- [ ] Revisar a proteção contra Cross-Site Scripting — XSS.
- [ ] Implementar ou revisar rate limiting.
- [ ] Revisar os cabeçalhos HTTP de segurança.
- [ ] Revisar a Content Security Policy — CSP.
- [ ] Revisar as configurações de CORS.
- [ ] Revisar a validação e sanitização dos dados.
- [ ] Revisar as dependências e possíveis vulnerabilidades.
- [ ] Implementar monitoramento de atividades suspeitas.

### Proteção das informações

- [ ] Configurar HTTPS no ambiente de produção.
- [ ] Avaliar criptografia dos dados armazenados.
- [ ] Implementar backups protegidos.
- [ ] Implementar logs de auditoria sem exposição de dados sensíveis.
- [ ] Revisar as permissões do banco de dados.
- [ ] Implementar políticas de retenção de informações.
- [ ] Avaliar a separação entre serviços públicos e administrativos.

## 12. LGPD e regulamentação profissional

Por se tratar de uma aplicação relacionada à psicologia, uma eventual versão comercial poderá lidar com dados pessoais sensíveis.

Antes de qualquer utilização real, será necessário avaliar:

- Lei Geral de Proteção de Dados — LGPD.
- Normas aplicáveis do Conselho Federal de Psicologia.
- Sigilo profissional.
- Controle de acesso aos prontuários.
- Bases legais para tratamento de dados.
- Armazenamento e retenção de registros.
- Direitos dos titulares.
- Procedimentos em caso de incidentes de segurança.
- Responsabilidades dos operadores e controladores de dados.

A versão atual não possui certificação, homologação ou avaliação de conformidade legal.

Todos os dados utilizados devem ser fictícios.

## 13. Melhorias de arquitetura e qualidade de código

A estrutura atual foi desenvolvida priorizando o aprendizado e o funcionamento das funcionalidades.

Para versões futuras, pretende-se implementar:

- [ ] Separação das responsabilidades do server.js.
- [ ] Organização das rotas por módulo.
- [ ] Camada de controllers.
- [ ] Camada de services.
- [ ] Camada de repositories.
- [ ] Middlewares centralizados.
- [ ] Tratamento global de erros.
- [ ] Padronização das respostas da API.
- [ ] Modularização do dashboard.js.
- [ ] Reutilização de componentes.
- [ ] Documentação da API com Swagger/OpenAPI.
- [ ] Padronização de código com ESLint e Prettier.
- [ ] Avaliação da adoção de TypeScript.
- [ ] Testes unitários.
- [ ] Testes de integração.
- [ ] Testes automatizados de interface.
- [ ] Integração contínua — CI/CD.

A modularização deverá facilitar a manutenção, escalabilidade e evolução do sistema.

## 14. Deploy e infraestrutura

Atualmente, o projeto foi desenvolvido para execução local.

A implantação completa em produção ainda não foi realizada.

### Etapas futuras

- [ ] Hospedagem do Back-end.
- [ ] Hospedagem do banco de dados.
- [ ] Configuração de domínio personalizado.
- [ ] Configuração de HTTPS.
- [ ] Gerenciamento seguro das variáveis de ambiente.
- [ ] Separação entre desenvolvimento e produção.
- [ ] Monitoramento de disponibilidade.
- [ ] Automatização de backups.
- [ ] Configuração de pipeline de deploy.
- [ ] Avaliação de Docker.
- [ ] Avaliação de uma versão administrativa desktop utilizando Electron.

O GitHub é utilizado para versionamento e disponibilização do código-fonte.

O GitHub Pages, isoladamente, não executa o Back-end Node.js nem o banco de dados MySQL.

## 15. Status geral do desenvolvimento

| Módulo | Status |
|---|---|
| Landing page | Funcional |
| Comunicação Front-end e Back-end | Funcional |
| Banco de dados MySQL | Funcional |
| Autenticação administrativa | Implementação inicial funcional |
| Dashboard | Funcional |
| Solicitações de agendamento | Funcional |
| CRUD de pacientes | Funcional |
| Agenda de consultas | Funcional, com melhorias pendentes |
| Prontuários e evoluções | Implementado, aguardando validação integrada |
| Configurações | Implementação demonstrativa, aguardando validação |
| Segurança avançada | Pendente de revisão |
| Testes automatizados | Pendente |
| Conformidade com a LGPD | Pendente de avaliação |
| Deploy em produção | Pendente |
| Comercialização | Não habilitada |

## 16. Pontos para avaliação do professor

Solicito orientação técnica especialmente nos seguintes aspectos:

1. A arquitetura atual é adequada para uma aplicação Full Stack?
2. A autenticação por JWT foi implementada corretamente?
3. Como melhorar o gerenciamento das sessões administrativas?
4. Como implementar corretamente autenticação e autorização?
5. Como proteger as rotas administrativas contra acessos indevidos?
6. Como organizar o Back-end em controllers, services e repositories?
7. O modelo relacional do banco de dados está adequado?
8. As permissões do usuário MySQL estão corretamente configuradas?
9. Como implementar testes automatizados?
10. Como melhorar a segurança do armazenamento de informações sensíveis?
11. Qual arquitetura seria mais adequada para uma futura versão comercial?
12. Quais práticas profissionais ainda precisam ser incorporadas ao projeto?
13. Como realizar o deploy seguro de uma aplicação Full Stack?

O objetivo desta avaliação é compreender as limitações da implementação atual, identificar erros e aprender as boas práticas utilizadas no desenvolvimento profissional de software.

## 17. Roadmap

### Versão 1.0 — Protótipo educacional

- Landing page.
- API REST.
- Banco de dados relacional.
- Autenticação inicial.
- Dashboard administrativo.
- Gerenciamento de pacientes.
- Agenda de consultas.
- Prontuários demonstrativos.
- Configurações básicas.

### Versão 1.1 — Revisão técnica

- Correção de falhas identificadas pelo professor.
- Revisão da autenticação.
- Revisão da autorização.
- Melhorias na validação de dados.
- Correção das regras da agenda.
- Validação dos módulos mais recentes.
- Refatoração do código.
- Implementação de testes.

### Versão 2.0 — Evolução profissional

- Arquitetura modular.
- Segurança avançada.
- Controle de permissões.
- Auditoria.
- Relatórios.
- Backups automatizados.
- Documentação completa da API.
- Infraestrutura de produção.
- Avaliação de conformidade legal.

### Versão 3.0 — Possível produto comercial

- Avaliação profissional de segurança.
- Validação jurídica e regulamentar.
- Testes de produção.
- Monitoramento.
- Suporte técnico.
- Manutenção contínua.
- Disponibilização comercial condicionada à aprovação dos requisitos anteriores.

## 18. Conhecimentos desenvolvidos

Durante o desenvolvimento deste projeto, foram trabalhados os seguintes conceitos:

- Desenvolvimento Front-end.
- Desenvolvimento Back-end.
- Programação JavaScript.
- Manipulação do DOM.
- Programação assíncrona.
- Async/Await.
- Fetch API.
- JSON.
- Protocolo HTTP.
- APIs REST.
- Operações CRUD.
- Modelagem de bancos de dados.
- SQL.
- Relacionamentos entre tabelas.
- Autenticação.
- Autorização.
- Middlewares.
- Variáveis de ambiente.
- Tratamento de exceções.
- Validação de formulários.
- Controle de versionamento.
- Organização de projetos.
- Identificação e correção de bugs.

## 19. Considerações finais

O Helena Psicologia representa uma aplicação prática dos conhecimentos adquiridos durante o aprendizado de desenvolvimento de sistemas.

O projeto busca demonstrar a capacidade de desenvolver uma aplicação integrada, desde a interface do usuário até a persistência das informações em um banco de dados relacional.

Reconheço que existem aspectos de segurança, arquitetura, testes e infraestrutura que ainda precisam ser aprimorados.

A finalidade da apresentação deste projeto ao professor é receber uma avaliação técnica, compreender os erros existentes e aprender a desenvolver sistemas mais seguros, organizados, escaláveis e preparados para ambientes profissionais.

## 20. Aviso importante

Este projeto é exclusivamente educacional e demonstrativo.

A profissional, os pacientes e os registros apresentados são fictícios.

O sistema não deve ser utilizado para armazenar prontuários reais, informações clínicas ou dados pessoais sensíveis antes de uma avaliação técnica, jurídica e profissional adequada.

## 21. Desenvolvedor

**Reuel Pombo**

Estudante de Desenvolvimento de Sistemas.

Projeto desenvolvido para aprendizado, avaliação acadêmica e portfólio profissional.

---

**Helena Psicologia — Tecnologia aplicada à gestão de consultórios.**

**Desenvolvimento Full Stack | Projeto educacional | Versão 1.0.0**

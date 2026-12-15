# Política de Segurança

## Sobre o projeto

Este projeto é uma aplicação Full Stack desenvolvida
para fins educacionais e apresentação em portfólio.

O ambiente de demonstração utiliza dados fictícios
e não deve armazenar informações clínicas reais.

## Medidas de segurança implementadas

### Autenticação e autorização

- Autenticação baseada em JWT.
- Hash de senhas utilizando bcrypt.
- Cookies HttpOnly.
- Cookies SameSite Strict.
- Cookies Secure em modo de produção.
- Expiração dos tokens de autenticação.
- Verificação de sessão.
- Proteção das rotas administrativas.
- Encerramento de sessão.

### Segurança da API

- Helmet.
- Content Security Policy (CSP).
- Controle de origens permitidas (CORS).
- Rate limiting.
- Limitação do tamanho das requisições.
- Validação de dados no backend.
- Tratamento de erros.
- Restrição de acesso aos arquivos privados.

### Segurança do banco de dados

- Consultas SQL parametrizadas.
- Usuário de aplicação com privilégios limitados.
- Separação entre usuário administrativo e aplicação.
- Chaves primárias e estrangeiras.
- Restrições de integridade referencial.
- Credenciais armazenadas em variáveis de ambiente.

### Segurança do código-fonte

- Exclusão do arquivo .env pelo Git.
- Disponibilização de um .env.example.
- Exclusão de backups e arquivos confidenciais.
- Exclusão de dependências node_modules.
- Auditoria de dependências utilizando npm audit.
- Utilização de dados fictícios na demonstração.

## Testes de segurança realizados

- Acesso não autenticado às rotas protegidas.
- Utilização de tokens JWT inválidos.
- Limitação de tentativas de autenticação.
- Verificação dos atributos dos cookies.
- Validação de campos obrigatórios.
- Validação de números de telefone.
- Validação de modalidade e turno.
- Bloqueio de origens não autorizadas.
- Proteção contra acesso a arquivos privados.
- Logout e histórico do navegador.
- Auditoria de dependências.

Também foram iniciadas verificações complementares
relacionadas a SQL Injection, XSS e CSRF.

## Limitações conhecidas

- A aplicação permanece em desenvolvimento.
- Os testes de segurança são locais e educacionais.
- Não existe certificação independente de segurança.
- A revogação antecipada de tokens JWT ainda
  não foi implementada.
- As verificações de SQL Injection, XSS e CSRF
  necessitam de revisão complementar.
- A configuração HTTPS de produção ainda precisa
  ser validada.
- O rate limiting utiliza armazenamento em memória.
- Não existe garantia de conformidade integral
  com a LGPD.

## Recomendações para produção

Antes de disponibilizar a aplicação em produção:

- Configurar HTTPS.
- Utilizar credenciais exclusivas e fortes.
- Gerar uma chave JWT exclusiva.
- Configurar corretamente as origens permitidas.
- Restringir o acesso ao banco de dados.
- Implementar monitoramento de segurança.
- Implementar backups protegidos.
- Revisar os mecanismos de autenticação.
- Realizar testes de segurança independentes.
- Avaliar a conformidade com a LGPD.
- Manter as dependências atualizadas.

## Comunicação de vulnerabilidades

Caso seja identificada uma vulnerabilidade:

1. Não explore ambientes sem autorização.
2. Não divulgue credenciais ou informações sensíveis.
3. Documente o comportamento identificado.
4. Informe o impacto potencial.
5. Utilize um canal privado de comunicação
   com o responsável pelo projeto.

Não publique detalhes sensíveis de vulnerabilidades
em issues públicas antes da avaliação e correção.

## Privacidade e proteção de dados

O projeto não foi autorizado para armazenamento
de prontuários ou informações clínicas reais.

A utilização em ambientes profissionais exige
avaliação técnica, jurídica e de segurança.

## Considerações finais

A segurança é um processo contínuo.

Este documento será atualizado conforme novas
funcionalidades e mecanismos de proteção forem
implementados.
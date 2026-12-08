# Mubula Tours

## Contexto do produto

A Mubula Tours é uma plataforma concebida para digitalizar a operação de transportes rodoviários interprovinciais em Angola. Reúne necessidades de passageiros, gestores operacionais e administradores num ecossistema de aplicações e serviços separados por responsabilidade.

Este repositório apresenta a camada **Gestão**, usada pela equipa interna para consultar dados, executar operações e manter a disponibilidade do catálogo de viagens.

## Propósito

O painel existe para reduzir o tempo entre uma mudança operacional e a sua aplicação no sistema:

- transformar indicadores isolados em uma visão consolidada;
- permitir controlo rápido de rotas e assentos;
- manter operadoras e tarifários atualizados;
- dar rastreabilidade às alterações administrativas;
- disponibilizar dados protegidos apenas a utilizadores autenticados.

## Perfis previstos

| Perfil              | Finalidade                                         |
| ------------------- | -------------------------------------------------- |
| Super Administrador | Administração ampla do sistema e auditoria         |
| Gestor Operacional  | Operações diárias sobre reservas, assentos e rotas |

O backend deve continuar como autoridade sobre funções, tokens e autorização. A interface não deve receber decisões críticas apenas por esconder ecrãs ou botões.

## Cenários de utilização

### Planeamento diário

Um gestor selecciona as operações do dia, consulta rotas activas e identifica assentos reservados ou bloqueados antes de confirmar alterações técnicas.

### Gestão comercial

A equipa pode consultar operadoras, rever tarifas por quilómetro e publicar alterações que serão consumidas pelas aplicações do ecossistema.

### Atendimento e controlo

A lista de reservas permite pesquisar passageiros, rever estados e processar confirmação, cancelamento ou comparecimento conforme as regras do backend.

### Auditoria

Uma alteração fica ligada ao utilizador administrativo, entidade afectada e detalhes da operação, permitindo revisão posterior no histórico.

## Principios de produto

1. **A API é a fonte de verdade.**
2. **Dados sensíveis não são públicos.**
3. **Operações críticas têm confirmação.**
4. **A interface funciona como um instrumento de trabalho.**
5. **A marca deve permanecer consistente em todos os ecrãs.**

## Estado deste workspace

| Componente       | Estado                         |
| ---------------- | ------------------------------ |
| Aplicação ADMIN  | Presente e compilável          |
| Workspace SHARED | Presente e ligado por npm      |
| API central      | Referenciada, mas não presente |
| Aplicação USER   | Fora deste snapshot            |
| Persistência     | Fora deste snapshot            |

Consulte o [relatório de execução](ADMIN_EXECUTION_REPORT.md) para detalhes sobre os testes realizados neste workspace.

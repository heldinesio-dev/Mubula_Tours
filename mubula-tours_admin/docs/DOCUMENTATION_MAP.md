# Mapa da documentação

Use esta página para escolher o documento certo conforme o seu papel.

## Avaliação rápida

- **Primeiro contacto:** [README principal](../README.md)
- **Apresentação do produto:** [Overview](OVERVIEW.md)
- **Demonstrar capacidades:** [Funcionalidades](CAPABILITIES.md)
- **Entender integração:** [Arquitectura](ARCHITECTURE.md)
- **Instalar o Admin:** [Manual operacional](../admin/README.md)
- **Publicar o Admin:** [Deployment](../admin/DEPLOYMENT.md)
- **Diagnosticar setup:** [Relatório de execução](ADMIN_EXECUTION_REPORT.md)
- **Consultar contexto amplo:** [Guia técnico](TECHNICAL_GUIDE.md)

## Estrutura recomendada para GitHub

```text
README.md                 Apresentação e início rápido
admin/README.md           Operação detalhada do módulo
admin/DEPLOYMENT.md       Build e deployment
shared/README.md          Contratos transversais
 docs/
   OVERVIEW.md            Propósito e utilizadores
   CAPABILITIES.md        Áreas funcionais
   ARCHITECTURE.md        Fluxos e limites
   DOCUMENTATION_MAP.md   Navegação documental
   ADMIN_EXECUTION_REPORT.md
   TECHNICAL_GUIDE.md
```

## Convenções de linguagem

Os documentos usam Português de Angola/Portugal em concordância técnica. Termos técnicos já estabilizados, como `frontend`, `backend`, `workspace`, `build`, `token` e `Bearer`, permanecem em inglês.

## Convenções de estado

- **Confirmado:** existe no código ou foi observado por uma execução válida.
- **Integrado:** aparece como contrato ou chamada no frontend, mas depende da API externa.
- **Arquitectura de destino:** descrita para orientar evolução, mas não verificável neste snapshot.

Esta distinção evita que os leitores confundam código presente com componentes ausentes do repositório.

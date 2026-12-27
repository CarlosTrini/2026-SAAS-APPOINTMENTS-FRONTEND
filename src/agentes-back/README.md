# Paquete de Agentes y Prompt Maestro — Backend NestJS + MySQL

Esta carpeta está diseñada para copiarse directamente a la raíz de tu nuevo proyecto **NestJS** (`admin-appointments-api`).

## Contenido

| Archivo | Propósito |
|---|---|
| `AGENTS.md` | **Única Fuente de Verdad (Single Source of Truth):** arquitectura NestJS, reglas multi-tenant, RBAC, contratos `camelCase` y mapa de las 24 tablas + 5 vistas MySQL. |
| `.agents/rules/backend-standards.md` | Regla `always_on` que Antigravity/Gemini carga automáticamente en cada turno. |
| `.agents/agents/orchestrator.md` | 🟣 **Orchestrator (`#8B5CF6`)** — Comandante: coordina los pasos, valida gates y siempre te pregunta antes de avanzar. |
| `.agents/agents/implementer.md` | 🔵 **Implementer (`#3B82F6`)** — Programador: único agente con permiso de editar `src/` y archivos de configuración. |
| `.agents/agents/tester.md` | 🟢 **Tester (`#10B981`)** — QA: crea y ejecuta únicamente los tests necesarios dentro de `test/`. |
| `.agents/agents/reviewer.md` | 🟡 **Reviewer (`#F59E0B`)** — Auditor: estrictamente **solo lectura**, revisa arquitectura, seguridad multi-tenant, RBAC y contratos DTO. |
| `MASTER_PROMPT_BACKEND.md` | **Prompt Maestro paso a paso (Paso 0 al Paso 9)** listo para ejecutar con el Orchestrator. |

## Cómo usarlo en tu nuevo proyecto NestJS

1. Inicializa tu proyecto NestJS (por ejemplo `nest new admin-appointments-api`).
2. Copia **el contenido** de `src/agentes-back/` en la raíz de tu nuevo proyecto NestJS (de modo que `AGENTS.md`, `MASTER_PROMPT_BACKEND.md` y `.agents/` queden en la raíz).
3. Copia también la carpeta `database/mysql/` (con `admin_appointments_mysql.sql`, `admin_appointments_fake_data.sql` y `DATA_DICTIONARY.md`) a la raíz de tu proyecto NestJS para que los agentes tengan el SQL exacto como referencia local.
4. Inicia una conversación en tu nuevo proyecto y pega este prompt de arranque:

```text
Actúa como el agente orchestrator definido en .agents/agents/orchestrator.md.
Lee AGENTS.md, .agents/rules/backend-standards.md y MASTER_PROMPT_BACKEND.md.
Comienza únicamente con el Paso 0 siguiendo el flujo obligatorio:
🟣 Orchestrator -> 🔵 Implementer -> 🟢 Tester (en test/) -> 🟡 Reviewer (solo lectura).
Al finalizar el Paso 0 con todos los gates en verde, detente y pregúntame si aprobamos y continuamos al Paso 1.
```

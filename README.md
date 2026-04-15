# SaaS-Flow — Sistema de Suscripciones y Facturación

Sistema fullstack para gestión de clientes, planes de suscripción y facturación recurrente, construido con **DDD + CQRS**, Node.js/TypeScript y React.

---

## Arquitectura del Sistema

```
invoicekevyn/
├── backend/
│   └── src/
│       ├── domain/              # Entidades, repositorios (interfaces), servicios de dominio
│       │   ├── entities/        # User, Plan, Subscription, Invoice
│       │   ├── repositories/    # Interfaces IUserRepository, IPlanRepository...
│       │   ├── services/        # BillingService (reglas de negocio puras)
│       │   └── errors/          # DomainError, NotFoundError, ConflictError...
│       ├── application/         # Casos de uso (CQRS)
│       │   ├── auth/commands/   # RegisterUserHandler, LoginHandler
│       │   ├── plans/           # commands/ + queries/
│       │   ├── subscriptions/   # commands/ + queries/
│       │   ├── invoices/        # commands/ + queries/
│       │   └── shared/          # ICommandHandler, IQueryHandler, JwtService
│       └── infrastructure/      # Implementaciones concretas
│           ├── database/        # TypeORM entities, migrations, data-source
│           ├── repositories/    # UserRepositoryImpl, PlanRepositoryImpl...
│           └── server/          # Express app, controllers, routes, middlewares, container
└── frontend/
    └── src/
        ├── api/                 # Clientes HTTP (auth, plans, subscriptions)
        ├── context/             # AuthContext (estado global de sesión)
        ├── components/shared/   # Button, Input, Alert, ProtectedRoute
        └── pages/               # RegisterPage, LoginPage, PlansPage, DashboardPage
```

---

## Requisitos Previos

- Node.js >= 18
- MySQL >= 8.0
- npm >= 9

---

## Instalación y Configuración

### 1. Base de Datos

Ejecuta el script SQL para crear la base de datos `invoicekevyn` con todas las tablas y datos semilla:

```bash
mysql -u root -p < backend/src/infrastructure/database/schema.sql
```

Esto crea:
- Base de datos `invoicekevyn`
- Tablas: `users`, `plans`, `subscriptions`, `invoices`
- 3 planes por defecto: Bronce ($9.99), Plata ($29.99), Oro ($79.99)

### 2. Backend

```bash
cd backend
npm install

# Configura las variables de entorno
cp .env.example .env
# Edita .env con tus credenciales de MySQL y JWT_SECRET

# Desarrollo
npm run dev

# Producción
npm run build && npm start
```

El servidor corre en `http://localhost:3000`

### 3. Frontend

```bash
cd frontend
npm install
npm start
```

La app corre en `http://localhost:3000` (o el puerto que asigne CRA).

> Crea un archivo `frontend/.env` con:
> ```
> REACT_APP_API_URL=http://localhost:3000/api
> ```

---

## API Endpoints

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| POST | `/api/auth/register` | — | Registro de usuario |
| POST | `/api/auth/login` | — | Login, retorna JWT |
| GET | `/api/plans` | — | Listar planes |
| POST | `/api/plans` | Admin | Crear plan |
| PUT | `/api/plans/:id` | Admin | Actualizar plan |
| DELETE | `/api/plans/:id` | Admin | Eliminar plan |
| GET | `/api/subscriptions` | JWT | Mis suscripciones |
| POST | `/api/subscriptions` | JWT | Suscribirse a un plan |
| DELETE | `/api/subscriptions/:id` | JWT | Cancelar suscripción |
| GET | `/api/invoices` | JWT | Mis facturas (filtros: status, userId) |
| PATCH | `/api/invoices/:id/pay` | JWT | Marcar factura como pagada |
| GET | `/api/users` | Admin | Listar usuarios |

---

## Tests

```bash
cd backend
npm test              # Ejecuta todos los tests
npm run test:coverage # Con reporte de cobertura
```

Cobertura incluye:
- `BillingService` — cálculo de montos y fechas
- `Subscription` entity — validaciones y cambios de estado
- `RegisterUserHandler` — registro y detección de duplicados
- `CreateSubscriptionHandler` — flujo completo con mocks

---

## Justificaciones Arquitectónicas

### ¿Por qué DDD (Domain-Driven Design)?

El dominio de suscripciones y facturación tiene reglas de negocio complejas: un usuario no puede tener dos suscripciones activas simultáneas, las facturas se generan automáticamente al suscribirse, los planes tienen estados y características propias. DDD nos permite:

1. **Encapsular reglas en entidades**: `Subscription.cancel()`, `Invoice.markAsPaid()` — el comportamiento vive junto a los datos, no disperso en servicios.
2. **Proteger invariantes**: el constructor de `Subscription` valida que `endDate > startDate` antes de crear el objeto.
3. **Independencia de infraestructura**: el dominio no sabe nada de MySQL ni Express. Esto facilita cambiar la base de datos o el framework sin tocar la lógica de negocio.
4. **Lenguaje ubicuo**: los nombres `Plan`, `Subscription`, `Invoice`, `BillingService` reflejan exactamente el vocabulario del negocio.

### ¿Por qué CQRS (Command Query Responsibility Segregation)?

CQRS separa las operaciones que **modifican estado** (Commands) de las que **leen estado** (Queries):

- `RegisterUserHandler`, `CreateSubscriptionHandler` → Commands (tienen efectos secundarios)
- `GetPlansHandler`, `GetInvoicesHandler` → Queries (solo lectura, sin efectos)

Beneficios en este proyecto:
1. **Claridad de intención**: al ver `CreateSubscriptionHandler` sabes que crea algo; al ver `GetSubscriptionsHandler` sabes que solo lee.
2. **Escalabilidad futura**: los Queries pueden optimizarse con caché o read replicas sin afectar los Commands.
3. **Testabilidad**: cada Handler tiene una sola responsabilidad, lo que hace los tests unitarios triviales con mocks.
4. **Principio de responsabilidad única (SOLID-S)**: cada Handler hace exactamente una cosa.

### Patrón Repositorio

Las interfaces `IUserRepository`, `IPlanRepository`, etc. en el dominio definen el contrato. Las implementaciones `UserRepositoryImpl` en infraestructura usan TypeORM. Esto permite:
- Testear los Handlers con repositorios mock sin necesidad de base de datos real.
- Cambiar de MySQL a PostgreSQL o MongoDB modificando solo la capa de infraestructura.

### Control de Acceso

- Middleware JWT verifica el token en cada request protegido.
- `requireRole('admin')` bloquea endpoints administrativos para clientes.
- Los controladores filtran automáticamente: un cliente solo ve sus propias suscripciones e facturas.

---

## Sección "AI Assisted Development"

### Flujo de trabajo con IA

Este proyecto fue construido usando IA (Kiro) como copiloto de arquitectura y generación de código. El proceso:

**1. Prompts de arquitectura inicial:**
> "Actúa como Arquitecto Senior. Diseña la estructura DDD con separación estricta Domain/Application/Infrastructure para un sistema SaaS de suscripciones. Identifica las entidades del dominio, sus invariantes y los casos de uso CQRS necesarios."

**2. Generación de entidades con invariantes:**
> "Genera la entidad Subscription en TypeScript con DDD. Debe validar que endDate > startDate en el constructor, tener métodos cancel() y expire() que cambien el estado, y ser inmutable excepto por esos métodos."

**3. Detección de edge cases en facturación:**
> "¿Qué edge cases debo manejar en CreateSubscriptionHandler? Considera: usuario inexistente, plan inactivo, suscripción activa duplicada, fallo al guardar la factura."

**4. Principios SOLID en los handlers:**
> "Revisa este handler y dime si viola algún principio SOLID. ¿Cómo refactorizarlo para que el BillingService sea inyectable y testeable?"

**5. Generación de tests con mocks:**
> "Genera tests unitarios para CreateSubscriptionHandler usando jest.fn() para mockear todos los repositorios. Cubre: caso exitoso, ConflictError por suscripción duplicada, NotFoundError por usuario inexistente."

La IA ayudó a estructurar el proyecto en los primeros 15 minutos identificando las 4 entidades principales, sus relaciones y los 12 casos de uso necesarios, evitando el tiempo de diseño inicial y permitiendo enfocarse directamente en la implementación.

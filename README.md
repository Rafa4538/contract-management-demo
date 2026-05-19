# Contract Management System Demo

> ⚠️ **Proyecto demostrativo de portafolio — todos los datos son ficticios.**  
> No se utiliza ni expone información real de personas u organizaciones.

**Demo pública:** [contract-management-demo.vercel.app](https://contract-management-demo.vercel.app)

---

## Problema que resuelve

Las instituciones educativas y empresas medianas gestionan contratos laborales en papel o en hojas de cálculo, lo que genera:

- Pérdida de documentación y duplicidad de registros.
- Dificultad para conocer el estado de contratos (activos, vencidos, por tipo).
- Acceso no diferenciado: todo el personal ve toda la información.
- Generación manual y tardía de documentos PDF/Word.

**Contract Management System Demo** muestra cómo puede resolverse ese flujo de manera centralizada, con control de roles y exportación automática de documentos.

---

## Arquitectura

```
┌──────────────┐     HTTPS      ┌─────────────────┐
│   Navegador  │ ◄────────────► │  Vercel (Next.js)│
│  (React UI)  │                │  App Router       │
└──────────────┘                └────────┬─────────┘
                                         │ Prisma ORM
                                         ▼
                                ┌─────────────────┐
                                │  Railway MySQL   │
                                │  (BD Demo)       │
                                └─────────────────┘
```

**Flujo de autenticación:**

1. Login → API valida credenciales con `bcrypt`.
2. Se genera JWT (8 h) y se guarda en cookie `httpOnly`.
3. Middleware de Next.js verifica el token en cada ruta protegida.
4. Las consultas a la BD filtran por `departmentId` según el rol.

---

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| Framework | Next.js 16 (App Router) |
| UI | React 19 + Tailwind CSS 4 |
| Lenguaje | TypeScript |
| ORM | Prisma |
| Base de datos | Railway MySQL |
| Autenticación | JWT + bcrypt |
| Exportación | jsPDF + docx |
| Despliegue | Vercel |
| Control de versiones | Git / GitHub |
| Asistencia IA | Cursor AI + ChatGPT |

---

## Funcionalidades MVP

### Dashboard
- Totales: empleados activos, contratos activos/temporales/por hora.
- Gráficas de distribución por departamento y tipo de contrato.

### Gestión de empleados
- Listado con búsqueda (nombre, RFC, CURP) y filtro por departamento.
- Alta, edición y baja lógica (soft delete).
- Visualización del tipo de contrato activo.

### Gestión de contratos
- Tres tipos: **Indefinido**, **Temporal** (con fecha de fin), **Por hora** (con horas/semana).
- Filtros por tipo y estado (Activo / Vencido / Terminado).
- Terminación de contrato desde la tabla.

### Sistema de roles
| Rol | Acceso |
|---|---|
| Administrador | Vista total y CRUD completo |
| Psicología Kinder | Solo empleados y contratos de Kinder |
| Psicología Primaria | Solo empleados y contratos de Primaria |
| Psicología Secundaria | Solo empleados y contratos de Secundaria |

### Exportaciones
- Generación de **PDF** y **Word** con plantilla demo usando variables `{{nombre}}`, `{{puesto}}`, `{{departamento}}`, `{{tipoContrato}}`, `{{fechaInicio}}`.
- Historial de exportaciones persistido en base de datos.

---

## Casos de uso demostrativos

1. **Administrador** revisa el dashboard y ve el estado global de plantilla.
2. **Psicóloga de Primaria** solo visualiza sus empleados y genera el contrato en Word.
3. Se crea un empleado ficticio y se le asigna un contrato temporal con fecha de fin.
4. Al exportar un PDF, el historial registra quién generó el documento y cuándo.

---

## Estructura del proyecto

```
contract-management-demo/
├── app/
│   ├── (auth)/login/          # Página de login
│   ├── (dashboard)/           # Rutas protegidas
│   │   ├── dashboard/         # Dashboard principal
│   │   ├── employees/         # CRUD empleados
│   │   ├── contracts/         # CRUD contratos
│   │   └── exports/           # Historial exportaciones
│   └── api/                   # API Routes (REST)
├── components/
│   ├── layout/                # Sidebar
│   ├── employees/             # Lista + Modal empleados
│   └── contracts/             # Lista + Modal contratos
├── lib/
│   ├── auth/                  # JWT + middleware + session
│   ├── db/                    # Prisma client
│   └── utils/                 # Exportación PDF/Word
├── prisma/
│   ├── schema.prisma          # Esquema de BD
│   └── seed.ts                # Datos ficticios iniciales
└── middleware.ts              # Protección de rutas
```

---

## Base de datos

| Tabla | Descripción |
|---|---|
| `roles` | Roles del sistema (admin, psic_kinder, etc.) |
| `users` | Usuarios del demo con rol asignado |
| `departments` | Kinder, Primaria, Secundaria, Administrativo, RRHH |
| `employees` | Empleados ficticios con CURP/RFC de demo |
| `contracts` | Contratos: Indefinido, Temporal, Por hora |
| `exports_history` | Registro de cada PDF/Word generado |

---

## Instalación local

```bash
# 1. Clonar el repositorio
git clone https://github.com/tu-usuario/contract-management-demo.git
cd contract-management-demo

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env
# Editar .env con tu DATABASE_URL de Railway y JWT_SECRET

# 4. Generar cliente Prisma y aplicar esquema
npx prisma generate
npx prisma db push

# 5. Cargar datos ficticios
npm run db:seed

# 6. Iniciar servidor de desarrollo
npm run dev
```

### Credenciales demo

| Email | Contraseña | Rol |
|---|---|---|
| admin@demo.test | Demo1234! | Administrador |
| psic.kinder@demo.test | Demo1234! | Psicología Kinder |
| psic.primaria@demo.test | Demo1234! | Psicología Primaria |
| psic.secundaria@demo.test | Demo1234! | Psicología Secundaria |

---

## Despliegue en Vercel

```bash
# Con Vercel CLI
npm i -g vercel
vercel

# Variables de entorno requeridas en Vercel:
# DATABASE_URL   → conexión Railway MySQL
# JWT_SECRET     → string secreto mínimo 32 caracteres
```

---

## Desarrollo asistido por IA

Este proyecto fue desarrollado con asistencia de herramientas de inteligencia artificial:

### Cursor AI
- **Generación de componentes** React/TypeScript desde especificaciones funcionales.
- **Refactorización** de componentes para separar lógica de presentación.
- **Generación del esquema Prisma** y la capa de acceso a datos.
- **Implementación del sistema de autenticación** JWT con middleware Next.js.
- **Documentación** del código y README.

### ChatGPT
- **Diseño de arquitectura** del sistema de roles y filtrado por departamento.
- **Optimización de queries** Prisma con relaciones anidadas.
- **Plantilla de contratos** con sistema de variables `{{variable}}`.
- **Revisión de seguridad** del flujo de autenticación.

> El desarrollo asistido por IA aceleró la implementación aproximadamente 3×, permitiendo enfocarse en decisiones de arquitectura y experiencia de usuario en lugar de código repetitivo.

---

## Estado del proyecto

🟡 **Proyecto demostrativo** — Inspirado en la automatización de gestión documental administrativa y de recursos humanos.

- Datos 100% ficticios.
- BD demo exclusiva, sin conexión a producción.
- Código abierto para revisión de portafolio.

---

## Licencia

MIT — Uso libre para fines educativos y de portafolio.

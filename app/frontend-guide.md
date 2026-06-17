# Referencia Técnica — Aplicación FrontEnd

> **Versión:** 2.1 — Correcciones y mejoras sobre v2.0
> **Stack:** Next.js 15+ · TypeScript · Zustand · Axios · Tailwind CSS · Vitest
> **Propósito:** Guía definitiva de desarrollo para el equipo. Explica **cómo funciona el sistema**, las decisiones de diseño y los patrones adoptados. Cada sección incluye el código completo y listo para usar.

---

## Tabla de Contenidos

1. [Visión General y Arquitectura](#1-visión-general-y-arquitectura)
2. [Creación del Proyecto](#2-creación-del-proyecto)
3. [Configuración de TypeScript](#3-configuración-de-typescript)
4. [Dependencias](#4-dependencias)
5. [Variables de Entorno](#5-variables-de-entorno)
6. [Estructura de Directorios](#6-estructura-de-directorios)
7. [Configuración Next.js](#7-configuración-nextjs)
8. [Utilidades (utils)](#8-utilidades-utils)
9. [Interfaces y Tipos](#9-interfaces-y-tipos)
10. [Services](#10-services)
11. [Zustand (Store)](#11-zustand-store)
    - 11.1 [Store de Autenticación](#111-store-de-autenticación)
    - 11.2 [Store de Entidad](#112-store-de-entidad)
12. [Hooks](#12-hooks)
13. [Protección de Rutas (Middleware)](#13-protección-de-rutas-middleware)
14. [Componentes UI](#14-componentes-ui)
15. [Componentes Layout](#15-componentes-layout)
16. [Componentes Functional](#16-componentes-functional)
17. [App y Pages](#17-app-y-pages)
18. [Flujo Completo de Datos](#18-flujo-completo-de-datos)
    - 18.1 [Flujo de Autenticación](#181-flujo-de-autenticación)
    - 18.2 [GET (lectura)](#182-get-lectura)
    - 18.3 [POST / PUT / DELETE (escritura)](#183-post--put--delete-escritura)
19. [Convenciones de Naming](#19-convenciones-de-naming)
20. [Cómo Agregar una Nueva Entidad](#20-cómo-agregar-una-nueva-entidad)
21. [Docker](#21-docker)
22. [Testing](#22-testing)
23. [Scripts de Ejecución](#23-scripts-de-ejecución)
24. [Checklist Pre-Deploy](#24-checklist-pre-deploy)
25. [Estructura Final del Proyecto](#25-estructura-final-del-proyecto)

---

## 1. Visión General y Arquitectura

Cada proyecto frontend es una aplicación Next.js que se comunica exclusivamente con el servicio `api` (gateway). Nunca se conecta directamente a microservicios como `api-pdf` o `api-email`.

### Arquitectura por Capas

```
Page (Next.js App Router)
  └── Functional Component
        └── Hook
              └── Zustand Store
                    └── Service (Axios)
                          └── API (backend)
```

| Capa | Directorio | Responsabilidad única |
|---|---|---|
| **Page** | `src/app/{feature}/page.tsx` | Punto de entrada por ruta. Solo invoca el componente functional. |
| **Functional** | `src/components/functional/` | Componentes del dominio. Consumen hooks y componen UI. |
| **UI** | `src/components/ui/` | Componentes genéricos reutilizables. Sin lógica de negocio. |
| **Layout** | `src/components/layout/` | Piezas estructurales (Header, Sidebar). Usadas desde `layout.tsx`. |
| **Hook** | `src/store/hooks/` | Encapsulamiento del store de Zustand. Única interfaz que consume el componente. |
| **Zustand** | `src/store/zustand/` | Estado global. Llama al service y almacena la respuesta. |
| **Service** | `src/store/services/` | Llamadas HTTP con Axios. Sin lógica de negocio. |
| **Interface** | `src/store/interfaces/` | Tipado de requests, responses y modelos. |
| **Utils** | `src/utils/` | Funciones y configuraciones transversales al proyecto. |

**Por qué esta separación:** Permite que cualquier desarrollador que conozca el flujo estándar pueda navegar y resolver problemas en cualquier proyecto del repositorio sin necesidad de explicaciones adicionales. La consistencia entre proyectos es el valor principal.

> **REGLA ESTRICTA:** Ninguna capa puede saltarse a otra. El componente functional nunca importa un service directamente. El store nunca importa nada de React. Si algo no encaja, es señal de que pertenece a otra capa.

> **NOTA:** El árbol de `src/app/` refleja exactamente la estructura del menú del sistema. Cada sección del menú tiene su carpeta correspondiente. Esto permite ubicar el código de cualquier sección de forma inmediata.

---

## 2. Creación del Proyecto

```bash
npx create-next-app@latest app --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
cd app
```

> **NOTA:** Las opciones `--app` y `--src-dir` habilitan el App Router y el directorio `src/` respectivamente. El alias `@/*` permite importar desde `src/` sin rutas relativas (`@/utils/api` en lugar de `../../utils/api`).

---

## 3. Configuración de TypeScript

### tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

> **Nota:** `noUnusedLocals`, `noUnusedParameters` y `noImplicitReturns` elevan la calidad del código y previenen errores silenciosos. `moduleResolution: bundler` es el modo correcto para proyectos Next.js con Turbopack.

---

## 4. Dependencias

### Producción

```bash
yarn add axios zustand jwt-decode
```

### Desarrollo

```bash
yarn add -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event @vitest/coverage-v8
```

> **NOTA:** Next.js, TypeScript, Tailwind CSS, PostCSS y ESLint son instalados por `create-next-app`. Solo se agregan las dependencias propias del stack.

### Decisiones de dependencias

| Paquete | Razón |
|---|---|
| `axios` | Instancia configurable con `axios.create`, interceptores de request/response y manejo centralizado de errores HTTP |
| `zustand` | Estado global minimalista, sin boilerplate, compatible con SSR de Next.js |
| `jwt-decode` | Decodificación de tokens JWT en el cliente sin necesidad de verificar la firma (la verificación ocurre en el backend) |
| `vitest` | Testing moderno y rápido, compatible con TypeScript sin configuración extra. Mismo ecosistema que el backend |

> **¿Por qué `jwt-decode` en lugar de `jsonwebtoken`?** En el cliente solo necesitamos *leer* el payload del token (para obtener email, rol, expiración), no *firmar* ni *verificar*. `jwt-decode` es 10x más liviano y no tiene dependencias nativas que generen problemas en el browser.

---

## 5. Variables de Entorno

Crear el archivo `.env.local` en la raíz del proyecto:

```bash
# ─── API ───
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001
```

> **IMPORTANTE:** Solo las variables con prefijo `NEXT_PUBLIC_` son accesibles en el browser. Las variables sin ese prefijo solo están disponibles en el servidor (SSR, Server Actions, API Routes). **Nunca exponer secretos con el prefijo `NEXT_PUBLIC_`.**

### .env.example

Mantener siempre este archivo en el repositorio con las claves pero sin valores reales:

```bash
# ─── API ───
NEXT_PUBLIC_API_URL=
NEXT_PUBLIC_API_BASE_URL=
```

### .gitignore

```gitignore
# Dependencias
node_modules/

# Build
.next/
out/

# Entorno
.env.local
.env.*.local
!.env.example

# IDE
.vscode/
.idea/

# OS
.DS_Store
Thumbs.db

# Testing
coverage/
```

---

## 6. Estructura de Directorios

```
src/
├── app/                              # Enrutador de Next.js (App Router)
│   ├── layout.tsx                        # Layout raíz (autenticado: Header + Sidebar)
│   ├── page.tsx                          # Página de inicio → redirige a /dashboard
│   ├── login/
│   │   └── page.tsx                      # Página de login (layout público, sin Sidebar)
│   └── {feature}/
│       └── page.tsx                      # Página del feature (delgada, solo invoca Functional)
├── components/
│   ├── functional/                   # Componentes del dominio
│   │   ├── auth/
│   │   │   └── LoginForm.tsx
│   │   └── {Feature}/
│   │       ├── {Feature}List.tsx
│   │       └── {Feature}Form.tsx
│   ├── layout/                       # Piezas estructurales
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   └── Footer.tsx
│   └── ui/                           # Componentes base reutilizables
│       ├── Button.tsx
│       ├── InputText.tsx
│       ├── InputSelect.tsx
│       ├── Table.tsx
│       ├── Modal.tsx
│       ├── Spinner.tsx
│       └── ErrorMessage.tsx
├── store/
│   ├── hooks/                        # Encapsulamiento de Zustand
│   │   ├── useAuth.hook.ts
│   │   └── use{Entity}.hook.ts
│   ├── interfaces/                   # Tipos e interfaces TypeScript
│   │   ├── response.interface.ts
│   │   ├── auth.interface.ts
│   │   └── {entity}.interface.ts
│   ├── services/                     # Llamadas Axios a la API
│   │   ├── auth.service.ts
│   │   └── {entity}.service.ts
│   └── zustand/                      # Estados globales
│       ├── auth.store.ts
│       └── {entity}.store.ts
├── styles/
│   └── globals.css
└── utils/
    ├── api.ts                        # Instancia de Axios con interceptores
    └── config.ts                     # Variables de entorno centralizadas y validadas
middleware.ts                         # Protección de rutas (Next.js middleware)
```

---

## 7. Configuración Next.js

```typescript
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Requerido para Docker: genera un servidor Node.js standalone sin node_modules completos
  output: 'standalone',

  // Configuración de imágenes externas (agregar dominios según necesidad)
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'example.com', // reemplazar con el dominio real
      },
    ],
  },

  // Headers de seguridad para todas las respuestas
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options',        value: 'DENY' },
          { key: 'X-Content-Type-Options',  value: 'nosniff' },
          { key: 'Referrer-Policy',         value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy',      value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ]
  },
}

export default nextConfig
```

> **Nota sobre `output: 'standalone'`:** Genera una carpeta `.next/standalone` que contiene solo los archivos necesarios para producción. Reduce el tamaño de la imagen Docker en un 60-70%. **Requerido** para que el Dockerfile funcione correctamente (ver sección 21).

---

## 8. Utilidades (utils)

### config.ts

Centraliza y **valida** todas las variables de entorno. Ningún otro archivo accede a `process.env` directamente.

**Por qué:** Si una variable crítica falta o cambia de nombre, el error aparece en un único lugar con un mensaje claro, en lugar de fallar silenciosamente con un `undefined` en runtime.

```typescript
// src/utils/config.ts

function requireEnv(key: string): string {
  const value = process.env[key]
  if (!value) {
    throw new Error(`Variable de entorno requerida no encontrada: ${key}`)
  }
  return value
}

export const config = {
  apiUrl:     requireEnv('NEXT_PUBLIC_API_URL'),
  apiBaseUrl: requireEnv('NEXT_PUBLIC_API_BASE_URL'),
} as const
```

### api.ts

Instancia única de Axios configurada con la URL base de la API y dos interceptores: uno de *request* (adjuntar token) y uno de *response* (manejar 401 con refresh automático). Todos los services importan esta instancia, nunca crean la propia.

**Por qué:** Centraliza la configuración HTTP. El refresh automático de token se implementa aquí una sola vez y aplica a todos los services automáticamente.

```typescript
// src/utils/api.ts
import axios, { AxiosError } from 'axios'
import { config } from './config'

export const api = axios.create({
  baseURL: config.apiUrl,
  withCredentials: true, // Necesario para enviar la cookie httpOnly del refresh token
  headers: {
    'Content-Type': 'application/json',
  },
})

// ─── Interceptor de Request: adjuntar access token ───
// El access token vive en memoria (Zustand), no en localStorage.
// Se lee desde el store en cada request para tener siempre el valor más reciente.
api.interceptors.request.use((axiosConfig) => {
  // Importación dinámica para evitar dependencia circular con el store
  const { useAuthStore } = require('@/store/zustand/auth.store')
  const token = useAuthStore.getState().accessToken

  if (token && axiosConfig.headers) {
    axiosConfig.headers.Authorization = `Bearer ${token}`
  }
  return axiosConfig
})

// ─── Interceptor de Response: manejar expiración de token (401) ───
// Si un request recibe 401, se intenta renovar el access token usando el
// refresh token (cookie httpOnly enviada automáticamente por el browser).
// Si el refresh falla, se cierra la sesión y se redirige al login.
let isRefreshing = false
let failedQueue: Array<{
  resolve: (value: string) => void
  reject: (reason: unknown) => void
}> = []

const processQueue = (error: unknown, token: string | null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token!)
    }
  })
  failedQueue = []
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as typeof error.config & { _retry?: boolean }

    // Solo intentar refresh en 401, y solo una vez por request
    if (error.response?.status === 401 && !originalRequest?._retry) {
      if (isRefreshing) {
        // Si ya hay un refresh en curso, encolar este request y esperar
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then((token) => {
          if (originalRequest?.headers) {
            originalRequest.headers.Authorization = `Bearer ${token}`
          }
          return api(originalRequest!)
        })
      }

      originalRequest!._retry = true
      isRefreshing = true

      try {
        // Llamar al endpoint de refresh (la cookie httpOnly se envía automáticamente)
        const { data } = await axios.post(
          `${config.apiBaseUrl}/auth/refresh`,
          {},
          { withCredentials: true },
        )

        const newToken: string = data.data.accessToken
        const { useAuthStore } = require('@/store/zustand/auth.store')
        useAuthStore.getState().setAccessToken(newToken)

        processQueue(null, newToken)

        if (originalRequest?.headers) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`
        }
        // Si se usa la Opción A de protección de rutas (middleware), sincronizar la cookie:
        // await fetch('/api/auth/set-token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ accessToken: newToken }) })
        return api(originalRequest!)
      } catch (refreshError) {
        processQueue(refreshError, null)
        // El refresh falló: cerrar sesión y redirigir al login
        const { useAuthStore } = require('@/store/zustand/auth.store')
        useAuthStore.getState().logout()
        if (typeof window !== 'undefined') {
          window.location.href = '/login'
        }
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  },
)
```

> **¿Por qué el access token en memoria (Zustand) y no en `localStorage`?**
> `localStorage` es accesible desde JavaScript, lo que lo hace vulnerable a ataques XSS. Un access token de vida corta (15 min) en memoria ofrece mejor protección: si la pestaña se cierra, el token desaparece. El refresh token, de vida larga, vive en una cookie `httpOnly` completamente inaccesible desde JavaScript, enviada automáticamente por el browser gracias a `withCredentials: true`.

> **¿Qué es la cola de requests fallidos (`failedQueue`)?** Si expiran varios requests simultáneos con 401, sin la cola, cada uno intentaría hacer su propio refresh generando condiciones de carrera. La cola asegura que solo se hace un refresh a la vez y todos los requests en espera se reanudan con el nuevo token.

---

## 9. Interfaces y Tipos

Las interfaces viven en `src/store/interfaces/`. El backend es siempre la **fuente de verdad**: ante cualquier cambio en el contrato de la API, actualizar ambos lados manualmente.

### Interfaz base de respuesta

```typescript
// src/store/interfaces/response.interface.ts
//
// CONTRATO DE API — debe estar sincronizado con: api/src/utils/sendResponse.ts
// Formato estándar de todas las respuestas del backend:
//   { success: true,  data: T,    error: null,  requestId?: string }  → éxito
//   { success: false, data: null, error: "msg", requestId?: string }  → error
//
// Si el backend cambia este formato, actualizar esta interfaz de inmediato.
// T es el tipo del campo `data`. Ejemplo: IDataResponse<IUser[]>
export interface IDataResponse<T = unknown> {
  success: boolean
  data: T | null
  error: string | null
  requestId?: string
}

// Roles disponibles en el sistema.
// SINCRONIZAR con: api/src/interfaces/models/user.ts → campo `role`
// Si se agrega un rol en el backend, agregarlo aquí también.
export type UserRole = 'admin' | 'editor' | 'viewer'
```

> **¿Por qué genérico `<T>` en lugar de `any`?** El tipo `any` anula por completo los beneficios de TypeScript. Con `IDataResponse<IUser[]>` el compilador sabe exactamente qué viene en `data` y puede detectar errores en tiempo de compilación.

### Interfaces de autenticación

```typescript
// src/store/interfaces/auth.interface.ts
import type { UserRole } from './response.interface'

export interface ILoginPayload {
  email: string
  password: string
}

export interface ITokenPayload {
  sub: string    // user id
  email: string
  role: UserRole // sincronizado con UserRole en response.interface.ts
  exp: number    // timestamp de expiración
  iat: number    // timestamp de emisión
}

export interface IAuthUser {
  id: string
  email: string
  role: UserRole // sincronizado con UserRole en response.interface.ts
}
```

### Interfaces de modelos

```typescript
// src/store/interfaces/user.interface.ts
// Sincronizar con: api/src/interfaces/models/user.ts
import type { UserRole } from './response.interface'

export interface IUser {
  id: string
  email: string
  role: UserRole // sincronizado con UserRole en response.interface.ts
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface IUserUpsertPayload {
  id?: string           // ausente → INSERT, presente → UPDATE
  email: string
  role: UserRole        // sincronizado con UserRole en response.interface.ts
  password?: string     // solo requerido en creación
}
```

```typescript
// src/store/interfaces/area.interface.ts
// Sincronizar con: api/src/interfaces/models/area.ts
export interface IArea {
  id: string
  name: string
  createdAt: string
  updatedAt: string
}

export interface IAreaUpsertPayload {
  id?: string
  name: string
}
```

> **Convención:** Los payloads de escritura tienen el sufijo `Payload`. Las interfaces de modelos (lo que retorna la API) no tienen sufijo. Esto distingue visualmente qué se envía al backend y qué se recibe.

---

## 10. Services

Los services son la **única capa que realiza llamadas HTTP**. Usan la instancia `api` de `utils/api.ts` y retornan la respuesta tipada. No contienen lógica de negocio ni manejan errores: esa responsabilidad es del store de Zustand.

**Convención de endpoints:** Los endpoints del frontend deben coincidir exactamente con los definidos en el backend. El backend define `/users/getAll`, `/users/upsert`, `/users/remove/:id`. El frontend replica esa misma estructura.

```typescript
// src/store/services/auth.service.ts
import { api } from '@/utils/api'
import { IDataResponse } from '@/store/interfaces/response.interface'
import { ILoginPayload, IAuthUser } from '@/store/interfaces/auth.interface'

export const authService = {
  login: (payload: ILoginPayload) =>
    api.post<IDataResponse<{ accessToken: string }>>('/auth/login', payload),

  // El refresh no va por el api instance para evitar loops con el interceptor
  // Se llama directamente desde api.ts cuando se detecta un 401
  logout: () =>
    api.post<IDataResponse<{ message: string }>>('/auth/logout'),

  me: () =>
    api.get<IDataResponse<IAuthUser>>('/auth/me'),
}
```

```typescript
// src/store/services/user.service.ts
import { api } from '@/utils/api'
import { IDataResponse } from '@/store/interfaces/response.interface'
import { IUser, IUserUpsertPayload } from '@/store/interfaces/user.interface'

export const userService = {
  getAll: () =>
    api.get<IDataResponse<IUser[]>>('/users/getAll'),

  getById: (id: string) =>
    api.get<IDataResponse<IUser>>(`/users/getById/${id}`),

  upsert: (payload: IUserUpsertPayload) =>
    api.post<IDataResponse<IUser>>('/users/upsert', payload),

  remove: (id: string) =>
    api.delete<IDataResponse<IUser[]>>(`/users/remove/${id}`),
}
```

```typescript
// src/store/services/area.service.ts
import { api } from '@/utils/api'
import { IDataResponse } from '@/store/interfaces/response.interface'
import { IArea, IAreaUpsertPayload } from '@/store/interfaces/area.interface'

export const areaService = {
  getAll: () =>
    api.get<IDataResponse<IArea[]>>('/areas/getAll'),

  getById: (id: string) =>
    api.get<IDataResponse<IArea>>(`/areas/getById/${id}`),

  upsert: (payload: IAreaUpsertPayload) =>
    api.post<IDataResponse<IArea>>('/areas/upsert', payload),

  remove: (id: string) =>
    api.delete<IDataResponse<IArea[]>>(`/areas/remove/${id}`),
}
```

---

## 11. Zustand (Store)

El store de Zustand es la **única fuente de verdad en el cliente**. Almacena el estado derivado de la API y expone las acciones que lo modifican. Siempre incluye los estados `onLoading`, `onError` y `error` para que el componente pueda reaccionar al ciclo de vida de cada petición.

**Patrón estándar del ciclo de vida de una acción:**

1. `set({ onLoading: true, onError: false, error: '' })` — antes del llamado HTTP
2. Llamada al service
3. Si `response.data.success === false` → lanzar error con el mensaje del backend
4. `set({ ...data, onLoading: false })` — al resolver con éxito
5. `set({ onLoading: false, onError: true, error: message })` — al capturar error

### 11.1 Store de Autenticación

El store de auth es especial: gestiona el `accessToken` en memoria, decodifica el JWT para exponer los datos del usuario y expone las acciones de login/logout.

```typescript
// src/store/zustand/auth.store.ts
import { create } from 'zustand'
import { jwtDecode } from 'jwt-decode'
import { authService } from '@/store/services/auth.service'
import { IAuthUser, ILoginPayload, ITokenPayload } from '@/store/interfaces/auth.interface'

interface AuthState {
  // Estado
  accessToken: string | null
  user: IAuthUser | null
  onLoading: boolean
  onError: boolean
  error: string

  // Acciones
  authLogin: (payload: ILoginPayload) => Promise<void>
  authLogout: () => Promise<void>
  authMe: () => Promise<void>
  setAccessToken: (token: string) => void  // Usado por el interceptor de Axios
  logout: () => void                        // Limpieza local de sesión (sin llamada API)
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  onLoading: false,
  onError: false,
  error: '',

  authLogin: async (payload: ILoginPayload) => {
    set({ onLoading: true, onError: false, error: '' })
    try {
      const { data: response } = await authService.login(payload)
      if (!response.success || !response.data) throw new Error(response.error ?? 'Error de autenticación')

      const token = response.data.accessToken
      const decoded = jwtDecode<ITokenPayload>(token)

      set({
        accessToken: token,
        user: { id: decoded.sub, email: decoded.email, role: decoded.role },
        onLoading: false,
      })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error al iniciar sesión'
      set({ onLoading: false, onError: true, error: message })
    }
  },

  authLogout: async () => {
    set({ onLoading: true })
    try {
      await authService.logout()
    } catch {
      // Ignorar error del servidor al hacer logout; limpiar estado local igual
    } finally {
      set({ accessToken: null, user: null, onLoading: false, onError: false, error: '' })
    }
  },

  authMe: async () => {
    set({ onLoading: true, onError: false, error: '' })
    try {
      const { data: response } = await authService.me()
      if (!response.success || !response.data) throw new Error(response.error ?? 'No autenticado')
      set({ user: response.data, onLoading: false })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error al obtener perfil'
      set({ onLoading: false, onError: true, error: message, accessToken: null, user: null })
    }
  },

  // Llamado por el interceptor de Axios al renovar el token
  setAccessToken: (token: string) => {
    const decoded = jwtDecode<ITokenPayload>(token)
    set({
      accessToken: token,
      user: { id: decoded.sub, email: decoded.email, role: decoded.role },
    })
  },

  // Limpieza local sin llamada al servidor (usado ante refresh fallido)
  logout: () => {
    set({ accessToken: null, user: null, onLoading: false, onError: false, error: '' })
  },
}))
```

> **¿Por qué `useAuthStore.getState()` en `api.ts` en lugar de `useAuthStore()`?** El hook `useAuthStore()` solo funciona dentro de componentes React. Para acceder al store desde `api.ts` (que vive fuera del árbol de React), se usa `.getState()`, que accede directamente al estado actual sin suscripciones.

### 11.2 Store de Entidad

```typescript
// src/store/zustand/area.store.ts
import { create } from 'zustand'
import { IArea, IAreaUpsertPayload } from '@/store/interfaces/area.interface'
import { areaService } from '@/store/services/area.service'

interface AreaState {
  areaList: IArea[]
  selectedArea: IArea | null
  onLoading: boolean
  onError: boolean
  error: string

  areaGetAll: () => Promise<void>
  areaGetById: (id: string) => Promise<void>
  areaUpsert: (payload: IAreaUpsertPayload) => Promise<void>
  areaRemove: (id: string) => Promise<void>
  areaSelect: (area: IArea | null) => void  // Selección local, sin llamada HTTP
  areaClearError: () => void
}

export const useAreaStore = create<AreaState>((set) => ({
  areaList: [],
  selectedArea: null,
  onLoading: false,
  onError: false,
  error: '',

  areaGetAll: async () => {
    set({ onLoading: true, onError: false, error: '' })
    try {
      const { data: response } = await areaService.getAll()
      if (!response.success) throw new Error(response.error ?? 'Error desconocido')
      set({ areaList: response.data ?? [], onLoading: false })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error al obtener áreas'
      set({ onLoading: false, onError: true, error: message })
    }
  },

  areaGetById: async (id: string) => {
    set({ onLoading: true, onError: false, error: '' })
    try {
      const { data: response } = await areaService.getById(id)
      if (!response.success) throw new Error(response.error ?? 'Error desconocido')
      set({ selectedArea: response.data, onLoading: false })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error al obtener área'
      set({ onLoading: false, onError: true, error: message })
    }
  },

  areaUpsert: async (payload: IAreaUpsertPayload) => {
    set({ onLoading: true, onError: false, error: '' })
    try {
      const { data: response } = await areaService.upsert(payload)
      if (!response.success) throw new Error(response.error ?? 'Error desconocido')
      // Actualizar la lista localmente sin necesidad de hacer un getAll adicional
      set((state) => ({
        areaList: payload.id
          ? state.areaList.map((a) => (a.id === payload.id ? response.data! : a))
          : [...state.areaList, response.data!],
        onLoading: false,
        selectedArea: null,
      }))
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error al guardar área'
      set({ onLoading: false, onError: true, error: message })
    }
  },

  areaRemove: async (id: string) => {
    set({ onLoading: true, onError: false, error: '' })
    try {
      const { data: response } = await areaService.remove(id)
      if (!response.success) throw new Error(response.error ?? 'Error desconocido')
      // El backend retorna la lista actualizada post-eliminación
      set({ areaList: response.data ?? [], onLoading: false })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error al eliminar área'
      set({ onLoading: false, onError: true, error: message })
    }
  },

  areaSelect: (area: IArea | null) => set({ selectedArea: area }),
  areaClearError: () => set({ onError: false, error: '' }),
}))
```

---

## 12. Hooks

El hook encapsula el store de Zustand y expone únicamente lo que el componente necesita. **El componente nunca importa el store directamente.**

**Por qué:** El hook es la interfaz pública del estado. Si el store cambia internamente (se renombra una acción, se agrega un campo), el componente no se ve afectado. Además, facilita el testing y simplifica el código del componente.

```typescript
// src/store/hooks/useAuth.hook.ts
import { useAuthStore } from '@/store/zustand/auth.store'

export const useAuth = () => {
  const authLogin   = useAuthStore((s) => s.authLogin)
  const authLogout  = useAuthStore((s) => s.authLogout)
  const user        = useAuthStore((s) => s.user)
  const onLoading   = useAuthStore((s) => s.onLoading)
  const onError     = useAuthStore((s) => s.onError)
  const error       = useAuthStore((s) => s.error)

  return { authLogin, authLogout, user, onLoading, onError, error }
}
```

```typescript
// src/store/hooks/useArea.hook.ts
import { useAreaStore } from '@/store/zustand/area.store'

export const useArea = () => {
  const areaGetAll    = useAreaStore((s) => s.areaGetAll)
  const areaUpsert    = useAreaStore((s) => s.areaUpsert)
  const areaRemove    = useAreaStore((s) => s.areaRemove)
  const areaSelect    = useAreaStore((s) => s.areaSelect)
  const areaClearError = useAreaStore((s) => s.areaClearError)
  const areaList      = useAreaStore((s) => s.areaList)
  const selectedArea  = useAreaStore((s) => s.selectedArea)
  const onLoading     = useAreaStore((s) => s.onLoading)
  const onError       = useAreaStore((s) => s.onError)
  const error         = useAreaStore((s) => s.error)

  return {
    areaGetAll, areaUpsert, areaRemove, areaSelect, areaClearError,
    areaList, selectedArea, onLoading, onError, error,
  }
}
```

> **Nota sobre suscripciones selectivas:** Cada `useAreaStore((s) => s.field)` es una suscripción independiente. Zustand solo re-renderiza el componente cuando el campo específico cambia, no ante cualquier cambio del store. Esto evita re-renders innecesarios.

---

## 13. Protección de Rutas (Middleware)

El middleware de Next.js se ejecuta en el Edge antes de que cualquier page o API route se procese. Es la capa que protege las rutas autenticadas.

**Por qué middleware y no un HOC en cada page:** El middleware corre en el servidor, antes de renderizar nada. Un HOC en el cliente genera un flash de contenido no autorizado antes de redirigir. El middleware es más seguro y tiene mejor UX.

```typescript
// middleware.ts  (en la raíz del proyecto, fuera de src/)
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { jwtDecode } from 'jwt-decode'
import type { ITokenPayload } from '@/store/interfaces/auth.interface'

// Rutas que no requieren autenticación
const PUBLIC_ROUTES = ['/login']

// Rutas solo para admin
const ADMIN_ROUTES = ['/admin']

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Permitir rutas públicas sin verificación
  if (PUBLIC_ROUTES.some((route) => pathname.startsWith(route))) {
    return NextResponse.next()
  }

  // Leer el access token desde la cookie (solo si se implementa persistencia de token)
  // ALTERNATIVA: Si el token vive solo en memoria, las rutas protegidas se validan
  // en el componente functional usando el store de Zustand.
  // Ver nota al pie de esta sección.
  const tokenCookie = request.cookies.get('access_token')?.value

  if (!tokenCookie) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  try {
    const decoded = jwtDecode<ITokenPayload>(tokenCookie)
    const isExpired = decoded.exp * 1000 < Date.now()

    if (isExpired) {
      return NextResponse.redirect(new URL('/login', request.url))
    }

    // Verificar acceso a rutas de admin
    if (ADMIN_ROUTES.some((route) => pathname.startsWith(route))) {
      if (decoded.role !== 'admin') {
        return NextResponse.redirect(new URL('/dashboard', request.url))
      }
    }

    return NextResponse.next()
  } catch {
    // Token malformado
    return NextResponse.redirect(new URL('/login', request.url))
  }
}

export const config = {
  // Aplicar el middleware a todas las rutas excepto archivos estáticos y API routes
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/).*)'],
}
```

> **Nota sobre token en memoria vs cookie:** El middleware de Next.js corre en el servidor y no puede acceder al estado de Zustand (que vive en el browser). Para que el middleware funcione, el access token debe estar disponible en una cookie. Hay dos estrategias:
>
> **Opción A (recomendada para SSR seguro):** Al hacer login, además de guardar el `accessToken` en el store de Zustand, se persiste en una cookie `httpOnly` vía una API Route de Next.js. El middleware lee esa cookie. Ver implementación completa más abajo.
>
> **Opción B (más simple):** Proteger las rutas directamente en el componente functional: si `user === null` en el store de auth, redirigir al login con `router.push('/login')`. Esta opción genera un breve flash antes de redirigir.
>
> **Para la mayoría de los proyectos internos del equipo, la Opción B es suficiente.** Usar la Opción A si la seguridad a nivel de SSR es un requisito explícito.

### Implementación de la Opción A — API Route para persistir el token en cookie

```typescript
// src/app/api/auth/set-token/route.ts
// Esta API Route recibe el accessToken desde el cliente y lo guarda en una cookie
// httpOnly de sesión. El middleware puede leerla en el servidor.
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const { accessToken } = await request.json() as { accessToken: string }

  if (!accessToken) {
    return NextResponse.json({ error: 'Token requerido' }, { status: 400 })
  }

  const response = NextResponse.json({ ok: true })

  response.cookies.set('access_token', accessToken, {
    httpOnly: true,
    secure:   process.env.NODE_ENV === 'production',
    sameSite: 'lax',   // 'lax' permite navegación desde links externos (correo, Slack)
    path:     '/',
    maxAge:   60 * 15, // 15 minutos — igual que el access token del backend
  })

  return response
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true })
  response.cookies.delete('access_token')
  return response
}
```

> **¿Por qué `sameSite: 'lax'` y no `'strict'`?** Con `'strict'`, si el usuario llega desde un link externo (correo, Slack), el browser no envía la cookie y el middleware redirige al login aunque el usuario esté autenticado. `'lax'` permite esa navegación mientras sigue bloqueando requests cross-site no seguros (POST desde otro dominio).

```typescript
// src/store/zustand/auth.store.ts — authLogin y authLogout actualizados para Opción A
// Solo aplicar estos cambios si se usa la Opción A. Con Opción B no es necesario.

authLogin: async (payload: ILoginPayload) => {
  set({ onLoading: true, onError: false, error: '' })
  try {
    const { data: response } = await authService.login(payload)
    if (!response.success || !response.data) throw new Error(response.error ?? 'Error de autenticación')

    const token = response.data.accessToken
    const decoded = jwtDecode<ITokenPayload>(token)

    // 1. Guardar en memoria (Zustand)
    set({
      accessToken: token,
      user: { id: decoded.sub, email: decoded.email, role: decoded.role },
      onLoading: false,
    })

    // 2. Persistir en cookie httpOnly para que el middleware pueda leerlo
    await fetch('/api/auth/set-token', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ accessToken: token }),
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error al iniciar sesión'
    set({ onLoading: false, onError: true, error: message })
  }
},

authLogout: async () => {
  set({ onLoading: true })
  try {
    await authService.logout()
  } catch {
    // Ignorar error del servidor; limpiar estado local igual
  } finally {
    // Limpiar cookie de sesión del middleware
    await fetch('/api/auth/set-token', { method: 'DELETE' })
    set({ accessToken: null, user: null, onLoading: false, onError: false, error: '' })
  }
},
```

> **Nota sobre la estructura de directorios:** Al usar la Opción A, agregar la carpeta `src/app/api/auth/set-token/` a la estructura de directorios (sección 6) y al árbol final del proyecto (sección 25).

---

## 14. Componentes UI

Los componentes UI son **genéricos, reutilizables y sin lógica de negocio**. No conocen ni dependen de ningún hook, store ni service. Pueden reutilizarse en cualquier proyecto del repositorio.

**Regla:** Si un componente necesita importar un hook, un store o un service, pertenece a `components/functional/`, no a `components/ui/`.

> **Directiva `'use client'`:** Todos los componentes UI que usen hooks de React (`useState`, `useEffect`) o eventos del browser (`onClick`, `onChange`) deben incluir `'use client'` al inicio del archivo. En Next.js App Router, los componentes son Server Components por defecto.

```typescript
// src/components/ui/Button.tsx
'use client'

import React from 'react'

interface ButtonProps {
  label: string
  onClick?: () => void
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
}

export const Button: React.FC<ButtonProps> = ({
  label,
  onClick,
  type = 'button',
  disabled = false,
  variant = 'primary',
  size = 'md',
}) => {
  const variants = {
    primary:   'bg-indigo-600 text-white hover:bg-indigo-700 focus-visible:ring-indigo-500',
    secondary: 'bg-gray-100 text-gray-800 hover:bg-gray-200 focus-visible:ring-gray-400',
    danger:    'bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500',
    ghost:     'text-indigo-600 hover:bg-indigo-50 focus-visible:ring-indigo-500',
  }
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`
        inline-flex items-center justify-center rounded-lg font-medium
        transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]} ${sizes[size]}
      `}
    >
      {label}
    </button>
  )
}
```

```typescript
// src/components/ui/InputText.tsx
'use client'

import React from 'react'

interface InputTextProps {
  label: string
  name: string
  value: string
  onChange: (value: string) => void
  type?: 'text' | 'email' | 'password'
  placeholder?: string
  error?: string
  disabled?: boolean
  required?: boolean
}

export const InputText: React.FC<InputTextProps> = ({
  label,
  name,
  value,
  onChange,
  type = 'text',
  placeholder,
  error,
  disabled = false,
  required = false,
}) => (
  <div className="flex flex-col gap-1">
    <label htmlFor={name} className="text-sm font-medium text-gray-700">
      {label}
      {required && <span className="ml-1 text-red-500">*</span>}
    </label>
    <input
      id={name}
      name={name}
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      className={`
        rounded-lg border px-3 py-2 text-sm text-gray-900 placeholder-gray-400
        focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent
        disabled:bg-gray-50 disabled:cursor-not-allowed
        ${error ? 'border-red-400 bg-red-50' : 'border-gray-300 bg-white'}
      `}
    />
    {error && <p className="text-xs text-red-600">{error}</p>}
  </div>
)
```

```typescript
// src/components/ui/InputSelect.tsx
'use client'

import React from 'react'

interface SelectOption {
  value: string
  label: string
}

interface InputSelectProps {
  label: string
  name: string
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  placeholder?: string
  error?: string
  disabled?: boolean
  required?: boolean
}

export const InputSelect: React.FC<InputSelectProps> = ({
  label,
  name,
  value,
  onChange,
  options,
  placeholder = 'Seleccionar...',
  error,
  disabled = false,
  required = false,
}) => (
  <div className="flex flex-col gap-1">
    <label htmlFor={name} className="text-sm font-medium text-gray-700">
      {label}
      {required && <span className="ml-1 text-red-500">*</span>}
    </label>
    <select
      id={name}
      name={name}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className={`
        rounded-lg border px-3 py-2 text-sm text-gray-900
        focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent
        disabled:bg-gray-50 disabled:cursor-not-allowed
        ${error ? 'border-red-400 bg-red-50' : 'border-gray-300 bg-white'}
      `}
    >
      <option value="">{placeholder}</option>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
    {error && <p className="text-xs text-red-600">{error}</p>}
  </div>
)
```

```typescript
// src/components/ui/Spinner.tsx
import React from 'react'

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg'
}

export const Spinner: React.FC<SpinnerProps> = ({ size = 'md' }) => {
  const sizes = { sm: 'h-4 w-4', md: 'h-6 w-6', lg: 'h-10 w-10' }

  return (
    <div className="flex items-center justify-center py-8">
      <div
        className={`${sizes[size]} animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600`}
        role="status"
        aria-label="Cargando"
      />
    </div>
  )
}
```

```typescript
// src/components/ui/ErrorMessage.tsx
import React from 'react'

interface ErrorMessageProps {
  message: string
  onRetry?: () => void
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({ message, onRetry }) => (
  <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3">
    <div className="flex items-start gap-2">
      <div className="flex-1">
        <p className="text-sm font-medium text-red-800">Ocurrió un error</p>
        <p className="mt-1 text-sm text-red-600">{message}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="shrink-0 text-sm text-red-700 underline hover:text-red-900"
        >
          Reintentar
        </button>
      )}
    </div>
  </div>
)
```

```typescript
// src/components/ui/Table.tsx
import React from 'react'

export interface Column<T> {
  key: keyof T
  label: string
  render?: (value: T[keyof T], row: T) => React.ReactNode
}

interface TableProps<T> {
  data: T[]
  columns: Column<T>[]
  emptyMessage?: string
  onRowClick?: (row: T) => void
}

export function Table<T extends { id?: string }>({
  data,
  columns,
  emptyMessage = 'Sin datos disponibles',
  onRowClick,
}: TableProps<T>) {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-xs font-medium uppercase tracking-wider text-gray-500">
          <tr>
            {columns.map((col) => (
              <th key={String(col.key)} className="px-4 py-3 text-left">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white">
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-12 text-center text-sm text-gray-400"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, i) => (
              <tr
                key={row.id ?? i}
                onClick={() => onRowClick?.(row)}
                className={`transition-colors ${onRowClick ? 'cursor-pointer hover:bg-indigo-50' : 'hover:bg-gray-50'}`}
              >
                {columns.map((col) => (
                  <td key={String(col.key)} className="px-4 py-3 text-gray-700">
                    {col.render
                      ? col.render(row[col.key], row)
                      : String(row[col.key] ?? '')}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
```

```typescript
// src/components/ui/Modal.tsx
'use client'

import React, { useEffect } from 'react'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  size?: 'sm' | 'md' | 'lg'
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
}) => {
  // Cerrar con Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    if (isOpen) document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const sizes = {
    sm: 'max-w-sm',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className={`relative w-full ${sizes[size]} rounded-xl bg-white p-6 shadow-xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id="modal-title" className="text-lg font-semibold text-gray-900">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
```

---

## 15. Componentes Layout

Los componentes de layout son piezas estructurales. Son consumidos desde `src/app/layout.tsx`. El layout raíz incluye `Sidebar` y `Header` para páginas autenticadas.

```typescript
// src/components/layout/Sidebar.tsx
'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface NavItem {
  href: string
  label: string
  icon?: React.ReactNode
}

const navItems: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/users',     label: 'Usuarios'  },
  { href: '/areas',     label: 'Áreas'     },
]

export const Sidebar: React.FC = () => {
  const pathname = usePathname()

  return (
    <aside className="w-64 shrink-0 border-r border-gray-200 bg-white">
      <div className="flex h-16 items-center border-b border-gray-200 px-6">
        <span className="font-bold text-gray-900">Mi Aplicación</span>
      </div>
      <nav className="p-4">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href)
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </aside>
  )
}
```

```typescript
// src/components/layout/Header.tsx
'use client'

import React from 'react'
import { useAuth } from '@/store/hooks/useAuth.hook'
import { useRouter } from 'next/navigation'

export const Header: React.FC = () => {
  const { user, authLogout } = useAuth()
  const router = useRouter()

  const handleLogout = async () => {
    await authLogout()
    router.push('/login')
  }

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-6">
      <div /> {/* Espacio izquierdo — agregar breadcrumbs si se necesita */}
      <div className="flex items-center gap-4">
        {user && (
          <>
            <span className="text-sm text-gray-600">{user.email}</span>
            <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
              {user.role}
            </span>
            <button
              onClick={handleLogout}
              className="text-sm text-gray-500 hover:text-gray-800 transition-colors"
            >
              Cerrar sesión
            </button>
          </>
        )}
      </div>
    </header>
  )
}
```

```typescript
// src/app/layout.tsx
// Layout raíz: aplica a todas las páginas bajo /
// Las páginas públicas (login) pueden usar su propio layout anidado
import type { Metadata } from 'next'
import { Header } from '@/components/layout/Header'
import { Sidebar } from '@/components/layout/Sidebar'
import '@/styles/globals.css'

export const metadata: Metadata = {
  title: 'Mi Aplicación',
  description: 'Sistema de gestión',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="bg-gray-50">
        <div className="flex h-screen overflow-hidden">
          <Sidebar />
          <div className="flex flex-1 flex-col overflow-hidden">
            <Header />
            <main className="flex-1 overflow-auto p-6">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  )
}
```

### Layout público para páginas sin Sidebar

Las páginas que no deben mostrar el Sidebar (como `/login`) usan un `layout.tsx` propio dentro de su carpeta. Next.js App Router aplica layouts de forma anidada, por lo que un layout dentro de `/login/` **reemplaza** el layout raíz para esa ruta.

```typescript
// src/app/login/layout.tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Iniciar sesión',
}

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      {children}
    </div>
  )
}
```

> **IMPORTANTE:** Este layout solo se aplica a la ruta `/login` y sus sub-rutas. El layout raíz (`app/layout.tsx`) aplica a todo lo demás.

---

## 16. Componentes Functional

Los componentes functional son **específicos del dominio del proyecto**. Se arman componiendo componentes UI. Consumen hooks para acceder al estado y las acciones. No son reutilizables fuera del contexto del negocio.

**Regla:** Si la page tiene más de una línea de JSX propio, ese contenido debe moverse a un componente functional.

> **Directiva `'use client'`:** Los componentes functional siempre necesitan `'use client'` porque consumen hooks (`useEffect`, hooks de Zustand, `useRouter`).

```typescript
// src/components/functional/auth/LoginForm.tsx
'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/store/hooks/useAuth.hook'
import { InputText } from '@/components/ui/InputText'
import { Button } from '@/components/ui/Button'
import { ErrorMessage } from '@/components/ui/ErrorMessage'

export const LoginForm: React.FC = () => {
  const router = useRouter()
  const { authLogin, user, onLoading, onError, error } = useAuth()

  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')

  // Redirigir si ya está autenticado
  useEffect(() => {
    if (user) router.push('/dashboard')
  }, [user, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await authLogin({ email, password })
  }

  return (
    <div className="w-full max-w-sm rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
      <h1 className="mb-6 text-xl font-semibold text-gray-900">Iniciar sesión</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <InputText
          label="Email"
          name="email"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="correo@ejemplo.com"
          required
          disabled={onLoading}
        />
        <InputText
          label="Contraseña"
          name="password"
          type="password"
          value={password}
          onChange={setPassword}
          placeholder="••••••••"
          required
          disabled={onLoading}
        />

        {onError && <ErrorMessage message={error} />}

        <Button
          label={onLoading ? 'Ingresando...' : 'Ingresar'}
          type="submit"
          disabled={onLoading || !email || !password}
          variant="primary"
          size="lg"
        />
      </form>
    </div>
  )
}
```

```typescript
// src/components/functional/area/AreaList.tsx
'use client'

import React, { useEffect, useState } from 'react'
import { useArea } from '@/store/hooks/useArea.hook'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import { ErrorMessage } from '@/components/ui/ErrorMessage'
import { Table, Column } from '@/components/ui/Table'
import { Modal } from '@/components/ui/Modal'
import { AreaForm } from './AreaForm'
import { IArea } from '@/store/interfaces/area.interface'

const columns: Column<IArea>[] = [
  { key: 'name',      label: 'Nombre'         },
  { key: 'createdAt', label: 'Fecha creación',
    render: (value) => new Date(value as string).toLocaleDateString('es-CL') },
]

export const AreaList: React.FC = () => {
  const {
    areaGetAll, areaRemove, areaSelect,
    areaList, selectedArea, onLoading, onError, error,
  } = useArea()

  const [isFormOpen, setIsFormOpen] = useState(false)

  useEffect(() => {
    areaGetAll()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleEdit = (area: IArea) => {
    areaSelect(area)
    setIsFormOpen(true)
  }

  const handleCreate = () => {
    areaSelect(null)
    setIsFormOpen(true)
  }

  const handleRemove = async (id: string) => {
    if (!confirm('¿Eliminar esta área?')) return
    await areaRemove(id)
  }

  const handleCloseForm = () => {
    setIsFormOpen(false)
    areaSelect(null)
  }

  const columnsWithActions: Column<IArea>[] = [
    ...columns,
    {
      key: 'id',
      label: 'Acciones',
      render: (_, row) => (
        <div className="flex gap-2">
          <Button label="Editar"    onClick={() => handleEdit(row)}       variant="secondary" size="sm" />
          <Button label="Eliminar"  onClick={() => handleRemove(row.id)}  variant="danger"    size="sm" />
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Áreas</h2>
        <Button label="Nueva área" onClick={handleCreate} />
      </div>

      {onLoading && <Spinner />}
      {onError   && <ErrorMessage message={error} onRetry={areaGetAll} />}
      {!onLoading && !onError && (
        <Table data={areaList} columns={columnsWithActions} emptyMessage="No hay áreas registradas" />
      )}

      <Modal
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        title={selectedArea ? 'Editar área' : 'Nueva área'}
      >
        <AreaForm onSuccess={handleCloseForm} />
      </Modal>
    </div>
  )
}
```

```typescript
// src/components/functional/area/AreaForm.tsx
'use client'

import React, { useState, useEffect } from 'react'
import { useArea } from '@/store/hooks/useArea.hook'
import { InputText } from '@/components/ui/InputText'
import { Button } from '@/components/ui/Button'
import { ErrorMessage } from '@/components/ui/ErrorMessage'

interface AreaFormProps {
  onSuccess: () => void
}

export const AreaForm: React.FC<AreaFormProps> = ({ onSuccess }) => {
  const { areaUpsert, selectedArea, onLoading, onError, error, areaClearError } = useArea()

  const [name, setName]       = useState('')
  const [nameError, setNameError] = useState('')

  // Pre-cargar datos si se está editando
  useEffect(() => {
    if (selectedArea) {
      setName(selectedArea.name)
    }
  }, [selectedArea])

  const validate = (): boolean => {
    if (!name.trim()) {
      setNameError('El nombre es requerido')
      return false
    }
    setNameError('')
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    await areaUpsert({ id: selectedArea?.id, name: name.trim() })

    // Si no hay error en el store después del submit, cerrar el formulario
    // Se lee el estado actualizado del store vía getState() para evitar
    // problemas de stale closures con el onError del hook
    const { useAreaStore } = await import('@/store/zustand/area.store')
    if (!useAreaStore.getState().onError) {
      onSuccess()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <InputText
        label="Nombre del área"
        name="name"
        value={name}
        onChange={(v) => { setName(v); setNameError('') }}
        placeholder="Ej: Tecnología"
        error={nameError}
        required
        disabled={onLoading}
      />

      {onError && <ErrorMessage message={error} onRetry={areaClearError} />}

      <div className="flex justify-end gap-2 pt-2">
        <Button label="Cancelar" onClick={onSuccess} variant="ghost" disabled={onLoading} />
        <Button
          label={onLoading ? 'Guardando...' : selectedArea ? 'Actualizar' : 'Crear'}
          type="submit"
          disabled={onLoading}
        />
      </div>
    </form>
  )
}
```

---

## 17. App y Pages

Las pages son la **capa más delgada** del proyecto. Su único propósito es ser el punto de entrada de una ruta y renderizar el componente functional correspondiente.

```typescript
// src/app/login/page.tsx
import { LoginForm } from '@/components/functional/auth/LoginForm'

export default function LoginPage() {
  return <LoginForm />
}
```

```typescript
// src/app/areas/page.tsx
import { AreaList } from '@/components/functional/area/AreaList'

export default function AreasPage() {
  return <AreaList />
}
```

```typescript
// src/app/page.tsx
// La raíz redirige al dashboard (o al login si no está autenticado)
import { redirect } from 'next/navigation'

export default function HomePage() {
  redirect('/dashboard')
}
```

> **NOTA:** Las pages son Server Components por defecto en Next.js App Router. No agregar `'use client'` a las pages: esa directiva va en los componentes functional que consumen hooks.

---

## 18. Flujo Completo de Datos

### 18.1 Flujo de Autenticación

```
LoginForm → useAuth → authLogin (store) → authService.login (HTTP POST)
                                               ↓
                           backend retorna { accessToken } en body
                           + cookie httpOnly refreshToken automática
                                               ↓
                       store decodifica JWT → guarda user + accessToken en memoria
                                               ↓
                       useEffect detecta user ≠ null → router.push('/dashboard')
```

**Renovación automática de token:**

```
request con accessToken expirado → API retorna 401
      ↓
interceptor de response detecta 401
      ↓
POST /auth/refresh (cookie httpOnly se envía automáticamente)
      ↓
nuevo accessToken → store.setAccessToken(newToken)
      ↓
request original se reintenta con el nuevo token
```

### 18.2 GET (lectura)

```
componente monta → useEffect → hook → store.areaGetAll() → areaService.getAll()
                                              ↓
                                   set({ onLoading: true })
                                              ↓
                                   respuesta del backend
                                              ↓
                                   set({ areaList: data, onLoading: false })
                                              ↓
                           componente re-renderiza con datos nuevos
```

**Carga automática al montar el componente:**

```typescript
const { areaGetAll, areaList, onLoading, onError, error } = useArea()

useEffect(() => {
  areaGetAll()
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [])
```

> **¿Por qué el comentario `eslint-disable`?** El linter de Next.js solicita incluir `areaGetAll` en las dependencias del `useEffect`. Sin embargo, las acciones de Zustand son referencias estables (no cambian entre renders), por lo que incluirlas generaría renders infinitos si no están memorizadas. Documentar el motivo con el comentario es la práctica correcta.

### 18.3 POST / PUT / DELETE (escritura)

```
handleSubmit → hook → store.areaUpsert(payload) → areaService.upsert(payload)
                              ↓
                    set({ onLoading: true })
                              ↓
                    respuesta del backend (área creada/actualizada)
                              ↓
                    set({ areaList: [lista actualizada], onLoading: false })
                              ↓
              componente detecta onError === false → llama onSuccess() → cierra modal
```

---

## 19. Convenciones de Naming

| Elemento | Convención | Ejemplo |
|---|---|---|
| Archivos de interface | `{entity}.interface.ts` | `user.interface.ts` |
| Archivos de service | `{entity}.service.ts` | `user.service.ts` |
| Archivos de store | `{entity}.store.ts` | `user.store.ts` |
| Archivos de hook | `use{Entity}.hook.ts` | `useUser.hook.ts` |
| Componentes UI | PascalCase | `Button.tsx`, `InputText.tsx` |
| Componentes Functional | PascalCase descriptivo | `AreaList.tsx`, `AreaForm.tsx` |
| Componentes Layout | PascalCase | `Header.tsx`, `Sidebar.tsx` |
| Interfaces | Prefijo `I` + PascalCase | `IUser`, `IDataResponse` |
| Payloads de escritura | `I{Entity}{Action}Payload` | `IAreaUpsertPayload` |
| Acciones del store | `{entity}{Action}` | `areaGetAll`, `areaUpsert` |
| Hook exportado | `use{Entity}` | `useArea` |
| Store exportado | `use{Entity}Store` | `useAreaStore` |
| Pages | carpeta en minúscula | `src/app/areas/page.tsx` |

### Cuándo usar `'use client'`

| Situación | Directiva |
|---|---|
| Componente usa `useState`, `useEffect`, o cualquier hook de React | `'use client'` |
| Componente consume un hook de Zustand | `'use client'` |
| Componente maneja eventos del browser (`onClick`, `onChange`) | `'use client'` |
| Page que solo renderiza un componente functional | ❌ No necesita (el functional ya la tiene) |
| Componente de layout que usa `usePathname` o `useRouter` | `'use client'` |
| Componente UI puramente estático (sin interactividad) | ❌ No necesita |

---

## 20. Cómo Agregar una Nueva Entidad

Esta sección describe el proceso completo para agregar una nueva entidad al sistema. Usar como checklist en cada feature nueva.

**Ejemplo: agregar la entidad `Product`**

### Paso 1: Interface

```typescript
// src/store/interfaces/product.interface.ts
// Sincronizar con: api/src/interfaces/models/product.ts
export interface IProduct {
  id: string
  name: string
  price: number
  areaId: string | null
  createdAt: string
  updatedAt: string
}

export interface IProductUpsertPayload {
  id?: string
  name: string
  price: number
  areaId?: string
}
```

### Paso 2: Service

```typescript
// src/store/services/product.service.ts
import { api } from '@/utils/api'
import { IDataResponse } from '@/store/interfaces/response.interface'
import { IProduct, IProductUpsertPayload } from '@/store/interfaces/product.interface'

export const productService = {
  getAll:   ()                              => api.get<IDataResponse<IProduct[]>>('/products/getAll'),
  getById:  (id: string)                   => api.get<IDataResponse<IProduct>>(`/products/getById/${id}`),
  upsert:   (payload: IProductUpsertPayload) => api.post<IDataResponse<IProduct>>('/products/upsert', payload),
  remove:   (id: string)                   => api.delete<IDataResponse<IProduct[]>>(`/products/remove/${id}`),
}
```

### Paso 3: Store de Zustand

```typescript
// src/store/zustand/product.store.ts
import { create } from 'zustand'
import { IProduct, IProductUpsertPayload } from '@/store/interfaces/product.interface'
import { productService } from '@/store/services/product.service'

interface ProductState {
  productList: IProduct[]
  selectedProduct: IProduct | null
  onLoading: boolean
  onError: boolean
  error: string

  productGetAll:  () => Promise<void>
  productUpsert:  (payload: IProductUpsertPayload) => Promise<void>
  productRemove:  (id: string) => Promise<void>
  productSelect:  (product: IProduct | null) => void
  productClearError: () => void
}

export const useProductStore = create<ProductState>((set) => ({
  productList: [],
  selectedProduct: null,
  onLoading: false,
  onError: false,
  error: '',

  productGetAll: async () => {
    set({ onLoading: true, onError: false, error: '' })
    try {
      const { data: response } = await productService.getAll()
      if (!response.success) throw new Error(response.error ?? 'Error desconocido')
      set({ productList: response.data ?? [], onLoading: false })
    } catch (err: unknown) {
      set({ onLoading: false, onError: true, error: err instanceof Error ? err.message : 'Error' })
    }
  },

  productUpsert: async (payload) => {
    set({ onLoading: true, onError: false, error: '' })
    try {
      const { data: response } = await productService.upsert(payload)
      if (!response.success) throw new Error(response.error ?? 'Error desconocido')
      set((state) => ({
        productList: payload.id
          ? state.productList.map((p) => (p.id === payload.id ? response.data! : p))
          : [...state.productList, response.data!],
        onLoading: false,
        selectedProduct: null,
      }))
    } catch (err: unknown) {
      set({ onLoading: false, onError: true, error: err instanceof Error ? err.message : 'Error' })
    }
  },

  productRemove: async (id) => {
    set({ onLoading: true, onError: false, error: '' })
    try {
      const { data: response } = await productService.remove(id)
      if (!response.success) throw new Error(response.error ?? 'Error desconocido')
      set({ productList: response.data ?? [], onLoading: false })
    } catch (err: unknown) {
      set({ onLoading: false, onError: true, error: err instanceof Error ? err.message : 'Error' })
    }
  },

  productSelect:     (product) => set({ selectedProduct: product }),
  productClearError: ()        => set({ onError: false, error: '' }),
}))
```

### Paso 4: Hook

```typescript
// src/store/hooks/useProduct.hook.ts
import { useProductStore } from '@/store/zustand/product.store'

export const useProduct = () => {
  const productGetAll    = useProductStore((s) => s.productGetAll)
  const productUpsert    = useProductStore((s) => s.productUpsert)
  const productRemove    = useProductStore((s) => s.productRemove)
  const productSelect    = useProductStore((s) => s.productSelect)
  const productClearError = useProductStore((s) => s.productClearError)
  const productList      = useProductStore((s) => s.productList)
  const selectedProduct  = useProductStore((s) => s.selectedProduct)
  const onLoading        = useProductStore((s) => s.onLoading)
  const onError          = useProductStore((s) => s.onError)
  const error            = useProductStore((s) => s.error)

  return {
    productGetAll, productUpsert, productRemove, productSelect, productClearError,
    productList, selectedProduct, onLoading, onError, error,
  }
}
```

### Paso 5: Componentes Functional

Crear `src/components/functional/product/ProductList.tsx` y `ProductForm.tsx` siguiendo el mismo patrón de `AreaList.tsx` y `AreaForm.tsx`.

### Paso 6: Page

```typescript
// src/app/products/page.tsx
import { ProductList } from '@/components/functional/product/ProductList'

export default function ProductsPage() {
  return <ProductList />
}
```

### Paso 7: Agregar al Sidebar

```typescript
// src/components/layout/Sidebar.tsx — agregar la nueva ruta
const navItems: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/users',     label: 'Usuarios'  },
  { href: '/areas',     label: 'Áreas'     },
  { href: '/products',  label: 'Productos' }, // ← nueva línea
]
```

### Paso 8: Tests

Crear `tests/unit/store/product.store.test.ts` siguiendo el patrón de la sección 22.

### Resumen — Archivos a crear por entidad nueva

| # | Archivo | Acción |
|---|---|---|
| 1 | `src/store/interfaces/{entity}.interface.ts` | Definir `I{Entity}` y `I{Entity}UpsertPayload` |
| 2 | `src/store/services/{entity}.service.ts` | Service con `getAll`, `getById`, `upsert`, `remove` |
| 3 | `src/store/zustand/{entity}.store.ts` | Store con estado y acciones |
| 4 | `src/store/hooks/use{Entity}.hook.ts` | Hook que encapsula el store |
| 5 | `src/components/functional/{entity}/{Entity}List.tsx` | Componente de lista |
| 6 | `src/components/functional/{entity}/{Entity}Form.tsx` | Componente de formulario |
| 7 | `src/app/{entity}/page.tsx` | Page (una línea) |
| 8 | `src/components/layout/Sidebar.tsx` | **Modificar:** agregar ítem de navegación |
| 9 | `tests/unit/store/{entity}.store.test.ts` | Tests unitarios del store |

---

## 21. Docker

### .dockerignore

```dockerignore
node_modules
.next
.env.local
.env.*.local
.git
.gitignore
coverage
tests
*.md
.vscode
.idea
```

### Dockerfile (Multi-stage Build)

```dockerfile
# ─── Etapa 1: Dependencias ───
FROM node:22-alpine AS deps

WORKDIR /app

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

# ─── Etapa 2: Build ───
FROM node:22-alpine AS builder

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Desactivar telemetría de Next.js en build
ENV NEXT_TELEMETRY_DISABLED=1

# Las variables NEXT_PUBLIC_ deben estar disponibles en el build
# En CI/CD, inyectar vía --build-arg o variables del pipeline
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

RUN yarn build

# ─── Etapa 3: Producción ───
FROM node:22-alpine AS production

RUN apk add --no-cache tzdata dumb-init
ENV TZ=America/Santiago
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Ejecutar como usuario no-root
RUN addgroup -g 1001 appgroup && \
    adduser -u 1001 -G appgroup -s /bin/sh -D appuser

WORKDIR /app

# Copiar solo los artefactos del build standalone
COPY --from=builder /app/public         ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static   ./.next/static

USER appuser

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/api/health 2>/dev/null || \
      wget --no-verbose --tries=1 --spider http://localhost:3000 || exit 1

# dumb-init maneja señales correctamente (graceful shutdown desde PID 1)
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "server.js"]
```

> **IMPORTANTE:** Las variables `NEXT_PUBLIC_*` se incrustan en el bundle de JavaScript en tiempo de **build**, no en runtime. Por eso el Dockerfile las recibe como `ARG`. En runtime, las variables del servidor (sin `NEXT_PUBLIC_`) sí pueden inyectarse vía orquestador.

### docker-compose.yml (solo desarrollo local)

```yaml
version: "3.8"

services:
  app:
    build:
      context: .
      target: production
      args:
        NEXT_PUBLIC_API_URL: http://localhost:3001/api/v1
    ports:
      - "3000:3000"
    restart: unless-stopped
```

---

## 22. Testing

### Configuración de Vitest

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov', 'html'],
      exclude: [
        'node_modules/',
        '.next/',
        'tests/',
        'src/app/',            // Pages son demasiado delgadas para testear directamente
        'src/components/layout/', // Layout tiene dependencias de navegación difíciles de mockear
      ],
      thresholds: {
        lines: 70,
        functions: 70,
        branches: 70,
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

### Setup de Tests

```typescript
// tests/setup.ts
import '@testing-library/jest-dom'
import { vi } from 'vitest'

// Mock de next/navigation para tests que usen useRouter, usePathname, etc.
vi.mock('next/navigation', () => ({
  useRouter:   () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  usePathname: () => '/',
  redirect:    vi.fn(),
}))

// Mock del módulo api para que los tests no hagan llamadas HTTP reales
vi.mock('@/utils/api', () => ({
  api: {
    get:    vi.fn(),
    post:   vi.fn(),
    put:    vi.fn(),
    delete: vi.fn(),
    interceptors: {
      request:  { use: vi.fn() },
      response: { use: vi.fn() },
    },
  },
}))
```

### Test del Store

```typescript
// tests/unit/store/area.store.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { act } from 'react'
import { useAreaStore } from '@/store/zustand/area.store'
import { areaService } from '@/store/services/area.service'

vi.mock('@/store/services/area.service')

const mockArea = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  name: 'Tecnología',
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
}

describe('useAreaStore', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Resetear el store antes de cada test
    useAreaStore.setState({
      areaList: [], selectedArea: null,
      onLoading: false, onError: false, error: '',
    })
  })

  describe('areaGetAll', () => {
    it('debería cargar la lista de áreas correctamente', async () => {
      vi.mocked(areaService.getAll).mockResolvedValue({
        data: { success: true, data: [mockArea], error: null },
      } as never)

      await act(async () => {
        await useAreaStore.getState().areaGetAll()
      })

      const state = useAreaStore.getState()
      expect(state.areaList).toHaveLength(1)
      expect(state.areaList[0].name).toBe('Tecnología')
      expect(state.onLoading).toBe(false)
      expect(state.onError).toBe(false)
    })

    it('debería manejar error del servidor', async () => {
      vi.mocked(areaService.getAll).mockResolvedValue({
        data: { success: false, data: null, error: 'Error de servidor' },
      } as never)

      await act(async () => {
        await useAreaStore.getState().areaGetAll()
      })

      const state = useAreaStore.getState()
      expect(state.onError).toBe(true)
      expect(state.error).toBe('Error de servidor')
      expect(state.areaList).toHaveLength(0)
    })

    it('debería manejar errores de red', async () => {
      vi.mocked(areaService.getAll).mockRejectedValue(new Error('Network Error'))

      await act(async () => {
        await useAreaStore.getState().areaGetAll()
      })

      const state = useAreaStore.getState()
      expect(state.onError).toBe(true)
      expect(state.error).toBe('Network Error')
    })
  })

  describe('areaUpsert', () => {
    it('debería crear un área y agregarla a la lista', async () => {
      vi.mocked(areaService.upsert).mockResolvedValue({
        data: { success: true, data: mockArea, error: null },
      } as never)

      await act(async () => {
        await useAreaStore.getState().areaUpsert({ name: 'Tecnología' })
      })

      const state = useAreaStore.getState()
      expect(state.areaList).toHaveLength(1)
      expect(state.areaList[0].name).toBe('Tecnología')
    })

    it('debería actualizar un área existente en la lista', async () => {
      const updatedArea = { ...mockArea, name: 'Tech' }

      useAreaStore.setState({ areaList: [mockArea] })

      vi.mocked(areaService.upsert).mockResolvedValue({
        data: { success: true, data: updatedArea, error: null },
      } as never)

      await act(async () => {
        await useAreaStore.getState().areaUpsert({ id: mockArea.id, name: 'Tech' })
      })

      const state = useAreaStore.getState()
      expect(state.areaList).toHaveLength(1)
      expect(state.areaList[0].name).toBe('Tech')
    })
  })
})
```

### Test de Componente Functional

```typescript
// tests/unit/components/area/AreaList.test.tsx
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { AreaList } from '@/components/functional/area/AreaList'
import { useArea } from '@/store/hooks/useArea.hook'

// Mock del hook para aislar el componente del store real
vi.mock('@/store/hooks/useArea.hook')

const mockUseArea = {
  areaGetAll:     vi.fn(),
  areaUpsert:     vi.fn(),
  areaRemove:     vi.fn(),
  areaSelect:     vi.fn(),
  areaClearError: vi.fn(),
  areaList:       [],
  selectedArea:   null,
  onLoading:      false,
  onError:        false,
  error:          '',
}

describe('AreaList', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(useArea).mockReturnValue(mockUseArea)
  })

  it('debería llamar a areaGetAll al montar', () => {
    render(<AreaList />)
    expect(mockUseArea.areaGetAll).toHaveBeenCalledTimes(1)
  })

  it('debería mostrar Spinner mientras carga', () => {
    vi.mocked(useArea).mockReturnValue({ ...mockUseArea, onLoading: true })
    render(<AreaList />)
    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('debería mostrar ErrorMessage cuando hay error', () => {
    vi.mocked(useArea).mockReturnValue({
      ...mockUseArea, onError: true, error: 'Error de conexión',
    })
    render(<AreaList />)
    expect(screen.getByText('Error de conexión')).toBeInTheDocument()
  })

  it('debería mostrar la tabla con datos', () => {
    vi.mocked(useArea).mockReturnValue({
      ...mockUseArea,
      areaList: [{ id: '1', name: 'Tecnología', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' }],
    })
    render(<AreaList />)
    expect(screen.getByText('Tecnología')).toBeInTheDocument()
  })

  it('debería abrir el modal al hacer clic en "Nueva área"', async () => {
    render(<AreaList />)
    fireEvent.click(screen.getByText('Nueva área'))
    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })
  })
})
```

### Estructura de Tests

```
tests/
├── setup.ts                            # Setup global (mocks de next/navigation y api)
├── unit/
│   ├── store/
│   │   ├── auth.store.test.ts
│   │   └── area.store.test.ts
│   └── components/
│       ├── auth/
│       │   └── LoginForm.test.tsx
│       └── area/
│           └── AreaList.test.tsx
```

**Qué testear en cada capa:**

| Capa | Qué testear | Qué mockear |
|---|---|---|
| **Store** | Ciclo de vida de acciones, manejo de errores, actualización del estado | Services |
| **Functional** | Render condicional (loading/error/datos), interacciones del usuario | Hooks |
| **UI** | Props, variantes, accesibilidad | Nada (son funciones puras) |

---

## 23. Scripts de Ejecución

```json
{
  "scripts": {
    "dev":           "next dev --turbopack -p 3020",
    "build":         "next build",
    "start":         "next start -p 3020",
    "lint":          "next lint",
    "typecheck":     "tsc --noEmit",
    "test":          "vitest run",
    "test:watch":    "vitest",
    "test:coverage": "vitest run --coverage"
  }
}
```

| Script | Cuándo usarlo |
|---|---|
| `yarn dev` | Desarrollo local con hot reload (Turbopack) |
| `yarn build` | Verificar que el build de producción compila sin errores |
| `yarn start` | Correr el build de producción localmente |
| `yarn lint` | Verificar reglas de ESLint (obligatorio antes de PR) |
| `yarn typecheck` | Verificar tipos sin compilar (obligatorio antes de PR) |
| `yarn test` | CI/CD y verificación previa al merge |
| `yarn test:watch` | Desarrollo de tests con re-ejecución automática |
| `yarn test:coverage` | Verificar cobertura de tests |

---

## 24. Checklist Pre-Deploy

Verificar antes de llevar cualquier frontend a producción:

**Variables y Seguridad**
- [ ] `.env.local` NO está en el repositorio ni en la imagen Docker
- [ ] Ningún secreto tiene el prefijo `NEXT_PUBLIC_`
- [ ] No hay `console.log` de depuración en el código (`yarn lint` pasa sin errores)
- [ ] Ninguna variable de entorno está hardcodeada fuera de `utils/config.ts`

**Build y Calidad**
- [ ] `yarn typecheck` pasa sin errores
- [ ] `yarn build` completa sin errores ni warnings críticos
- [ ] `yarn lint` pasa sin errores
- [ ] `yarn test` pasa con cobertura ≥ 70%
- [ ] Todas las interfaces del frontend están sincronizadas con el backend

**Next.js**
- [ ] `output: 'standalone'` activo en `next.config.ts`
- [ ] `NEXT_TELEMETRY_DISABLED=1` configurado en el Dockerfile
- [ ] Headers de seguridad configurados en `next.config.ts`
- [ ] Variables `NEXT_PUBLIC_*` inyectadas como `ARG` en el Dockerfile (no hardcodeadas)

**Docker e Infraestructura**
- [ ] Docker corre como usuario no-root (UID 1001)
- [ ] HEALTHCHECK activo y respondiendo
- [ ] `dumb-init` instalado para graceful shutdown
- [ ] Headers de seguridad verificados con [securityheaders.com](https://securityheaders.com)
- [ ] HTTPS obligatorio en producción (nunca HTTP)

---

## 25. Estructura Final del Proyecto

```
app/
├── src/
│   ├── app/
│   │   ├── layout.tsx                    # Layout raíz (autenticado)
│   │   ├── page.tsx                      # Redirige a /dashboard
│   │   ├── login/
│   │   │   ├── layout.tsx                # Layout público (sin Sidebar)
│   │   │   └── page.tsx
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   ├── users/
│   │   │   └── page.tsx
│   │   └── {feature}/
│   │       └── page.tsx
│   ├── components/
│   │   ├── functional/
│   │   │   ├── auth/
│   │   │   │   └── LoginForm.tsx
│   │   │   └── {entity}/
│   │   │       ├── {Entity}List.tsx
│   │   │       └── {Entity}Form.tsx
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   └── Sidebar.tsx
│   │   └── ui/
│   │       ├── Button.tsx
│   │       ├── InputText.tsx
│   │       ├── InputSelect.tsx
│   │       ├── Table.tsx
│   │       ├── Modal.tsx
│   │       ├── Spinner.tsx
│   │       └── ErrorMessage.tsx
│   ├── store/
│   │   ├── hooks/
│   │   │   ├── useAuth.hook.ts
│   │   │   └── use{Entity}.hook.ts
│   │   ├── interfaces/
│   │   │   ├── response.interface.ts
│   │   │   ├── auth.interface.ts
│   │   │   └── {entity}.interface.ts
│   │   ├── services/
│   │   │   ├── auth.service.ts
│   │   │   └── {entity}.service.ts
│   │   └── zustand/
│   │       ├── auth.store.ts
│   │       └── {entity}.store.ts
│   ├── styles/
│   │   └── globals.css
│   └── utils/
│       ├── api.ts
│       └── config.ts
├── tests/
│   ├── setup.ts
│   └── unit/
│       ├── store/
│       │   └── {entity}.store.test.ts
│       └── components/
│           └── {entity}/
│               └── {Entity}List.test.tsx
├── middleware.ts                          # Protección de rutas
├── .dockerignore
├── .env.local
├── .env.example
├── .gitignore
├── docker-compose.yml
├── Dockerfile
├── next.config.ts
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── vitest.config.ts
```

# Servicios Públicos: tres microservicios y un frontend

Aplicación web para una empresa de servicios públicos (Acueducto, Energía, Gas). Una cuenta de Google inicia sesión y gestiona clientes, servicios contratados, consumos, facturas y PQRS. El sistema está separado en tres microservicios Node.js y un frontend React.

## Arquitectura

```mermaid
flowchart LR
  U[Navegador<br/>frontend-react] -->|OAuth 2.0 + JWT| A[srv-autenticacion]
  U -->|JWT| S[srv-servicios]
  U -->|JWT| R[srv-reportes]
  A --> G[(Google OAuth)]
  A --> DB[(Supabase<br/>esquema authentication)]
  S --> DB2[(Supabase<br/>esquema servicios_publicos)]
  S --> W[Open-Meteo<br/>clima]
  R -->|HTTPS + JWT| S
  R --> IA[Gemini<br/>IA generativa]
```

| Microservicio | Qué hace |
|---|---|
| `srv-autenticacion` | Inicio de sesión con Google (OAuth 2.0), emite el JWT. |
| `srv-servicios` | CRUD de clientes, servicios, consumos, facturas y PQRS. Consulta el clima al registrar un consumo. |
| `srv-reportes` | Genera PDF de factura, consumos y PQRS. Usa IA para sugerir textos. |

Los tres comparten el mismo `JWT_SECRET` y cada uno verifica el token por su cuenta.

## Ramas, plataformas y URL

Las ramas no se fusionan entre sí. Completar las URL al desplegar.

| Componente | Rama | Plataforma | URL |
|---|---|---|---|
| Documentación y SQL | `main` | GitHub | https://github.com/sarasofiadavid28-alt/proyecto-servicios-publicos |
| srv-autenticacion | `srv-autenticacion` | Render | https://srv-autenticacion-sara.onrender.com |
| srv-servicios | `srv-servicios` | Render | https://srv-servicios-sara.onrender.com |
| srv-reportes | `srv-reportes` | Render | https://srv-reportes-sara.onrender.com |
| Frontend | `frontend-react` | Vercel | https://proyecto-servicios-publicos-chi.vercel.app |

Base de datos: Supabase (PostgreSQL), con los esquemas `authentication` y `servicios_publicos`.

## Instalación local

1. Crear el proyecto en Supabase y ejecutar en el SQL Editor `parametrization/01_authentication.sql` y `parametrization/02_servicios_publicos.sql`.
2. En cada servicio: copiar `.env.example` a `.env`, completar las variables, y ejecutar `npm install` y `npm start`.
3. Frontend: copiar `.env.example` a `.env`, ejecutar `npm install` y `npm run dev` (puerto 5173).

Puertos locales: autenticación 3001, servicios 3000, reportes 3002.

## Despliegue

- **Servicios (Render):** Web Service con la rama del servicio, comando `npm start`, variables cargadas en el panel. Render usa el pooler de Supabase en modo session (puerto 5432).
- **Frontend (Vercel):** sitio estático con Vite. `vercel.json` redirige todas las rutas a `index.html`.
- Después de desplegar el frontend, poner su URL en `CORS_ORIGIN` de cada backend y en `APP_REDIRECT_URL` (`<URL del frontend>/callback`) de autenticación.
- Render gratuito se duerme tras 15 minutos: la primera petición puede tardar cerca de un minuto.

## Variables de entorno

| Servicio | Variable | Uso |
|---|---|---|
| Todos los backends | `JWT_SECRET` | Mismo valor en los tres. |
| Todos los backends | `CORS_ORIGIN` | URL del frontend. |
| autenticacion, servicios | `DATABASE_URL`, `DB_PREPARE` | Conexión al pooler de Supabase. |
| autenticacion | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `APP_REDIRECT_URL`, `JWT_EXPIRES_IN` | OAuth y duración del token. |
| servicios | `CLIMA_BASE_URL`, `CLIMA_TIMEOUT_MS` | API de clima. |
| reportes | `SERVICIOS_URL`, `SERVICIOS_TIMEOUT_MS` | Dirección de srv-servicios. |
| reportes | `AI_API_KEY`, `AI_BASE_URL`, `AI_MODEL`, `AI_TIMEOUT_MS`, `AI_MAX_PQRS` | IA generativa. |
| frontend | `VITE_AUTH_URL`, `VITE_SERVICIOS_URL`, `VITE_REPORTES_URL` | URL de cada servicio. |

Ninguna llave se sube al repositorio: solo los archivos `.env.example`.

## Configuración de servicios externos

- **Google OAuth:** en Google Cloud Console crear un OAuth client ID de tipo Web. La URI de redirección es `https://<srv-autenticacion>/api/auth/google/callback` y debe ser idéntica a `GOOGLE_REDIRECT_URI`. Agregar las cuentas de prueba como usuarios de prueba en la pantalla de consentimiento.
- **Clima (Open-Meteo):** no requiere llave. Al registrar un consumo se consulta temperatura media diaria y precipitación del periodo con las coordenadas del cliente. Se guarda el promedio de temperatura y la **precipitación como total del periodo (mm)**. Si la API falla, el consumo se registra con esos campos en `null`.
- **IA (Gemini):** `AI_API_KEY` en el panel de Render. Los textos generados salen siempre marcados como "SUGERIDO POR IA" y requieren revisión humana. Si la IA falla, el PDF se genera igual con un texto automático.
- **PDF:** paquete `pdfkit`.

## Decisión de cuentas y clientes

Una cuenta (usuario de Google) gestiona varios clientes: relación 1:N entre `authentication.cuenta` y `servicios_publicos.cliente`. El cliente guarda el `cuenta_id` de quien lo creó. Un cliente es una persona atendida por la empresa y no tiene sesión propia.

## Endpoints

Todos los de `srv-servicios` y `srv-reportes` exigen `Authorization: Bearer <JWT>`.

| Servicio | Método y ruta | Descripción |
|---|---|---|
| autenticacion | `GET /api/auth/google` | Inicia el flujo OAuth (crea `state`). |
| autenticacion | `GET /api/auth/google/callback` | Recibe a Google y redirige al frontend con `?codigo=`. |
| autenticacion | `POST /api/auth/oauth/token` | Canjea el código de un solo uso por el JWT. |
| autenticacion | `GET /api/auth/perfil` | Datos de la cuenta autenticada. |
| servicios | `GET, POST /api/clientes` · `GET, PUT, DELETE /api/clientes/:id` | Clientes (borrado lógico). |
| servicios | `GET, POST /api/servicios` · `GET /api/servicios/cliente/:clienteId` · `PUT, DELETE /api/servicios/:id` | Servicios contratados. |
| servicios | `GET /api/consumos/servicio/:servicioId` · `POST /api/consumos` · `PUT, DELETE /api/consumos/:id` | Consumos con clima. |
| servicios | `GET /api/facturas/cliente/:clienteId` · `GET /api/facturas/:id` · `POST /api/facturas` · `PUT /api/facturas/:id/pagar` | Facturas (valor calculado en el servidor). |
| servicios | `GET, POST /api/pqrs` · `GET /api/pqrs/:id` · `PUT /api/pqrs/:id/responder` | PQRS. |
| reportes | `GET /api/reportes/factura/:facturaId` | PDF de una factura. |
| reportes | `GET /api/reportes/consumos/:clienteId` | PDF del historial de consumos con texto de IA. |
| reportes | `GET /api/reportes/pqrs` | PDF de PQRS con borradores de respuesta de IA. |

Errores: `400` validación, `401` sin token o inválido, `404` no existe, `409` conflicto, `500` interno, `502/503` dependencia caída. Siempre en JSON `{ "error": "mensaje" }`.

## Patrones de diseño

| Patrón | Servicio y archivo | Problema que resuelve | Justificación |
|---|---|---|---|
| Strategy | srv-servicios · `src/patterns/TarifaStrategy.js` | Cada tipo de servicio tiene su tarifa. | Evita `if` por tipo al facturar; agregar un servicio es agregar una estrategia. |
| Repository | srv-servicios y srv-autenticacion · `src/repositories/*Repository.js` | El SQL mezclado con la lógica de negocio. | Un repositorio por entidad aísla el SQL y facilita cambiar o probar la base. |
| Adapter | srv-servicios · `src/adapters/OpenMeteoAdapter.js` | El formato de Open-Meteo no es el del dominio. | Si el proveedor cambia solo se toca esta clase. |
| Adapter | srv-autenticacion · `src/services/GoogleAdapter.js` | Google responde con otro formato. | Traduce a `{sub, correo, nombre, foto}`. |
| Adapter | srv-reportes · `src/adapters/GeminiAdapter.js` | La respuesta de Gemini no es el texto que necesita el PDF. | Aísla el proveedor de IA. |
| Decorator | srv-reportes y srv-servicios · `src/patterns/conReintentos.js` | Fallos temporales de red o servicios dormidos. | Añade reintentos sin modificar la función original. |
| Circuit Breaker | srv-reportes y srv-servicios · `src/patterns/CircuitBreaker.js` | Insistir en una API caída o sin cuota. | Tras 3 fallos deja de llamar 60 s y usa el respaldo. |
| Factory Method | srv-reportes · `src/reportes/ReporteFactory.js` | Elegir el generador según el tipo de reporte. | Un reporte nuevo es una clase y una entrada. |
| Facade | srv-reportes · `src/services/ReportesService.js` | El controlador no debe conocer todos los pasos. | Una operación `generar` oculta datos, IA y PDF. |
| Singleton | srv-reportes · `src/clients/ServiciosClient.js` | Varias instancias del cliente HTTP. | Una sola instancia con la configuración y los reintentos. |

## Seguridad y comunicación entre servicios

- OAuth 2.0 con `state` guardado en la base de datos (sirve con varias instancias y se consume una sola vez).
- El frontend recibe un código de un solo uso, nunca el JWT en la URL, y lo canjea por `POST`.
- El JWT se firma con `JWT_SECRET` compartido y cada servicio lo verifica.
- `srv-reportes` llama a `srv-servicios` por HTTPS reenviando el token del usuario.
- Los errores no exponen trazas, SQL ni datos internos.

## Pruebas locales realizadas

Se probó de punta a punta con PostgreSQL local (scripts SQL de `parametrization/`) y los tres servicios en ejecución: canje del código de un solo uso (y rechazo al reutilizarlo), `401` sin token, CRUD de clientes/servicios/consumos/facturas/PQRS, validaciones `400`, duplicados y relaciones `409`, factura calculada en servidor, `502` en reportes con `srv-servicios` apagado, y descarga de los tres PDF con el texto automático cuando la IA no está disponible. Para pruebas locales sin SSL: `DB_SSL=false` en `.env`.

## Evidencias y entregables

- `docs/evidencias/`: capturas de despliegues, login, una operación por recurso, clima, texto de IA y descarga de los tres reportes.
- `docs/`: `reporte_factura_ejemplo.pdf`, `reporte_consumos_ejemplo.pdf`, `reporte_pqrs_ejemplo.pdf` (los incluidos son una muestra generada en local con los datos de ejemplo y sin llave de IA; reemplácelos por los descargados desde su despliegue, con el texto real de la IA).
- `docs/guia_exposicion.md`: guion cronometrado de la exposición de 5 minutos y preguntas de seguimiento.
- `postman/servicios_publicos.postman_collection.json`: colección de Postman con casos correctos y de error (400, 401, 404, 409). Importarla, cambiar las variables `auth_url`, `servicios_url` y `reportes_url` por las direcciones desplegadas y ejecutar en orden. Para el token: abrir `GET <auth_url>/api/auth/google` en el navegador, iniciar sesión con Google, copiar el parámetro `codigo` de la URL de retorno a la variable `codigo` y ejecutar «Canjear código por JWT» (guarda `token` automáticamente). El caso 502/503 se prueba apagando `srv-servicios` y pidiendo un reporte.

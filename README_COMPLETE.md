# Pomodoro Backend - API Completa

Backend completo para aplicación Pomodoro con integración de sensores IoT a través de ThingSpeak.

## 🚀 Características Implementadas

### ✅ Gestión de Usuarios
- Creación automática de usuarios
- Estadísticas personalizadas por usuario
- Middleware de autenticación por cookies
- CRUD completo de usuarios

### ✅ Sistema Pomodoro
- Registro de sesiones Pomodoro
- Logs de tiempo trabajado y pausas
- Análisis y estadísticas avanzadas
- Leaderboard de usuarios
- CRUD completo de logs

### ✅ Gestión de Sesiones
- Sesiones de trabajo y descanso
- Sesiones Pomodoro detalladas con pausas
- Analíticas de productividad
- CRUD completo de sesiones

### ✅ Integración IoT (ThingSpeak)

- Sincronización automática de datos de sensores
- Soporte para múltiples tipos de sensores
- Estadísticas y análisis de datos de sensores
- Tareas programadas para obtención de datos
- API completa para gestión de sensores

### ✅ Sistema de Sensores
- Almacenamiento de datos de sensores
- Filtrado por dispositivo, tipo y usuario
- Estadísticas temporales (por hora/día)
- Limpieza automática de datos antiguos
- Asociación de sensores con usuarios

## 📁 Estructura del Proyecto

```
src/
├── config/           # Configuración de la aplicación
├── middleware/       # Middleware personalizado (autenticación)
├── pomodoro/         # Módulo Pomodoro (logs, estadísticas)
├── prisma/           # Configuración de Prisma ORM
├── sensor/           # Módulo de gestión de sensores
├── session/          # Módulo de gestión de sesiones
├── thinger/          # Módulo ThingSpeak (integración IoT)
├── user/             # Módulo de gestión de usuarios
└── app.module.ts     # Módulo principal
```

## 🛠️ Configuración

### 1. Variables de Entorno

Copia `.env.example` a `.env` y configura:

```bash
cp .env.example .env
```

Variables requeridas:
- `DATABASE_URL`: URL de conexión a PostgreSQL
- `THINGSPEAK_CHANNEL_ID`: ID del canal de ThingSpeak
- `THINGSPEAK_READ_API_KEY`: API Key de lectura
- `THINGSPEAK_WRITE_API_KEY`: API Key de escritura

### 2. Base de Datos

```bash
# Generar cliente Prisma
npx prisma generate

# Ejecutar migraciones
npx prisma migrate dev

# Ver datos en Prisma Studio
npx prisma studio
```

### 3. Instalación y Ejecución

```bash
# Instalar dependencias
npm install

# Modo desarrollo
npm run start:dev

# Modo producción
npm run build
npm run start:prod
```

## 📚 API Endpoints

### 👤 Usuarios (`/api/users`)

```http
POST   /api/users                    # Crear usuario
GET    /api/users                    # Obtener todos los usuarios
GET    /api/users/me/stats           # Estadísticas del usuario actual
GET    /api/users/:userId/stats      # Estadísticas de usuario específico
POST   /api/users/me/sessions        # Crear sesión para usuario actual
GET    /api/users/me/sessions        # Obtener sesiones del usuario actual
DELETE /api/users/:userId            # Eliminar usuario
```

### 🍅 Pomodoro (`/api`)

```http
POST   /api/setWorkTime              # Registrar tiempo de trabajo
GET    /api/stats                    # Estadísticas básicas
GET    /api/pomodoro/work-time       # Obtener configuración de tiempo
GET    /api/pomodoro/logs            # Logs del usuario actual
GET    /api/pomodoro/logs/all        # Todos los logs (admin)
GET    /api/pomodoro/logs/:id        # Log específico
PUT    /api/pomodoro/logs/:id        # Actualizar log
DELETE /api/pomodoro/logs/:id        # Eliminar log
GET    /api/pomodoro/analytics       # Análisis del usuario actual
GET    /api/pomodoro/analytics/all   # Análisis globales
GET    /api/pomodoro/leaderboard     # Tabla de líderes
```

### ⏱️ Sesiones (`/api/sessions`)

```http
POST   /api/sessions                 # Crear sesión (work/break)
POST   /api/sessions/pomodoro        # Crear sesión Pomodoro
GET    /api/sessions                 # Sesiones del usuario actual
GET    /api/sessions/pomodoro        # Sesiones Pomodoro del usuario
GET    /api/sessions/all             # Todas las sesiones (admin)
GET    /api/sessions/:id             # Sesión específica
PUT    /api/sessions/:id             # Actualizar sesión
DELETE /api/sessions/:id             # Eliminar sesión
GET    /api/sessions/analytics       # Análisis de sesiones
```

### 📡 Sensores (`/api/sensors`)

```http
POST   /api/sensors/data             # Crear dato de sensor
POST   /api/sensors/data/bulk        # Crear múltiples datos
GET    /api/sensors/data             # Obtener datos con filtros
GET    /api/sensors/data/latest      # Últimos datos
GET    /api/sensors/types            # Tipos de sensores disponibles
GET    /api/sensors/devices          # Dispositivos disponibles
GET    /api/sensors/me/data          # Datos del usuario actual
GET    /api/sensors/data/:deviceId/:sensorType/stats  # Estadísticas
DELETE /api/sensors/data/:id         # Eliminar dato
DELETE /api/sensors/data/old/:days   # Limpiar datos antiguos
```

### 🌐 ThingSpeak (`/api/thingspeak`)

```http
POST   /api/thingspeak/fetch         # Obtener y guardar datos
POST   /api/thingspeak/write         # Enviar datos a ThingSpeak
GET    /api/thingspeak/data          # Datos almacenados localmente
GET    /api/thingspeak/latest        # Últimos datos por tipo
GET    /api/thingspeak/channel       # Información del canal
GET    /api/thingspeak/test          # Probar conexión
POST   /api/thingspeak/test/write    # Probar escritura
GET    /api/thingspeak/raw           # Datos crudos de ThingSpeak
```

## 📊 Base de Datos (Prisma Schema)

### Modelos Principales:

- **User**: Usuarios del sistema
- **PomodoroLog**: Logs de sesiones Pomodoro
- **Session**: Sesiones de trabajo/descanso
- **PomodoroSession**: Sesiones Pomodoro detalladas
- **SensorData**: Datos de sensores IoT

### Relaciones:

- Un usuario puede tener múltiples logs, sesiones y datos de sensores
- Cascada de eliminación configurada
- Índices optimizados para consultas frecuentes

## 🔧 Funcionalidades Avanzadas

### ⏰ Tareas Programadas

- **Sincronización ThingSpeak**: Cada 10 minutos
- **Limpieza automática**: Datos antiguos (configurable)

### 📈 Análisis y Estadísticas

- Estadísticas por usuario y globales
- Análisis temporales (día, semana, mes)
- Tasas de finalización y productividad
- Leaderboards y rankings

### 🛡️ Middleware y Seguridad

- Autenticación automática por cookies
- Gestión de usuarios transparente
- Validación de datos de entrada
- Manejo de errores robusto

## 🚀 Próximas Mejoras

- [ ] Sistema de autenticación JWT
- [ ] Notificaciones en tiempo real
- [ ] API de webhooks para ThingSpeak
- [ ] Dashboard de administración
- [ ] Exportación de datos (CSV, PDF)
- [ ] API de configuración dinámica
- [ ] Sistema de alertas por sensores

## 📞 Soporte

Para problemas o consultas:
1. Revisar logs de la aplicación
2. Verificar configuración de variables de entorno
3. Comprobar conexión a base de datos y ThingSpeak
4. Consultar documentación de Prisma y NestJS

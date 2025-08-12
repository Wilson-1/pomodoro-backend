# 📖 Manual de Usuario - Backend Pomodoro con ThingSpeak

## 🏗️ Arquitectura del Sistema

Este backend está construido con **NestJS** y proporciona una API REST para una aplicación de temporizador Pomodoro con integración IoT a través de **ThingSpeak**.

### Componentes Principales:
- **API Pomodoro**: Gestión de sesiones de trabajo y estadísticas
- **Integración ThingSpeak**: Recolección y almacenamiento de datos de sensores IoT
- **Base de Datos**: PostgreSQL con Prisma ORM
- **Autenticación**: Sistema de cookies para sesiones de usuario

---

## 🚀 Instalación y Configuración

### Prerrequisitos:
- Node.js (v18 o superior)
- PostgreSQL
- NPM o Yarn

### 1. Instalación de Dependencias:
```bash
cd pomodoro-backend
npm install
```

### 2. Configuración del Entorno:
Crea un archivo `.env` en la raíz del proyecto:

```env
# Base de datos
DATABASE_URL="postgresql://usuario:contraseña@localhost:5432/pomodoro_db"

# ThingSpeak Configuración
THINGSPEAK_CHANNEL_ID=3030125
THINGSPEAK_WRITE_API_KEY=VJITBC3XK85LHRBT
THINGSPEAK_READ_API_KEY=Q5VEE7SDJJW00Q72

# Puerto del servidor (opcional)
PORT=3000
```

### 3. Configuración de la Base de Datos:
```bash
# Generar cliente Prisma
npx prisma generate

# Ejecutar migraciones
npx prisma migrate dev

# (Opcional) Abrir Prisma Studio
npx prisma studio
```

### 4. Iniciar el Servidor:
```bash
# Modo desarrollo (con auto-recarga)
npm run start:dev

# Modo producción
npm run build
npm run start:prod
```

---

## 🎯 API Endpoints

### 📊 **API Pomodoro** (`/api`)

#### `POST /api/setWorkTime`
Registra una sesión de trabajo Pomodoro completada.

**Body:**
```json
{
  "completed": 25,  // Minutos completados
  "paused": 2       // Minutos pausados
}
```

**Respuesta:**
```json
{
  "id": "uuid",
  "completed": 25,
  "paused": 2,
  "userId": "user-uuid",
  "createdAt": "2025-08-07T17:30:00Z"
}
```

#### `GET /api/stats`
Obtiene estadísticas del usuario actual.

**Respuesta:**
```json
{
  "pomodorosCompleted": 12,
  "focusTime": 300,
  "recentLogs": [...]
}
```

#### `GET /api/pomodoro/work-time`
Obtiene el tiempo de trabajo configurado (por defecto 25 minutos).

**Respuesta:**
```json
{
  "workTime": 25
}
```

---

### 🌐 **API ThingSpeak** (`/api/thingspeak`)

#### `GET /api/thingspeak/test`
Prueba la conexión con ThingSpeak.

**Respuesta Exitosa:**
```json
{
  "success": true,
  "message": "Successfully connected to ThingSpeak channel 3030125",
  "channelInfo": {...},
  "lastEntry": {...},
  "configuration": {...},
  "timestamp": "2025-08-07T17:30:00Z"
}
```

#### `GET /api/thingspeak/config`
Muestra la configuración actual de ThingSpeak.

**Respuesta:**
```json
{
  "channelId": "3030125",
  "hasWriteApiKey": true,
  "hasReadApiKey": true,
  "baseUrl": "https://api.thingspeak.com"
}
```

#### `GET /api/thingspeak/channel`
Obtiene información del canal ThingSpeak.

#### `GET /api/thingspeak/last-entry`
Obtiene la última entrada del canal.

#### `GET /api/thingspeak/data?sensorType=temperatura`
Obtiene datos de sensores almacenados localmente.

**Parámetros de consulta:**
- `sensorType` (opcional): Filtra por tipo de sensor

#### `GET /api/thingspeak/latest`
Obtiene los últimos datos de cada tipo de sensor.

#### `GET /api/thingspeak/stats/:sensorType`
Obtiene estadísticas de un sensor específico.

**Respuesta:**
```json
{
  "min": 18.5,
  "max": 32.1,
  "avg": 24.8,
  "count": 100
}
```

#### `GET /api/thingspeak/field/:fieldNumber?results=100`
Obtiene datos de un campo específico del canal.

**Parámetros:**
- `fieldNumber`: Número del campo (1-8)
- `results`: Cantidad de registros a obtener

#### `POST /api/thingspeak/fetch`
Sincroniza manualmente los datos del canal ThingSpeak.

#### `POST /api/thingspeak/write`
Escribe datos al canal ThingSpeak.

**Body:**
```json
{
  "field1": 25.5,
  "field2": 60.3,
  "field3": 1013.2
}
```

#### `POST /api/thingspeak/test/write`
Prueba la escritura enviando datos aleatorios.

#### `GET /api/thingspeak/raw/:results?`
Obtiene datos crudos del canal sin procesar.

---

## 🗄️ Modelos de Base de Datos

### User
```prisma
model User {
  id           String          @id @default(cuid())
  name         String?
  email        String?
  createdAt    DateTime        @default(now())
  updatedAt    DateTime        @updatedAt
  pomodoroLogs PomodoroLog[]
  sessions     Session[]
  sensorData   SensorData[]
}
```

### PomodoroLog
```prisma
model PomodoroLog {
  id        String   @id @default(cuid())
  completed Int      // Minutos completados
  paused    Int      // Minutos pausados
  createdAt DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id])
  userId    String
}
```

### SensorData
```prisma
model SensorData {
  id         String   @id @default(cuid())
  deviceId   String   // ID del canal ThingSpeak
  resourceId String   // Campo del canal (field1, field2, etc.)
  sensorType String   // Tipo de sensor
  value      Float    // Valor del sensor
  timestamp  DateTime // Timestamp del dato
  user       User?    @relation(fields: [userId], references: [id])
  userId     String?
}
```

---

## ⚙️ Configuración Avanzada

### Variables de Entorno Disponibles:

| Variable | Descripción | Valor por Defecto |
|----------|-------------|-------------------|
| `DATABASE_URL` | URL de conexión PostgreSQL | Requerido |
| `THINGSPEAK_CHANNEL_ID` | ID del canal ThingSpeak | 3030125 |
| `THINGSPEAK_WRITE_API_KEY` | Clave de escritura | VJITBC3XK85LHRBT |
| `THINGSPEAK_READ_API_KEY` | Clave de lectura | Q5VEE7SDJJW00Q72 |
| `PORT` | Puerto del servidor | 3000 |

### Tareas Programadas:

El sistema ejecuta automáticamente cada **10 minutos** una sincronización con ThingSpeak para obtener nuevos datos de sensores.

---

## 🔧 Desarrollo y Debugging

### Comandos Útiles:

```bash
# Compilar el proyecto
npm run build

# Ejecutar tests
npm run test

# Linting
npm run lint

# Formatear código
npm run format

# Ver logs de Prisma
npx prisma studio
```

### Logs del Sistema:

El sistema genera logs detallados para cada operación:

```
[Nest] LOG [ThingSpeakService] Fetching ThingSpeak data from channel 3030125
[Nest] LOG [ThingSpeakService] Saved 15 new sensor readings from ThingSpeak channel 3030125
[Nest] LOG [ThingSpeakService] Scheduled ThingSpeak data fetch completed successfully. Records processed: 15
```

---

## 🚨 Solución de Problemas

### Error: "No es posible conectar con el servidor remoto"
- ✅ Verificar que el servidor esté ejecutándose en el puerto correcto
- ✅ Comprobar las credenciales de ThingSpeak
- ✅ Verificar conectividad a internet

### Error: "Module has no exported member"
- ✅ Ejecutar `npx prisma generate`
- ✅ Reiniciar el servidor

### Error de Base de Datos:
- ✅ Verificar que PostgreSQL esté ejecutándose
- ✅ Comprobar la URL de conexión en `.env`
- ✅ Ejecutar migraciones: `npx prisma migrate dev`

### Problemas de CORS:
El servidor está configurado para aceptar solicitudes desde `http://localhost:3001` (frontend React).

---

## 📱 Integración con Frontend

### Headers Requeridos:
```javascript
headers: {
  'Content-Type': 'application/json',
  // Las cookies se manejan automáticamente
}
```

### Ejemplo de Uso desde React:
```javascript
// Registrar sesión Pomodoro
const response = await fetch('http://localhost:3000/api/setWorkTime', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  credentials: 'include', // Para cookies
  body: JSON.stringify({
    completed: 25,
    paused: 2
  })
});

// Obtener datos de sensores
const sensorData = await fetch('http://localhost:3000/api/thingspeak/latest', {
  credentials: 'include'
});
```

---

## 🔐 Seguridad

### Autenticación:
- Sistema basado en cookies HTTP-only
- Sesiones almacenadas en base de datos
- Middleware de usuario automático

### CORS:
- Configurado para desarrollo local
- Permite credenciales (cookies)

### Validación:
- Validación de tipos con TypeScript
- Sanitización de entrada de datos

---

## 📈 Monitoreo y Métricas

### Endpoints de Salud:
- `GET /`: Estado básico del servidor
- `GET /api/thingspeak/test`: Estado de ThingSpeak
- `GET /api/stats`: Métricas de usuario

### Logs Importantes:
- Inicio de aplicación
- Conexiones a base de datos
- Sincronización con ThingSpeak
- Errores de API

---

## 🔄 Sincronización Automática

El sistema sincroniza automáticamente con ThingSpeak cada 10 minutos:

1. **Obtiene** los últimos 50 registros del canal
2. **Procesa** cada campo (field1-field8) que contenga datos
3. **Verifica** duplicados por timestamp
4. **Almacena** nuevos datos en la base de datos local
5. **Registra** la cantidad de registros procesados

### Control Manual:
```bash
# Forzar sincronización
curl -X POST http://localhost:3000/api/thingspeak/fetch
```

---

## 📞 Soporte

Para problemas técnicos:
1. Revisar los logs del servidor
2. Verificar configuración de `.env`
3. Comprobar estado de ThingSpeak
4. Revisar conectividad de base de datos

**Puerto por defecto**: 3000  
**Documentación de API**: Disponible en endpoints REST  
**Base de datos**: PostgreSQL con Prisma ORM

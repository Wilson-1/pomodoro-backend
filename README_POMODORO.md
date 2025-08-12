# 🍅 Pomodoro Backend con ThingSpeak IoT

API REST desarrollada con NestJS para aplicación Pomodoro con integración IoT a través de ThingSpeak.

## 🚀 Quick Start

```bash
# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env

# Configurar base de datos
npx prisma generate
npx prisma migrate dev

# Iniciar servidor
npm run start:dev
```

El servidor estará disponible en `http://localhost:3000`

## 🌐 Endpoints Principales

### Pomodoro API
- `POST /api/setWorkTime` - Registrar sesión
- `GET /api/stats` - Estadísticas de usuario
- `GET /api/pomodoro/work-time` - Configuración de tiempo

### ThingSpeak IoT API
- `GET /api/thingspeak/test` - Probar conexión
- `GET /api/thingspeak/data` - Datos de sensores
- `GET /api/thingspeak/latest` - Últimas lecturas
- `POST /api/thingspeak/fetch` - Sincronizar datos
- `POST /api/thingspeak/write` - Escribir al canal

## 🔧 Configuración

### Variables de Entorno (.env)
```env
DATABASE_URL="postgresql://user:pass@localhost:5432/pomodoro_db"
THINGSPEAK_CHANNEL_ID=3030125
THINGSPEAK_WRITE_API_KEY=VJITBC3XK85LHRBT
THINGSPEAK_READ_API_KEY=Q5VEE7SDJJW00Q72
PORT=3000
```

### Canal ThingSpeak
- **Channel ID**: 3030125
- **Campos disponibles**: field1 - field8
- **Sincronización automática**: Cada 10 minutos
- **API Rate limit**: Respeta límites de ThingSpeak

## 🏗️ Arquitectura

```
├── src/
│   ├── app.module.ts           # Módulo principal
│   ├── main.ts                 # Bootstrap de aplicación
│   ├── prisma/                 # Servicio de base de datos
│   ├── user/                   # Gestión de usuarios y sesiones
│   ├── pomodoro/               # API de temporizador Pomodoro
│   ├── thinger/                # Servicio ThingSpeak (antes Thinger.io)
│   └── middleware/             # Middleware de autenticación
├── prisma/
│   └── schema.prisma           # Esquema de base de datos
└── .env                        # Variables de entorno
```

## 📊 Modelos de Datos

### User
- Gestión de usuarios con sesiones por cookies
- Relación con logs de Pomodoro y datos de sensores

### PomodoroLog
- Registro de sesiones de trabajo
- Tiempo completado y pausado
- Asociado a usuario

### SensorData
- Datos de sensores IoT desde ThingSpeak
- Almacenamiento local para consultas rápidas
- Campos configurables (field1-field8)

### Session
- Gestión de sesiones de usuario
- Cookies HTTP-only para seguridad

## 🔄 Funcionalidades Automáticas

### Sincronización ThingSpeak
- **Frecuencia**: Cada 10 minutos (configurable)
- **Datos**: Últimos 50 registros del canal
- **Deduplicación**: Evita datos duplicados por timestamp
- **Logging**: Registros detallados de operaciones

### Gestión de Sesiones
- Cookies automáticas para identificación de usuario
- Middleware global para procesamiento de usuarios
- Limpieza automática de sesiones expiradas

## 🚨 Comandos de Desarrollo

```bash
# Desarrollo con hot-reload
npm run start:dev

# Compilar para producción
npm run build

# Ejecutar tests
npm run test

# Linting y formato
npm run lint
npm run format

# Base de datos
npx prisma studio          # Interfaz visual
npx prisma migrate dev      # Migraciones
npx prisma generate         # Generar cliente
```

## 🔍 Testing y Debug

### Probar ThingSpeak
```bash
curl http://localhost:3000/api/thingspeak/test
```

### Probar Pomodoro
```bash
curl -X POST http://localhost:3000/api/setWorkTime \
  -H "Content-Type: application/json" \
  -d '{"completed": 25, "paused": 2}'
```

### Logs del Sistema
- Logs estructurados con NestJS Logger
- Información de sincronización ThingSpeak
- Errores de API y base de datos

## 🔐 Seguridad

- **CORS**: Configurado para `http://localhost:3001`
- **Cookies**: HTTP-only, seguras
- **Validación**: TypeScript + class-validator
- **Rate Limiting**: Respeta límites de ThingSpeak API

## 📦 Dependencias Principales

- **NestJS**: Framework backend
- **Prisma**: ORM y cliente de base de datos
- **@nestjs/axios**: Cliente HTTP para ThingSpeak
- **@nestjs/schedule**: Tareas programadas
- **cookie-parser**: Gestión de cookies

## 🌍 Deployment

### Variables de Producción
```env
NODE_ENV=production
DATABASE_URL="postgresql://..."
PORT=3000
```

### Docker (Opcional)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "start:prod"]
```

## 🔄 Migración de Thinger.io

Este proyecto fue migrado de Thinger.io a ThingSpeak:
- ✅ Interfaces y tipos actualizados
- ✅ Endpoints de API migrados
- ✅ Configuración de credenciales
- ✅ Compatibilidad con datos existentes

## 📖 Documentación Completa

Ver `MANUAL_USUARIO.md` para documentación detallada con ejemplos de uso, solución de problemas y configuración avanzada.

---

## 📞 Soporte

- **Puerto**: 3000 (configurable)
- **Base de datos**: PostgreSQL
- **API Externa**: ThingSpeak
- **Documentación**: Ver `MANUAL_USUARIO.md`

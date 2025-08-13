# Comandos Útiles - Pomodoro Backend

## 🗄️ Base de Datos

### Prisma
```bash
# Generar cliente Prisma después de cambios en schema
npx prisma generate

# Crear nueva migración
npx prisma migrate dev --name "nombre_de_la_migracion"

# Aplicar migraciones en producción
npx prisma migrate deploy

# Reset completo de la base de datos (CUIDADO!)
npx prisma migrate reset

# Abrir Prisma Studio para ver datos
npx prisma studio

# Ver estado de migraciones
npx prisma migrate status

# Hacer seed de la base de datos (si está configurado)
npx prisma db seed
```

### PostgreSQL Directo
```bash
# Conectar a la base de datos
psql "postgresql://username:password@localhost:5432/pomodoro_db"

# Backup de la base de datos
pg_dump "postgresql://username:password@localhost:5432/pomodoro_db" > backup.sql

# Restaurar backup
psql "postgresql://username:password@localhost:5432/pomodoro_db" < backup.sql
```

## 🚀 Desarrollo

### NestJS
```bash
# Instalar dependencias
npm install

# Desarrollo con hot reload
npm run start:dev

# Modo debug
npm run start:debug

# Compilar para producción
npm run build

# Ejecutar en producción
npm run start:prod

# Linting
npm run lint

# Formatear código
npm run format

# Tests
npm run test
npm run test:watch
npm run test:cov
npm run test:e2e
```

### Crear nuevos recursos
```bash
# Crear un nuevo módulo completo
nest g resource nombre-modulo

# Crear solo un módulo
nest g module nombre-modulo

# Crear un servicio
nest g service nombre-servicio

# Crear un controlador
nest g controller nombre-controlador

# Crear middleware
nest g middleware nombre-middleware

# Crear guard
nest g guard nombre-guard

# Crear interceptor
nest g interceptor nombre-interceptor
```

## 🔧 Configuración

### Variables de Entorno
```bash
# Copiar archivo de ejemplo
cp .env.example .env

# Variables críticas a configurar:
# DATABASE_URL=postgresql://user:pass@localhost:5432/db_name
# THINGSPEAK_CHANNEL_ID=tu_channel_id
# THINGSPEAK_READ_API_KEY=tu_read_api_key
# THINGSPEAK_WRITE_API_KEY=tu_write_api_key
```

### Docker (opcional)
```bash
# Construir imagen
docker build -t pomodoro-backend .

# Ejecutar con Docker Compose
docker-compose up -d

# Ver logs
docker-compose logs -f

# Detener servicios
docker-compose down
```

## 📊 Monitoreo y Debugging

### Logs
```bash
# Ver logs en tiempo real (si usas PM2)
pm2 logs pomodoro-backend

# Logs del sistema (Linux)
journalctl -u pomodoro-backend -f

# Logs con Winston (si está configurado)
tail -f logs/application.log
tail -f logs/error.log
```

### Health Checks
```bash
# Verificar que la API esté funcionando
curl http://localhost:3001/api/pomodoro/work-time

# Test de conexión a ThingSpeak
curl http://localhost:3001/api/thingspeak/test

# Obtener estadísticas básicas
curl http://localhost:3001/api/stats

# Verificar configuración de ThingSpeak
curl http://localhost:3001/api/thingspeak/config
```

## 🧹 Mantenimiento

### Limpieza de Datos
```bash
# Eliminar datos de sensores antiguos (30 días)
curl -X DELETE http://localhost:3001/api/sensors/data/old/30

# Sincronización manual de ThingSpeak
curl -X POST http://localhost:3001/api/thingspeak/fetch
```

### Backup y Restauración
```bash
# Backup automático con fecha
pg_dump "postgresql://user:pass@localhost:5432/pomodoro_db" > "backup_$(date +%Y%m%d_%H%M%S).sql"

# Backup de datos específicos
pg_dump --data-only --table=PomodoroLog "postgresql://user:pass@localhost:5432/pomodoro_db" > pomodoro_data.sql
```

## 🔍 Testing y QA

### Tests Automatizados
```bash
# Tests unitarios
npm run test

# Tests con coverage
npm run test:cov

# Tests E2E
npm run test:e2e

# Tests específicos
npm run test -- --testNamePattern="UserService"
npm run test -- --testPathPattern="pomodoro"
```

### Tests Manuales con curl
```bash
# Crear usuario
curl -X POST http://localhost:3001/api/users \
  -H "Content-Type: application/json" \
  -d '{}'

# Registrar tiempo Pomodoro
curl -X POST http://localhost:3001/api/setWorkTime \
  -H "Content-Type: application/json" \
  -d '{"completed": 25, "paused": 2}'

# Crear sesión de trabajo
curl -X POST http://localhost:3001/api/sessions \
  -H "Content-Type: application/json" \
  -d '{"type": "work", "duration": 25}'

# Obtener estadísticas
curl http://localhost:3001/api/stats
```

## 🚨 Troubleshooting

### Problemas Comunes

#### Error de conexión a base de datos:
```bash
# Verificar que PostgreSQL esté corriendo
sudo systemctl status postgresql

# Verificar conexión
psql "postgresql://user:pass@localhost:5432/pomodoro_db" -c "SELECT 1;"
```

#### Error de Prisma:
```bash
# Regenerar cliente
npx prisma generate

# Verificar estado de migraciones
npx prisma migrate status

# Reset si es necesario (CUIDADO!)
npx prisma migrate reset
```

#### Error de ThingSpeak:
```bash
# Verificar configuración
curl http://localhost:3001/api/thingspeak/config

# Test de conexión
curl http://localhost:3001/api/thingspeak/test

# Ver últimos datos
curl http://localhost:3001/api/thingspeak/latest
```

#### Puerto en uso:
```bash
# Encontrar proceso usando el puerto 3001
lsof -i :3001
netstat -tulpn | grep :3001

# Matar proceso si es necesario
kill -9 <PID>
```

### Logs de Error Comunes

```bash
# Error: Database connection failed
# Solución: Verificar DATABASE_URL en .env

# Error: Migration failed
# Solución: npx prisma migrate reset (cuidado con datos)

# Error: Module not found
# Solución: npm install

# Error: Port already in use
# Solución: Cambiar PORT en .env o matar proceso
```

## 📋 Comandos de Producción

### Deploy
```bash
# Build optimizado
npm run build

# Instalar solo dependencias de producción
npm ci --only=production

# Aplicar migraciones
npx prisma migrate deploy

# Iniciar con PM2
pm2 start dist/main.js --name pomodoro-backend

# Configurar autostart
pm2 startup
pm2 save
```

### Monitoreo
```bash
# Status de la aplicación
pm2 status

# Logs en tiempo real
pm2 logs pomodoro-backend --lines 100

# Restart si es necesario
pm2 restart pomodoro-backend

# Reload sin downtime
pm2 reload pomodoro-backend
```

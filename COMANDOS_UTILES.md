# 🔧 Comandos Útiles - Backend Pomodoro

## 🚀 Desarrollo

### Iniciar el servidor
```bash
npm run start:dev          # Modo desarrollo con hot-reload
npm run start              # Modo producción
npm run start:debug        # Modo debug
```

### Compilación
```bash
npm run build              # Compilar TypeScript
npm run format             # Formatear código
npm run lint               # Linting
```

## 🗄️ Base de Datos (Prisma)

### Configuración inicial
```bash
npx prisma generate        # Generar cliente Prisma
npx prisma migrate dev     # Ejecutar migraciones
npx prisma migrate reset   # Resetear base de datos
```

### Herramientas
```bash
npx prisma studio          # Interfaz visual de BD
npx prisma db seed         # Ejecutar seeds (si existen)
npx prisma db push         # Sincronizar schema sin migraciones
```

### Migraciones
```bash
npx prisma migrate dev --name nombre_migracion
npx prisma migrate deploy  # Aplicar migraciones en producción
npx prisma migrate status  # Ver estado de migraciones
```

## 🧪 Testing

### API Testing con curl
```bash
# Probar servidor básico
curl http://localhost:3000/

# Probar ThingSpeak
curl http://localhost:3000/api/thingspeak/test
curl http://localhost:3000/api/thingspeak/config

# Probar Pomodoro
curl -X POST http://localhost:3000/api/setWorkTime \
  -H "Content-Type: application/json" \
  -d '{"completed": 25, "paused": 2}'

curl http://localhost:3000/api/stats
```

### Testing con PowerShell
```powershell
# Probar conexión
Invoke-RestMethod -Uri "http://localhost:3000/api/thingspeak/test" -Method GET

# Enviar datos Pomodoro
$body = @{
    completed = 25
    paused = 2
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/api/setWorkTime" -Method POST -Body $body -ContentType "application/json"
```

## 🔍 Debugging

### Logs del servidor
```bash
# Ver logs en tiempo real
npm run start:dev

# Logs con más detalle
DEBUG=* npm run start:dev
```

### Verificar procesos
```bash
# Ver procesos en puerto 3000
netstat -ano | findstr :3000

# Matar proceso en puerto 3000 (Windows)
taskkill /PID <PID> /F
```

## 📊 ThingSpeak API

### Endpoints de prueba
```bash
# Configuración actual
curl http://localhost:3000/api/thingspeak/config

# Información del canal
curl http://localhost:3000/api/thingspeak/channel

# Última entrada
curl http://localhost:3000/api/thingspeak/last-entry

# Datos de sensores locales
curl http://localhost:3000/api/thingspeak/data

# Estadísticas de sensor
curl http://localhost:3000/api/thingspeak/stats/temperatura

# Sincronizar datos manualmente
curl -X POST http://localhost:3000/api/thingspeak/fetch

# Probar escritura
curl -X POST http://localhost:3000/api/thingspeak/test/write
```

### Escribir datos específicos
```bash
curl -X POST http://localhost:3000/api/thingspeak/write \
  -H "Content-Type: application/json" \
  -d '{"field1": 25.5, "field2": 60.3}'
```

## 🔧 Mantenimiento

### Limpieza
```bash
# Limpiar node_modules
rm -rf node_modules
npm install

# Limpiar build
rm -rf dist
npm run build
```

### Actualizaciones
```bash
# Verificar actualizaciones
npm outdated

# Actualizar dependencias
npm update

# Actualizar Prisma
npm install @prisma/client@latest prisma@latest
npx prisma generate
```

### Backup de base de datos
```bash
# Exportar schema
npx prisma db pull

# Backup con PostgreSQL
pg_dump -h localhost -U usuario pomodoro_db > backup.sql

# Restaurar backup
psql -h localhost -U usuario pomodoro_db < backup.sql
```

## 🚨 Solución de Problemas

### Error: Puerto en uso
```bash
# Encontrar proceso
netstat -ano | findstr :3000

# Matar proceso (Windows)
taskkill /PID <PID> /F

# Matar proceso (Linux/Mac)
kill -9 <PID>
```

### Error: Prisma Client
```bash
# Regenerar cliente
npx prisma generate

# Verificar conexión a BD
npx prisma db pull
```

### Error: ThingSpeak
```bash
# Verificar configuración
curl http://localhost:3000/api/thingspeak/config

# Probar conexión directa
curl "https://api.thingspeak.com/channels/3030125/feeds.json?api_key=Q5VEE7SDJJW00Q72&results=1"
```

### Error: Dependencias
```bash
# Reinstalar dependencias
rm -rf node_modules package-lock.json
npm install

# Verificar versiones
node --version
npm --version
```

## 📈 Monitoreo

### Verificar estado del servidor
```bash
# Verificar que el servidor responde
curl -I http://localhost:3000/

# Verificar endpoints principales
curl http://localhost:3000/api/stats
curl http://localhost:3000/api/thingspeak/test
```

### Logs de sincronización ThingSpeak
```bash
# El servidor muestra logs cada 10 minutos:
# [ThingSpeakService] Starting scheduled fetch from ThingSpeak channel 3030125
# [ThingSpeakService] Saved X new sensor readings from ThingSpeak channel 3030125
```

## 🌍 Despliegue

### Variables de producción
```bash
# Configurar variables de entorno
export NODE_ENV=production
export DATABASE_URL="postgresql://..."
export PORT=3000

# Compilar y ejecutar
npm run build
npm run start:prod
```

### Docker (opcional)
```bash
# Construir imagen
docker build -t pomodoro-backend .

# Ejecutar contenedor
docker run -p 3000:3000 --env-file .env pomodoro-backend
```

### PM2 (recomendado para producción)
```bash
# Instalar PM2
npm install -g pm2

# Iniciar aplicación
pm2 start dist/main.js --name pomodoro-backend

# Monitorear
pm2 status
pm2 logs pomodoro-backend
pm2 restart pomodoro-backend
```

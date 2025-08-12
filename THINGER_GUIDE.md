# 🚀 GUÍA DE THINGER.IO - PRIMEROS PASOS

## ✅ CONFIGURACIÓN COMPLETADA

### 📋 Credenciales configuradas:
- **Usuario**: Wilson2005
- **Dispositivo**: esp32_wilson
- **Token ID**: piensa
- **Access Token**: ✅ Configurado en .env

## 🧪 PRUEBAS DISPONIBLES

### 1. **Probar conexión general:**
```bash
GET http://localhost:3001/api/thinger/test
```

### 2. **Ver configuración actual:**
```bash
GET http://localhost:3001/api/thinger/config
```

### 3. **Probar un recurso específico:**
```bash
GET http://localhost:3001/api/thinger/test/nombre_del_recurso
```

### 4. **Obtener info del dispositivo:**
```bash
GET http://localhost:3001/api/thinger/device
```

## 📱 CONFIGURACIÓN DEL ESP32

### Código Arduino necesario:
```cpp
#include <ThingerESP32.h>

#define USERNAME "Wilson2005"
#define DEVICE_ID "esp32_wilson"
#define DEVICE_CREDENTIAL "abc123"
#define SSID "tu_wifi"
#define SSID_PASSWORD "tu_password"

ThingerESP32 thing(USERNAME, DEVICE_ID, DEVICE_CREDENTIAL);

void setup() {
  // Configurar WiFi
  thing.add_wifi(SSID, SSID_PASSWORD);
  
  // Definir recursos (ejemplo):
  thing["sensor_data"] >> [](pson& out){
    out["temperature"] = 25.5;
    out["humidity"] = 60.2;
    out["pressure"] = 1013.25;
  };
  
  thing["led"] << [](pson& in){
    digitalWrite(LED_BUILTIN, in ? HIGH : LOW);
  };
}

void loop() {
  thing.handle();
}
```

## 🔧 CONFIGURAR RESOURCE_ID

1. **Identifica el nombre de tu recurso** en el código ESP32
2. **Actualiza el .env** con el nombre correcto:
   ```env
   THINGER_RESOURCE_ID=sensor_data
   ```

## 📊 EJEMPLOS DE USO

### Para obtener datos del sensor:
```bash
# Primero asegúrate que el recurso existe
GET http://localhost:3001/api/thinger/test/sensor_data

# Si funciona, puedes obtener los datos
GET http://localhost:3001/api/thinger/resource/sensor_data
```

### Para guardar datos en la base de datos:
```bash
POST http://localhost:3001/api/thinger/fetch/device
Content-Type: application/json

{
  "resourceId": "sensor_data"
}
```

## 🎯 PRÓXIMOS PASOS

1. **Probar conexión**: Ejecuta `/api/thinger/test`
2. **Configurar ESP32**: Usa el código Arduino de arriba
3. **Identificar recursos**: Prueba con `/api/thinger/test/tu_recurso`
4. **Actualizar RESOURCE_ID**: En el archivo .env
5. **Probar datos**: Obtén datos reales del ESP32

## 🆘 SOLUCIÓN DE PROBLEMAS

### Error de conexión:
- Verifica que el ESP32 esté encendido y conectado a WiFi
- Confirma que las credenciales del dispositivo sean correctas
- Revisa que el token tenga permisos de lectura

### Error de recurso:
- Verifica que el nombre del recurso coincida exactamente
- Asegúrate que el recurso esté definido en el código ESP32
- Prueba primero con `/api/thinger/device` para ver recursos disponibles

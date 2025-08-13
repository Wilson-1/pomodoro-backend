export const AppConfig = {
  // Configuración de Pomodoro
  pomodoro: {
    defaultWorkTime: 25, // minutos
    defaultBreakTime: 5, // minutos
    defaultLongBreakTime: 15, // minutos
    defaultCyclesBeforeLongBreak: 4,
  },

  // Configuración de ThingSpeak
  thingspeak: {
    baseUrl: 'https://api.thingspeak.com',
    defaultChannel: process.env.THINGSPEAK_CHANNEL_ID || '3030125',
    defaultReadApiKey: process.env.THINGSPEAK_READ_API_KEY || 'Q5VEE7SDJJW00Q72',
    defaultWriteApiKey: process.env.THINGSPEAK_WRITE_API_KEY || 'VJITBC3XK85LHRBT',
    fetchIntervalMinutes: 10,
    dataRetentionDays: 30,
  },

  // Configuración de Base de Datos
  database: {
    sensorDataRetentionDays: 90,
    logRetentionDays: 180,
  },

  // Configuración de APIs
  api: {
    rateLimit: {
      windowMs: 15 * 60 * 1000, // 15 minutos
      max: 100, // máximo 100 requests por ventana
    },
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      credentials: true,
    },
  },

  // Configuración de Usuario
  user: {
    cookieMaxAge: 365 * 24 * 60 * 60 * 1000, // 1 año en milisegundos
    tempUserId: 'temp-user',
  },

  // Configuración de Sensores
  sensors: {
    supportedTypes: [
      'temperature',
      'humidity',
      'light',
      'motion',
      'air_quality',
      'noise',
      'pressure',
      'voltage',
    ],
    defaultUnits: {
      temperature: '°C',
      humidity: '%',
      light: 'lux',
      motion: 'bool',
      air_quality: 'ppm',
      noise: 'dB',
      pressure: 'hPa',
      voltage: 'V',
    },
  },

  // Configuración de Analíticas
  analytics: {
    defaultDays: 30,
    maxDays: 365,
    leaderboardLimit: 20,
  },
};

export default AppConfig;

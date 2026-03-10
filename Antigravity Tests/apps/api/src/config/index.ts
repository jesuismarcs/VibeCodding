import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '4000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  isDev: process.env.NODE_ENV === 'development',

  database: {
    url: process.env.DATABASE_URL!,
  },

  jwt: {
    secret: process.env.JWT_SECRET!,
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    refreshSecret: process.env.JWT_REFRESH_SECRET!,
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },

  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  },

  // Feature flags for freemium model
  features: {
    free: {
      maxAccounts: 2,
      maxBudgets: 3,
      maxGoals: 1,
      exportEnabled: false,
      recurringRulesEnabled: false,
    },
    premium: {
      maxAccounts: Infinity,
      maxBudgets: Infinity,
      maxGoals: Infinity,
      exportEnabled: true,
      recurringRulesEnabled: true,
    },
  },
} as const;

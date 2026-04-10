module.exports = {
  apps: [
    {
      name: 'mahallafood-api',
      script: './server.js',
      cwd: '/var/www/mahallafood',
      node_args: '--env-file=.env',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '300M',
      env: {
        NODE_ENV: 'production',
        API_PORT: 3010,
      },
    },
    {
      name: 'mahallafood-bot',
      script: './bot.js',
      cwd: '/var/www/mahallafood',
      node_args: '--env-file=.env',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '300M',
      env: {
        NODE_ENV: 'development',
      },
    },
  ],
};
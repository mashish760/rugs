// ecosystem.config.js
module.exports = {
  apps: [
    {
      name: "next-app",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3003",
      cwd: "./", 
      env: {
        NODE_ENV: "production",
      },
    },
  ],
};

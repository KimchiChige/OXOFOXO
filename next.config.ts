import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',        // Это ключевая настройка для GitHub Pages
  images: {
    unoptimized: true,     // Обязательно для статических хостингов
  },
  basePath: '/OXOFOXO', // Впишите сюда название вашего репозитория на GitHub
  trailingSlash: true,     // Помогает избежать 404 при переходах
};
export default nextConfig;
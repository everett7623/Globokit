// 名称: Next.js 配置文件
// 描述: 静态导出配置（Cloudflare Pages 托管）；安全响应头改由 public/_headers 提供
// 路径: Globokit/next.config.js
// 作者: everettlabs
// 更新时间: 2026-12-12

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // 纯静态导出，产物输出到 out/，由 Cloudflare Pages 托管
  output: 'export',
  // 静态导出无图片优化服务，本地图原样输出
  images: {
    unoptimized: true,
  },
  // 生产环境优化
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
}

module.exports = nextConfig

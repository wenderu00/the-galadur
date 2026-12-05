import type { NextConfig } from 'next';

const isProduction = process.env.NODE_ENV === 'production';

// GitHub Pages: /the-galadur. A imagem da VPS define NEXT_PUBLIC_BASE_PATH vazio, porque o site
// fica na raiz de https://galadur.marciowendell.com.br (ver .github/workflows/docker.yml).
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? (isProduction ? '/the-galadur' : '');

const nextConfig: NextConfig = {
  output: 'export',
  basePath,
  trailingSlash: true,
  devIndicators: false,
};

export default nextConfig;

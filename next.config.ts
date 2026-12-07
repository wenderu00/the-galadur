import type { NextConfig } from 'next';

// O jogo fica na raiz de https://galadur.marciowendell.com.br (ver .github/workflows/docker.yml).
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

const nextConfig: NextConfig = {
  output: 'export',
  basePath,
  trailingSlash: true,
  devIndicators: false,
  allowedDevOrigins: ['galadur.marciowendell.com.br'],
};

export default nextConfig;

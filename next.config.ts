import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // «Conócenos» pasó a llamarse «Formación».
      { source: '/conocenos', destination: '/formacion', permanent: true },
      { source: '/profile', destination: '/perfil', permanent: true },
    ];
  },
};

export default nextConfig;

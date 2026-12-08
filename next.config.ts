import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // «Conócenos» pasó a llamarse «Formación».
      { source: '/conocenos', destination: '/formacion', permanent: true },
    ];
  },
};

export default nextConfig;

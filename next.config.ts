import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Raíz del proyecto fija: si hay otro package-lock.json en una carpeta
  // superior (p. ej. la del usuario), Next.js no la toma por error.
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;

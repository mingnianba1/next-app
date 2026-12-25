import type { NextConfig } from "next";
import { codeInspectorPlugin } from "code-inspector-plugin";

const nextConfig: NextConfig = {
  // 允许 next/image 加载 Clerk 提供的用户头像外链
  images: {
    remotePatterns: [{ protocol: "https", hostname: "img.clerk.com" }],
  },
  turbopack: {
    rules: codeInspectorPlugin({
      bundler: "turbopack",
      editor: "code",
      showSwitch: true,
    }),
  },
};

export default nextConfig;

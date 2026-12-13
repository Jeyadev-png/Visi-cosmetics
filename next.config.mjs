const adminHost = (process.env.ADMIN_HOST || "admin.localhost:3000").split(":")[0];

export default {
  allowedDevOrigins: [adminHost, "admin.localhost", "localhost", "127.0.0.1"],
  poweredByHeader: false,
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Strict-Transport-Security", value: "max-age=31536000" },
      ],
    }];
  },
};

import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

export default defineConfig({
  appType: "mpa",
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL("./index.html", import.meta.url)),
        adminLogin: fileURLToPath(new URL("./admin/index.html", import.meta.url)),
        adminDashboard: fileURLToPath(new URL("./admin/dashboard.html", import.meta.url)),
      },
    },
  },
});

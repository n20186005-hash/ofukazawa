import { resolve } from "node:path";

const r = (file) => resolve(import.meta.dirname, file);

export default {
  build: {
    rollupOptions: {
      input: {
        main: r("index.html"),
        autumn: r("narukokyo-autumn/index.html"),
        trails: r("walking-trails/index.html"),
        access: r("access-parking/index.html"),
        mikaeribashi: r("mikaeribashi/index.html"),
        yubikan: r("places/yubikan/index.html")
      }
    }
  }
};

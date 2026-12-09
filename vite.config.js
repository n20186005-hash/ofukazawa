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
        yubikan: r("places/yubikan/index.html"),
        "naruko-dam": r("places/naruko-dam/index.html"),
        "naruko-onsen-shrine": r("places/naruko-onsen-shrine/index.html"),
        "shintoro-no-yu": r("places/shintoro-no-yu/index.html"),
        "matsuyama-ohonmaru-park": r("places/matsuyama-ohonmaru-park/index.html"),
        "osaki-hachiman-tajiri": r("places/osaki-hachiman-tajiri/index.html"),
        "hie-shrine-tajiri": r("places/hie-shrine-tajiri/index.html"),
        "furukawa-kamuro": r("places/furukawa-kamuro/index.html"),
        "shounkaku-tea-house": r("places/shounkaku-tea-house/index.html"),
        "kabukuri-numa": r("places/kabukuri-numa/index.html"),
        "arao-park-furukawa": r("places/arao-park-furukawa/index.html"),
        "yoshino-sakuzo-museum": r("places/yoshino-sakuzo-museum/index.html"),
        "odae-gallery": r("places/odae-gallery/index.html"),
        "michinoeki-osaki": r("places/michinoeki-osaki/index.html"),
        "taki-no-yu": r("places/taki-no-yu/index.html"),
        "kaori-no-yu": r("places/kaori-no-yu/index.html"),
        "matsuyama-history-museum": r("places/matsuyama-history-museum/index.html"),
        "matsuyama-sake-museum": r("places/matsuyama-sake-museum/index.html"),
        "ala-date-michinoeki": r("places/ala-date-michinoeki/index.html"),
        "haguroyama-park-furukawa": r("places/haguroyama-park-furukawa/index.html"),
        "kejonuma-kodainosato": r("places/kejonuma-kodainosato/index.html"),
        "kirigome-yaki-museum": r("places/kirigome-yaki-museum/index.html"),
        "poppoland": r("places/poppoland/index.html"),
        "sambongi-lignite-museum": r("places/sambongi-lignite-museum/index.html"),
        "kirifuse-numa": r("places/kirifuse-numa/index.html"),
        "sambongi-tateyama-park": r("places/sambongi-tateyama-park/index.html"),
        "kankaku-museum": r("places/kankaku-museum/index.html"),
        "iwadeyama-castle-park": r("places/iwadeyama-castle-park/index.html"),
        "kiyotaki-fudo": r("places/kiyotaki-fudo/index.html"),
        "shitomae-seki": r("places/shitomae-seki/index.html")
      }
    }
  }
};

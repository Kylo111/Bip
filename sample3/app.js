import { BaseApp } from "@zeppos/zml/base-app";
import { set } from "@zos/alarm";
import { start } from "@zos/app-service";

App(
  BaseApp({
    globalData: {},
    onCreate(options) {
      console.log("app on create invoke");
      // Uruchomienie wymuszone usługi w tle natychmiast po odpaleniu aplikacji UI
      try {
        start({
          url: "app-service/index",
          param: "startup",
        });
        console.log("DeviceApp: Ręcznie wymuszono start app-service");
      } catch (e) {
        console.log("DeviceApp: Błąd startu app-service:", e);
      }
    },

    onDestroy(options) {
      console.log("app on destroy invoke");
    },
  })
);

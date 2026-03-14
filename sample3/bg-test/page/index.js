import { createWidget, widget, text_style, align } from "@zos/ui";
import { queryPermission, requestPermission } from "@zos/app";
import { set } from "@zos/alarm";

Page({
    build() {
        console.log("BG-TEST PAGE v5: build");

        createWidget(widget.TEXT, {
            x: 10, y: 10, w: 370, h: 40,
            text: "Unified BG Test v5",
            text_size: 22, color: 0x00ff00,
            align_h: align.CENTER_H
        });

        createWidget(widget.TEXT, {
            x: 20, y: 50, w: 350, h: 100,
            text_size: 16, color: 0xffffff,
            align_h: align.CENTER_H,
            text_style: text_style.WRAP,
            text: "V5 weryfikuje odpornosc Alarmow po nadaniu uprawnien do dzialania tła przez uzytkownika oraz dzialanie Eventow."
        });

        createWidget(widget.BUTTON, {
            x: 30, y: 150, w: 330, h: 60,
            text: "1. ŻĄDAJ UPRAWNIEŃ", text_size: 20, radius: 12,
            normal_color: 0x664400, press_color: 0x886600,
            click_func: function () {
                var permissionsToRequest = ["device:os.bg_service", "event:os.health.wear_status", "device:os.alarm"];

                console.log("BG-TEST PAGE: Requesting permissions...");
                requestPermission({
                    permissions: permissionsToRequest,
                    callback(results) {
                        console.log("BG-TEST PAGE: Permission result:", JSON.stringify(results));
                    }
                });
            }
        });

        createWidget(widget.BUTTON, {
            x: 30, y: 220, w: 330, h: 60,
            text: "2. Ustaw Alarm (60s)", text_size: 20, radius: 12,
            normal_color: 0x006600, press_color: 0x008800,
            click_func: function () {
                try {
                    var id = set({
                        appid: 21908,
                        url: "app-service/index",
                        delay: 60,
                        param: "REASON_ALARM_1MIN",
                        store: true
                    });
                    console.log("BG-TEST PAGE: Alarm OK id=" + id + " — CLOSE APP!");
                } catch (e) {
                    console.log("BG-TEST PAGE: Alarm FAILED:", e);
                }
            }
        });

        createWidget(widget.TEXT, {
            x: 10, y: 290, w: 370, h: 180,
            text: "A: Nacisnij Alarm i WYJDZ (sprawdzi timer)\nB: Odepnij zegarek by sprawdzic Event\n\nWersja uodporniona w 100%!",
            text_size: 15, color: 0x888888,
            align_h: align.CENTER_H,
            text_style: text_style.WRAP
        });
    }
});

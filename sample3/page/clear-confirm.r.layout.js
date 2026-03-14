import * as hmUI from "@zos/ui";
import { px } from "@zos/utils";
import { DEVICE_WIDTH } from "../utils/config/device";

export const DIALOG_BACKGROUND = {
  x: px(0),
  y: px(0),
  w: DEVICE_WIDTH,
  h: px(480),
  color: 0x000000,
};

export const DIALOG_TITLE = {
  x: px(40),
  y: px(180),
  w: DEVICE_WIDTH - px(80),
  h: px(60),
  color: 0xffffff,
  text_size: px(36),
  align_h: hmUI.align.CENTER,
  align_v: hmUI.align.CENTER,
  text: "Usunąć?",
};

export const DIALOG_YES_BUTTON = {
  x: px(60),
  y: px(280),
  w: px(120),
  h: px(60),
  text_size: px(28),
  radius: px(8),
  normal_color: 0x10b981,
  press_color: 0x059669,
  text: "Tak",
};

export const DIALOG_NO_BUTTON = {
  x: DEVICE_WIDTH - px(180),
  y: px(280),
  w: px(120),
  h: px(60),
  text_size: px(28),
  radius: px(8),
  normal_color: 0x666666,
  press_color: 0x444444,
  text: "Nie",
};

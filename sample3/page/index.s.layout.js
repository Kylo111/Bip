import * as hmUI from "@zos/ui";
import { px } from "@zos/utils";

import {
  DEFAULT_COLOR,
  DEFAULT_COLOR_TRANSPARENT,
} from "../utils/config/constants";
import { DEVICE_WIDTH } from "../utils/config/device";

export const TEXT_CONTAINER = {
  x: px(0),
  y: px(20),
  w: DEVICE_WIDTH,
  h: px(300),
};

export const TEXT_DISPLAY = {
  x: px(30),
  y: px(0),
  w: DEVICE_WIDTH - 2 * px(30),
  h: px(2000), // Large height to accommodate long text
  color: 0xffffff,
  text_size: px(28),
  align_h: hmUI.align.LEFT,
  align_v: hmUI.align.TOP,
  text_style: hmUI.text_style.WRAP,
};

export const START_VOICE_BUTTON = {
  x: (DEVICE_WIDTH - px(340)) / 2,
  y: px(340),
  w: px(340),
  h: px(80),
  text_size: px(32),
  radius: px(12),
  normal_color: 0x10b981,
  press_color: 0x059669,
  text: "🎤 Nagraj głos",
};

export const ADD_BUTTON = {
  x: px(15),
  y: px(340),
  w: px(105),
  h: px(80),
  text_size: px(44),
  radius: px(12),
  normal_color: 0x0ea5e9,
  press_color: 0x0284c7,
  text: "+",
};

export const FONT_SIZE_TOGGLE_BUTTON = {
  x: (DEVICE_WIDTH - px(90)) / 2,
  y: px(340),
  w: px(90),
  h: px(80),
  text_size: px(36),
  radius: px(12),
  normal_color: 0x8b5cf6,
  press_color: 0x7c3aed,
  text: "A+",
};

export const SEND_BUTTON = {
  x: DEVICE_WIDTH - px(120),
  y: px(340),
  w: px(105),
  h: px(80),
  text_size: px(44),
  radius: px(12),
  normal_color: 0x10b981,
  press_color: 0x059669,
  text: "✓",
};

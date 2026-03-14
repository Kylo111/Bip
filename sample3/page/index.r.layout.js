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
  h: px(360),
};

export const TEXT_DISPLAY = {
  x: px(40),
  y: px(0),
  w: DEVICE_WIDTH - 2 * px(40),
  h: px(2000), // Large height to accommodate long text
  color: 0xffffff,
  text_size: px(32),
  align_h: hmUI.align.LEFT,
  align_v: hmUI.align.TOP,
  text_style: hmUI.text_style.WRAP,
};

export const START_VOICE_BUTTON = {
  x: (DEVICE_WIDTH - px(360)) / 2,
  y: px(400),
  w: px(360),
  h: px(80),
  text_size: px(36),
  radius: px(12),
  normal_color: 0x10b981,
  press_color: 0x059669,
  text: "🎤 Nagraj głos",
};

export const ADD_BUTTON = {
  x: px(20),
  y: px(400),
  w: px(120),
  h: px(80),
  text_size: px(48),
  radius: px(12),
  normal_color: 0x0ea5e9,
  press_color: 0x0284c7,
  text: "+",
};

export const FONT_SIZE_TOGGLE_BUTTON = {
  x: (DEVICE_WIDTH - px(100)) / 2,
  y: px(400),
  w: px(100),
  h: px(80),
  text_size: px(40),
  radius: px(12),
  normal_color: 0x8b5cf6,
  press_color: 0x7c3aed,
  text: "A+",
};

export const SEND_BUTTON = {
  x: DEVICE_WIDTH - px(140),
  y: px(400),
  w: px(120),
  h: px(80),
  text_size: px(48),
  radius: px(12),
  normal_color: 0x10b981,
  press_color: 0x059669,
  text: "✓",
};

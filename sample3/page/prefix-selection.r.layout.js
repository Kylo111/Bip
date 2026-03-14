import * as hmUI from "@zos/ui";
import { px } from "@zos/utils";
import { DEVICE_WIDTH } from "../utils/config/device";

export const PREFIX_LIST_CONTAINER = {
  x: px(0),
  y: px(60),
  w: DEVICE_WIDTH,
  h: px(400),
};

export const PREFIX_BUTTON = {
  x: px(0),
  y: px(0), // Will be set dynamically
  w: DEVICE_WIDTH,
  h: px(120),
  text_size: px(32),
  radius: px(0),
};

export const EMPTY_STATE_TEXT = {
  x: px(40),
  y: px(200),
  w: DEVICE_WIDTH - px(80),
  h: px(100),
  color: 0x999999,
  text_size: px(24),
  align_h: hmUI.align.CENTER,
  align_v: hmUI.align.CENTER,
  text_style: hmUI.text_style.WRAP,
  text: "No prefixes available",
};

export const HEADER_TEXT = {
  x: px(0),
  y: px(20),
  w: DEVICE_WIDTH,
  h: px(40),
  color: 0xffffff,
  text_size: px(32),
  align_h: hmUI.align.CENTER,
  align_v: hmUI.align.CENTER,
  text_style: hmUI.text_style.NONE,
  text: "Select Prefix",
};



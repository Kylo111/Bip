import { align, text_style } from "@zos/ui";

export const TEXT_DISPLAY = {
  x: 10,
  y: 50,
  w: 370,
  h: 200,
  color: 0xffffff,
  text_size: 28,
  align_h: align.CENTER_H,
  align_v: align.CENTER_V,
  text_style: text_style.WRAP,
  text: ""
};

export const STATUS_TEXT = {
  x: 10,
  y: 260,
  w: 370,
  h: 40,
  color: 0xaaaaaa,
  text_size: 20,
  align_h: align.CENTER_H,
  align_v: align.CENTER_V,
  text: ""
};

export const SEND_BUTTON = {
  x: 95,
  y: 310,
  w: 200,
  h: 60,
  radius: 30,
  normal_color: 0x1a9aff,
  press_color: 0x0066cc,
  color: 0xffffff,
  text_size: 24,
  text: "Wyślij"
};

export const START_VOICE_BUTTON = {
  x: 95,
  y: 310,
  w: 200,
  h: 60,
  radius: 30,
  normal_color: 0x00aa00,
  press_color: 0x006600,
  color: 0xffffff,
  text_size: 24,
  text: "Mów"
};

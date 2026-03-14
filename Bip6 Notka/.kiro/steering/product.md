---
inclusion: auto
---

# Product Overview

## PTT (Push-To-Talk) App

A Push-To-Talk application for Amazfit Bip 6 smartwatch running ZeppOS 5.0. The app enables users to record audio messages by pressing and holding a key, with automatic transfer to a companion app.

## Core Features

- Press and hold key to record audio (Opus codec)
- Automatic file transfer to companion app via BLE
- Optional workout tracking data collection (GPS breadcrumbs)
- Optional confirmation dialog before sending
- Progress tracking during transfer
- Persistent toggle settings (stored in LocalStorage)

## Target Device

- **Device**: Amazfit Bip 6
- **Screen**: 390 x 450 pixels (square)
- **ZeppOS Version**: 5.0
- **API Level**: 4.0+

## User Interface

Simple single-page interface with:
- Two toggle buttons (DANE for tracking, POTWIERDŹ for confirmation)
- Status display with progress bar
- Instruction text
- Confirmation dialog (when enabled)

## Technical Approach

MVP architecture with all logic in a single page file (`page/index.js`) for simplicity. The app uses ZeppOS native APIs for recording, BLE transfer, sensors, and UI widgets.

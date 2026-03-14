# Product Overview

Watch Wake is a ZeppOS application for Amazfit Bip 6 smartwatch that enables voice message composition and transmission to a backend service.

## Core Functionality

The app provides a voice-to-text interface where users can:
- Record voice messages using the watch's voice input
- Accumulate multiple voice segments into a single message
- Apply system prompt prefixes to messages (configurable)
- Send composed messages to a backend via the Side Service

## Architecture

The application follows a three-tier architecture:

1. **Device App (Watch)**: UI and voice input handling on ZeppOS
2. **Side Service (Phone)**: BLE bridge that forwards messages via HTTP to backend
3. **Backend (VPS)**: Receives messages and integrates with Telegram bot/LLM services

## Target Platform

- Device: Amazfit Bip 6 (390×450 resolution)
- OS: ZeppOS 4.0+ (API Level 4)
- Communication: BLE via ZML framework

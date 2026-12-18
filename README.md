# Adaptive Smart Window — Software

The Adaptive Smart Window is an IoT-based capstone project that automatically opens and closes a horizontal sliding window based on environmental conditions, user preferences, and schedules.

This repository focuses on the software responsible for the user interface, device communication, environmental data processing, and automated window control.

## Overview

The software is divided into two main components:

- **Front end:** A React application that allows users to monitor and control the window, configure schedules, and manage automation preferences.
- **Embedded system:** ESP32-S3 firmware designed to process sensor readings, retrieve weather information, execute automation logic, and communicate with the application and motor controller.

## Technologies

| Technology | Purpose |
| --- | --- |
| React | Component-based user interface |
| JavaScript / JSX | Application functionality and UI logic |
| CSS | Application styling and responsive layout |
| Vite | Front-end development and production builds |
| ESP32-S3 | Embedded device running the automation logic |
| Bluetooth Low Energy (BLE) | Communication between the application and ESP32-S3 |
| Wi-Fi | Internet connectivity for weather retrieval and time synchronization |
| Open-Meteo API | Outdoor weather and forecast information |

## Application Features

| Page | Description |
| --- | --- |
| Home | Displays indoor temperature, humidity, connection status, and window position. Provides open and close controls and a slider to select a percentage of opening. |
| Schedules | Allows users to create, edit, delete, enable, and disable recurring window schedules. |
| Sensors | Allows users to configure minimum and maximum indoor and outdoor temperature and humidity thresholds for automated operation. |
| Weather | Displays weather information and allows users to select unfavorable weather conditions that should trigger window closure. |
| Settings | Provides device information and preferences, with additional connectivity settings planned. |

## System Architecture

![Adaptive Smart Window System Architecture](frontend/images/system-architecture.png)

The React application provides the user-facing controls, while the ESP32-S3 is responsible for evaluating inputs and executing movement commands. The controller is designed to operate basic local functions independently of the application and internet connectivity.

## Automation Logic

The embedded software evaluates inputs according to the following priority order:

1. **Safety and stop commands:** Stop window movement when an unsafe condition or valid stop command is detected.
2. **Manual override:** Prioritize valid user commands over normal automation.
3. **Unfavorable weather:** Close the window when selected weather conditions, such as rain, are confirmed.
4. **Temperature and humidity:** Evaluate environmental readings against user-configured thresholds.
5. **Schedules:** Open or close the window according to enabled schedules when no higher-priority condition prevents operation.

Before executing a command, the controller validates the requested operation and sends the appropriate signal to the motor driver. Position feedback is intended to track window movement and update the application.

## Device Communication

Bluetooth Low Energy is the planned communication method between the application and the ESP32-S3. The application will transmit control commands and configuration changes, while the ESP32-S3 will report sensor measurements, window position, and device status.

Wi-Fi will allow the ESP32-S3 to retrieve outdoor weather data from Open-Meteo and synchronize its internal clock.

## Offline Functionality

Schedules and user preferences are intended to be stored locally on the ESP32-S3 so that basic automation and local control can continue during internet outages.

Weather-based opening will require valid, recent weather data. After a power interruption, scheduled operations will require valid time before execution.

## Running the Application

### Prerequisites

- Node.js
- npm
- Git

From the React application directory containing `package.json`, install the dependencies:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal.

To generate a production build:

```bash
npm run build
```

## Development Status

The React front end is currently under development and can run locally. The interface and its controls can be tested independently of the ESP32-S3. Live sensor readings and physical window movement require firmware and device communication integration.

- [x] Establish application layout and system architecture
- [x] Develop the initial home interface and window controls
- [x] Develop schedule, sensor, weather, and settings interfaces
- [ ] Integrate Bluetooth communication with the ESP32-S3
- [ ] Implement embedded sensor processing and automation logic
- [ ] Integrate weather retrieval on the controller
- [ ] Implement local schedule and preference storage
- [ ] Integrate motor control and position feedback
- [ ] Validate communication, automation, and offline functionality

## Software Engineer

**Jesus Ruiz Suarez — Technology and Full-Stack Engineer**

Responsibilities include front-end development, embedded software integration, sensor data processing, automation logic, weather API integration, wireless communication, and software testing.

---

Developed as part of the Grand Canyon University Adaptive Smart Window Capstone Project.

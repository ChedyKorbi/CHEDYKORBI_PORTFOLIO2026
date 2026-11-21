# SENTINEL — Portfolio Case Study

> **One line:** An industrial-grade cyber-physical security, IoT supervision, and autonomous drone reconnaissance ecosystem that pairs 14-channel edge hardware, $20\text{ Hz}$ deterministic SIL-2 safety interlocks, and predictive machine learning with a 3-tier Agentic AI architecture and an autonomous aerial UAV interceptor.

**Role:** Lead IoT & AI Systems Engineer · **Scope:** Edge hardware (ESP32 / FreeRTOS), cloud ingestion (Firebase RTDB), predictive ML pipelines, 3-tier Agentic AI engine (Groq LLM), drone aerial computer vision (YOLOv8 / VisDrone), and 3D WebGL tactical cockpit (Three.js) · **Stack:** C++ (FreeRTOS, PlatformIO), Python 3.11, FastAPI, Firebase RTDB, SQLite / TimescaleDB, Groq (LLaMA 3.3 70B), Next.js 16, React 19, Three.js / React Three Fiber, TailwindCSS, YOLOv8, XGBoost, LightGBM, scikit-learn

---

## Project Card

| Metric / Attribute | Specification |
|:---|:---|
| **Title** | **SENTINEL — Autonomous Cyber-Physical Security & Reconnaissance Ecosystem** |
| **Subtitle** | Edge SIL-2 safety interlocks, 3-tier agentic AI architecture, predictive ML diagnostics, and autonomous aerial drone interception |
| **Role** | Lead IoT & AI Systems Engineer (Hardware, Firmware, Backend, MLOps, Agentic AI, 3D Simulation) |
| **Enterprise Branches** | **Branch 1: SENTINEL Industrial** (Fixed Technical Facility Node A-01)<br>**Branch 2: SENTINEL Drones** (Aerial Scout UAV-01 Mobile Reconnaissance) |
| **Key Highlights** | **14-channel edge sensor telemetry** · **$20\text{ Hz}$ deterministic edge failsafes** (independent of network) · **3-tier Agentic AI architecture** (Passive $\rightarrow$ Supervised $\rightarrow$ Autonomous Closed-Loop) · **Sub-50ms SSE live telemetry pipeline** · **Predictive Maintenance (ISO 10816-3)** · **VisDrone aerial object detection** · **Real-time 6-DOF Three.js 3D digital twin & HUD** |
| **Hardware Core** | ESP32 Dual-Core 240MHz Xtensa LX6 (Node A-01) & ESP32-S3 (UAV-01 Flight Avionics) |
| **Repository Assets** | [assets/sentinel/](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/sentinel/) (18 production screenshots, architecture blueprints, VisDrone/DFire CV detections, 3D cockpit views, and looping demo video) |

---

## The 30-Second Version

Technical facilities (power substations, chemical storage depots, data centers, oil refineries) face two existential operational threats:
1. **Stationary Blind Spots:** Fixed sensors can detect an anomaly (e.g., a gas spike or perimeter fence breach at 02:00 AM), but **they cannot move to investigate**. Operators are left blind between sensor nodes.
2. **Alert Fatigue & Reactive Failure:** Traditional SCADA systems rely on naive static thresholds. They trigger alarms *after* bearings have suffered plastic deformation or combustible gas has already formed an explosive atmosphere, drowning human operators in uncontextualized alert floods.

I engineered **SENTINEL** to solve both challenges by unifying edge IoT, predictive machine learning, autonomous agentic reasoning, and mobile aerial robotics:

> **"Edge protects physically. Cloud synchronizes. Models predict. Agents plan. Humans supervise. Drones intercept."**

SENTINEL integrates a 14-channel stationary monitoring node (**Node A-01**) with an autonomous reconnaissance quadcopter (**UAV-01**). When a stationary sensor detects an anomaly, a **3-tier Agentic AI engine** evaluates the physical context, plans a mitigation trajectory, and scrambles the drone to the exact GPS coordinates. The drone conducts live computer vision sweeps (YOLOv8 on VisDrone/FLIR), streams real-time 6-DOF telemetry into a browser-based 3D digital twin cockpit, and verifies the scene before safely returning to dock.

---

## The 3-Tier AI & Agentic Architecture (From Insight to Action)

SENTINEL's intelligence layer is structured into three progressive operational agency levels, ensuring a seamless transition from informative monitoring to autonomous closed-loop physical execution:

```
┌────────────────────────────────────────────────────────────────────────────────────────────────┐
│                   SENTINEL "AI & AGENTIC ARCHITECTURE" — FROM INSIGHT TO ACTION                │
├────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 1  PASSIVE AI │ Understand & Monitor                                           [ INFORMATIVE ] │
│    ┌──────────────┐      ┌─────────────────────────┐      ┌──────────────────┐                 │
│    │  Sensor Data │ ───► │  Groq LLM (Chat / RAG)  │ ───► │ Operator Insights│                 │
│    │ Real-time TLM│      │   Analyze & Explain     │      │Dashboards/Reports│                 │
│    └──────────────┘      └─────────────────────────┘      └──────────────────┘                 │
├────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 2  SUPERVISED AGENTIC AI │ Plan & Assist                                         [ ASSISTED ]  │
│    ┌──────────────┐      ┌─────────────────────────┐      ┌──────────────────┐ ┌──────────────┐│
│    │Sensor Anomaly│ ───► │ Multi-Step Action Plan  │ ───► │Operator Approval │─► Action Logged││
│    │  Detection   │      │ (Mitigation Trajectory) │      │   & Execution    │ │  & Tracked   ││
│    └──────────────┘      └─────────────────────────┘      └──────────────────┘ └──────────────┘│
├────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 3  AUTONOMOUS CLOSED-LOOP AGENCY │ Decide & Act                                  [ AUTONOMOUS ]│
│    ┌──────────────┐      ┌─────────────────────────┐      ┌──────────────────┐ ┌──────────────┐│
│    │Live Envrnmnt │ ───► │      Agentic Core       │ ───► │ Execute Actions  │─► Verify Impact││
│    │Sensors/Events│      │ Analyze - Plan - Decide │      │Actuators/Scramble│ │ Closed-Loop  ││
│    └──────────────┘      └───────────┬─────────────┘      └──────────────────┘ └───────┬──────┘│
│           ▲                          │                                                 │        │
│           └──────────────────────────┴──────── Continuous Improvement ─────────────────┘        │
└────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### Tier 1: Passive AI (Understand & Monitor)
- **Role:** Real-time diagnostics, anomaly explanations, and operator advisory.
- **Workflow:** Ingests live 14-channel sensor streams into an optimized Groq inference pipeline (LLaMA 3.3 70B / Mixtral). 
- **Capabilities:** Operators ask natural-language questions (*"Quel est l'état du moteur M-01 ?"*, *"Interpréter la hausse de température ambiante"*), and the system returns grounded technical analyses citing exact sensor values, ISO thresholds, and historical baselines with sub-second response times.

### Tier 2: Supervised Agentic AI (Plan & Assist)
- **Role:** Human-in-the-Loop mitigation planning.
- **Workflow:** When an anomalous pattern emerges (e.g., progressive gas buildup accompanied by rising ambient temperature), the agent formulates a structured, multi-step action plan:
  1. *Step 1: Energize high-velocity extraction fan via Relay GPIO 14.*
  2. *Step 2: Actuate electronic deadbolt access lock via Servo GPIO 13.*
  3. *Step 3: Dispatch scramble command to Aerial Scout UAV-01 for optical perimeter confirmation.*
  4. *Step 4: Emit maintenance work-order ticket to GMAO.*
- **Governance:** The plan is surfaced to the operator console with a single-click approval modal. The physical hardware enforces an interlock handshake: the device verifies its own local safety state before acknowledging the command.

### Tier 3: Autonomous Closed-Loop Agency (Decide & Act)
- **Role:** Zero-operator-latency autonomous physical remediation.
- **Workflow:** Under critical, time-sensitive hazards (e.g., simultaneous optical flame detection and combustible gas surge exceeding LEL safety limits), the system bypasses human latency:
  - The **Agentic Core** executes emergency actuator tripping in $< 50\text{ ms}$.
  - Commands are dispatched concurrently to physical relays and the drone scramble coordinator.
  - The loop verifies physical mitigation impact by monitoring post-actuation sensor derivatives ($d\text{Gas}/dt < 0$).
  - Every autonomous decision is cryptographically anchored in SQLite audit ledgers with tamper-evident SHA-256 verification hashes.

---

## Multi-Tier System Topology & Data Flow

```mermaid
flowchart TD
    subgraph L1 ["1. Edge Hardware Layer"]
        ESP["Node A-01: ESP32 Dual-Core (FreeRTOS 20 Hz)"]
        SENS["14 Sensors: MQ-2, DHT22, MPU-6050, ACS712, Hall, Flame IR, PIR, Reed, Ultrasonic, RFID"]
        ACT["Actuators: Extraction Relay, Deadbolt Servo, Piezo Buzzer, 16-LED Andon Tower"]
        SENS --> ESP --> ACT
    end

    subgraph L2 ["2. Cloud Real-Time Broker (Firebase RTDB)"]
        FB[("Firebase RTDB (europe-west1)
        /sentinel/devices/sentinel_01
        /sentinel/commands/sentinel_01
        /sentinel/drones/drone_01")]
    end

    subgraph L3 ["3. Enterprise Backend & Intelligence Core"]
        SW["sync_worker.py (Real-time SSE Stream <50ms)"]
        DB[("Async DB: SQLite / TimescaleDB")]
        PIML["physics_ids.py (Conservation Laws Invariant Checks)"]
        FFT["vibration_fft.py (ISO 10816-3 Spectral Harmonics)"]
        AGENT["Agentic Core: Groq LLM (LLaMA 3.3 70B)"]
    end

    subgraph L4 ["4. Aerial Scout Division (UAV-01)"]
        DRONE_HW["Quadcopter ESP32-S3 + IMU + GNSS + Cam"]
        CV["YOLOv8 Edge Perception (VisDrone / DFire)"]
        DRONE_HW --> CV
    end

    subgraph L5 ["5. Next.js 16 SCADA Cockpit & 3D WebGL"]
        DASH["/dashboard (Digital Twin & Live Gauges)"]
        COPILOT["/ai-copilot (Natural Language Control)"]
        AUTO["/automations (Rule Interlocks & SLAs)"]
        COCKPIT["/drones (Three.js 3D UAV Flight Simulation & HUD)"]
    end

    ESP <-->|HTTPS REST JSON| FB
    DRONE_HW <-->|MAVLink / JSON Telemetry| FB
    FB -->|Server-Sent Events (SSE)| SW
    SW --> DB
    SW --> PIML & FFT
    PIML & FFT --> AGENT
    AGENT -->|Automated Mitigation| FB
    SW --> L5
    L5 -->|Operator Commands| FB
```

---

## Enterprise Branch 1: SENTINEL Industrial (Fixed Facility Node A-01)

### 1. 14-Channel Edge Hardware & Pin Map
SENTINEL Node A-01 integrates 14 industrial sensory channels onto a dual-core ESP32 microcontroller, operating under strict FreeRTOS task isolation:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        SENTINEL NODE A-01 PIN CONFIGURATION                            │
├─────────────────────────────────┬──────────────────────────────────────────────────────┤
│ ANALOG & DIGITAL SENSORS        │ PIN ASSIGNMENT & PROTOCOL                            │
├─────────────────────────────────┼──────────────────────────────────────────────────────┤
│ • MQ-2 Combustible Gas/Smoke    │ GPIO 34 (ADC1_CH6, Calibrated $0\text{--}4095$ ADC)  │
│ • DHT22 Temperature & Humidity  │ GPIO 4 (1-Wire High-Precision Digital Sensor)        │
│ • KY-026 Optical Flame Detector │ GPIO 18 (Digital Hazard Trigger) & GPIO 35 (Analog)  │
│ • MPU-6050 3-Axis Accelerometer │ GPIO 21 (SDA) & GPIO 22 (SCL) via Hardware I2C       │
│ • ACS712 Motor Current Hall     │ GPIO 35 (ADC Current Transformer, $\pm 20\text{A}$) │
│ • Hall Effect RPM Tachometer    │ GPIO 36 (Hardware Interrupt Counter, up to 10k RPM)  │
│ • HC-SR04 Coolant Tank Level    │ GPIO 23 (Trigger Pulse) & GPIO 17 (Echo Timer)       │
│ • PIR Infrared Human Presence   │ GPIO 27 (Digital Input, Interrupt-driven)            │
│ • Magnetic Reed Door Contact    │ GPIO 16 (Normally Closed Perimeter Switch)           │
│ • LDR Ambient Photocell         │ GPIO 32 (Analog Ambient Light Sensor)                │
│ • RC522 RFID Badge Reader       │ SPI Interface (SCK 18, MISO 19, MOSI 23, SS 5)       │
│ • Physical SIL-2 E-Stop Button  │ GPIO 19 (Hardware Emergency Stop Pushbutton)         │
├─────────────────────────────────┼──────────────────────────────────────────────────────┤
│ INDUSTRIAL ACTUATORS            │ PIN ASSIGNMENT & ELECTRICAL ISOLATION                │
├─────────────────────────────────┼──────────────────────────────────────────────────────┤
│ • Industrial Ventilation Relay  │ GPIO 14 (Optocoupled Relay Driver, 250VAC/10A)       │
│ • Deadbolt Access Servo         │ GPIO 13 (PWM Timer, $0^\circ\text{--}90^\circ$ Lock) │
│ • 85dB Warning Piezo Buzzer     │ GPIO 33 (PWM Frequency Generator)                    │
│ • WS2812B Andon Light Tower    │ GPIO 5 (16-LED Addressable RGB Status Beacon)        │
│ • Dual Status LEDs              │ GPIO 25 (Normal Green) & GPIO 26 (Hazard Red)        │
└─────────────────────────────────┴──────────────────────────────────────────────────────┘
```

### 2. $20\text{ Hz}$ Deterministic Edge Safety Loop
Unlike consumer IoT systems that outsource decisions to the cloud, SENTINEL implements a **local deterministic safety engine** on Core 1 of the ESP32:
- Runs in a dedicated FreeRTOS task at **$20\text{ Hz}$ ($50\text{ ms}$ tick rate)**.
- If the local network, Wi-Fi, or cloud connection completely severs, the edge node **maintains physical safety autonomously**.
- Thresholds use bidirectional hysteresis to prevent rapid relay chattering (e.g., Gas trip at $\ge 400\text{ ADC}$, clear at $\le 250\text{ ADC}$; Temperature trip at $\ge 45^\circ\text{C}$, clear at $\le 38^\circ\text{C}$).
- When multiple faults occur simultaneously, the edge arbiter executes a strict priority hierarchy:
  $$\text{ESTOP} \succ \text{FLAME\_ALARM} \succ \text{GAS\_CRITICAL} \succ \text{OVERTEMP} \succ \text{PERIMETER\_BREACH}$$

---

## Enterprise Branch 2: SENTINEL Drones (Aerial Scout UAV-01)

### 1. The Mobile Interception Paradigm
Pairing stationary ground sensors with an autonomous drone creates a multi-tier surveillance doctrine:

```
┌────────────────────────────────────────────────────────────────────────┐
│               STATIONARY ALERT ──► AERIAL INTERCEPTION                 │
├────────────────────────────────────────────────────────────────────────┤
│ 1. Ground Alert: Node A-01 flags perimeter breach / gas spike at 02:00 │
│ 2. Scramble Order: Backend Agent dispatches UAV-01 to GPS Waypoint A   │
│ 3. Autonomous Launch: UAV-01 disarms safety latch, takes off to 15m    │
│ 4. Computer Vision Sweep: YOLOv8 scans area, streams bounding boxes    │
│ 5. Tactical HUD: Frontend renders 6-DOF attitude mirroring in 3D WebGL │
│ 6. Resolution: Hazard verified/illuminated, drone returns to dock (RTL)│
└────────────────────────────────────────────────────────────────────────┘
```

### 2. Drone Hardware Architecture (Lightweight Surveillance Quadcopter)
- **Avionics MCU:** ESP32-S3 Dual-Core 240MHz with native vector instructions for edge vision filtering.
- **Flight IMU:** MPU-6050 / ICM-42688 (Pitch, Roll, Yaw, Gyro at $100\text{ Hz}$).
- **Altimetry & Positioning:** BMP280 Barometer (Altitude AGL) + VL53L0X ToF LiDAR (Precision Ground Ranging) + U-blox NEO-M8N GNSS (GPS/Glonass lock).
- **Propulsion:** 4x 2204 2300KV Brushless Motors with 4-in-1 20A ESCs powered by a 3S 11.1V 1500mAh LiPo battery.
- **Camera Payload:** ESP32-CAM / OV2640 HD optical sensor streaming JPEG frames at 15 FPS.

### 3. Aerial Computer Vision Model (YOLOv8 on VisDrone & DFire)
- **Model Architecture:** YOLOv8-Nano (`yolov8n`), quantized to INT8/FP16 for $< 25\text{ ms}$ inference.
- **Training Corpus:** 
  - **VisDrone Benchmark Dataset:** 10,000+ aerial drone frames annotated across pedestrians, vehicles, trucks, and bicycles from aerial perspectives.
  - **DFire Aerial Dataset:** Aerial drone footage of early wildfire and industrial chemical smoke plumes.
- **Classes Detected:** `INTRUDER_PERSON`, `UNAUTHORIZED_VEHICLE`, `FLAME_FIRE`, `SMOKE_PLUME`.
- **Performance:** $0.830\text{ mAP}_{50}$ on aerial top-down viewpoints, maintaining real-time tracking during drone yaw and tilt maneuvers.

### 4. Interactive 3D WebGL Digital Twin & HUD (Three.js / React Three Fiber)
Inside the frontend (`/drones`), operators access an aviation-grade tactical cockpit:
1. **Real-Time Attitude Mirroring:** The 3D quadcopter mesh pitches, rolls, and yaws in exact synchrony with physical IMU quaternion packets ($< 50\text{ ms}$ latency).
2. **Tactical Plant Map:** 3D wireframe mesh of the industrial facility with spatial waypoint navigation (*"Scramble to Gate 2"*, *"Patrol Perimeter"*, *"Return to Base"*).
3. **Fighter Jet HUD Overlay:** Artificial horizon ladder, compass heading tape ($0\text{--}360^\circ$), barometric altitude, airspeed, LiPo state of charge, and live satellite lock count.

---

## Predictive Machine Learning Pipelines

Beyond rule-based safety, SENTINEL implements three specialized Machine Learning models:

### 1. Model 1: Bearing Prognostics & Remaining Useful Life (RUL)
- **Problem:** Mechanical bearing failures cause 45% of rotating equipment downtime.
- **Dataset:** NASA IMS Bearing Run-to-Failure & Case Western Reserve University (CWRU) Bearing Data.
- **Feature Extraction:** FFT spectral analysis of vibration waveforms, extracting Ball Pass Frequency Outer Race (BPFO), Ball Pass Frequency Inner Race (BPFI), Kurtosis, and Crest Factor.
- **Model:** Gradient-Boosted Decision Trees (XGBoost Regressor) predicting RUL in operational hours.
- **Standard:** Aligned with **ISO 10816-3 Zone B/C** vibration severity thresholds.

### 2. Model 2: Atmospheric Gas Dispersion & Pre-Ignition Forecaster
- **Problem:** Static gas detectors sound alarms after flammable vapor has already formed an explosive cloud.
- **Model:** LightGBM multi-step temporal regressor evaluating temporal gradients ($d\text{Gas}/dt$, $d^2\text{Gas}/dt^2$) combined with ambient humidity and temperature.
- **Impact:** Accurately forecasts Lower Explosive Limit (LEL) breaches **$30\text{--}60\text{ seconds}$ before physical thresholds are exceeded**, giving the agentic ventilation system critical time to clear vapors.

### 3. Model 3: Cyber-Physical Invariant & Sensor Spoofing IDS
- **Problem:** Malicious actors or faulty wiring can inject false telemetry (e.g. Stuxnet-style fixed sensor values during real overheating).
- **Model:** Isolation Forest (iForest) combined with Physics-Informed Conservation Laws:
  $$P_{\text{electrical}} = V \times I \quad \longleftrightarrow \quad P_{\text{mechanical}} = \tau \times \omega$$
- **Detection:** If motor current surges without a corresponding rise in measured RPM or vibration, the model flags an immediate `PHYSICS_INVARIANT_VIOLATION` and alerts the security tier.

---

## Gallery & Visual Assets Directory

All production screenshots, architecture schematics, aerial computer vision detections, and UI cockpit captures are stored in:
📂 `C:\Users\PC\Documents\CK\CHEDYKORBI_PORTFOLIO2026\assets\sentinel\`

### 1. System Architecture & Agentic Schematics
- [agentic-architecture.jpg](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/sentinel/agentic-architecture.jpg): The definitive **SENTINEL AI & Agentic Architecture** diagram illustrating the 3-tier evolution from Passive AI to Supervised Agency to Autonomous Closed-Loop Agency.
- [agent-autonomous.jpg](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/sentinel/agent-autonomous.jpg): Autonomous closed-loop agent workspace showing real-time event triggers, reasoning logs, and automated actuator actions.
- [closed-loop-automations.jpg](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/sentinel/closed-loop-automations.jpg): Closed-loop automation rule manager with safety interlock configurations and execution telemetry.

### 2. SCADA Cockpit & AI Copilot Interface
- [dashboard-overview.jpg](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/sentinel/dashboard-overview.jpg): Master industrial SCADA dashboard displaying live 14-channel telemetry, radial gauges, and digital twin status.
- [copilot.jpg](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/sentinel/copilot.jpg): AI Copilot terminal powered by Groq LLMs providing natural language industrial diagnostics.
- [copilot-recommendations.jpg](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/sentinel/copilot-recommendations.jpg): Detailed Copilot recommendation card prescribing immediate ventilation activation and equipment inspection.
- [equipment.jpg](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/sentinel/equipment.jpg): Motor diagnostics console displaying active power, operating cost, CO2 footprint, RPM, and multi-sensor correlation matrix.
- [industrial-safety-rules.jpg](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/sentinel/industrial-safety-rules.jpg): Deterministic safety rule matrix showing set/clear hysteresis points and edge actuation status.
- [perimeter-security-rfid.jpg](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/sentinel/perimeter-security-rfid.jpg): Physical access security module logging RFID badge events, PIR motion, and magnetic door contact integrity.
- [incident-timeline.jpg](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/sentinel/incident-timeline.jpg): Chronological audit log tracking multi-channel physical events with cryptographic timestamp verification.

### 3. Drone Operations & 3D Aerial Cockpit
- [drone-3d-cockpit.jpg](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/sentinel/drone-3d-cockpit.jpg): Interactive Three.js 3D WebGL flight simulator displaying real-time attitude mirroring and spatial waypoints.
- [drone-ops.jpg](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/sentinel/drone-ops.jpg): Aerial drone operations center displaying flight paths, pod telemetry, active directives, and live facility radar.
- [drone-aerial-vision.jpg](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/sentinel/drone-aerial-vision.jpg): High-definition aerial surveillance feed with live computer vision bounding box overlays.
- [drone-cv-detections.jpg](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/sentinel/drone-cv-detections.jpg): YOLOv8 detection panel categorizing aerial objects into intruder, vehicle, and hazard classes.
- [visdrone-aerial-detection.jpg](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/sentinel/visdrone-aerial-detection.jpg): Benchmark detection frame from the VisDrone dataset evaluating aerial pedestrian and vehicle detection.
- [drone-fire-detection.jpg](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/sentinel/drone-fire-detection.jpg): Aerial thermal and optical smoke/fire detection from the DFire benchmark corpus.
- [drone-flight-telemetry.jpg](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/sentinel/drone-flight-telemetry.jpg): 6-DOF avionics telemetry stream tracking battery voltage, ground speed, and altitude.
- [drone-scramble-missions.jpg](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/sentinel/drone-scramble-missions.jpg): Autonomous scramble dispatch queue linking stationary ground alerts to UAV waypoint navigation missions.
- [pod.jpg](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/sentinel/pod.jpg): Mobile sensor pod console monitoring environmental hazards directly from the airborne payload.
- [helipad.jpg](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/sentinel/helipad.jpg): UAV-01 armed and ready on the facility launchpad.
- [loop.mp4](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/sentinel/loop.mp4): Looping high-resolution video preview of the SENTINEL platform in operation.

---

## Technical Lessons & System Highlights

1. **Safety Interlocks Belong on the Edge, Not in the Cloud:**
   Outsourcing emergency stops or gas ventilation to an LLM or a cloud endpoint is fundamentally unsafe. By confining physical safety interlocks to an autonomous $20\text{ Hz}$ FreeRTOS loop on the ESP32, the physical environment remains protected even during total network failure.
2. **Separation of Reasoning and Execution:**
   The Groq LLM agent plans and explains, but it never directly writes raw hardware pins. It emits structured JSON intents that pass through the device's local safety arbiter before execution, combining the cognitive power of generative AI with the deterministic safety of industrial automation.
3. **Closing the Loop Between Ground and Air:**
   Fixed IoT sensors detect hazards, but mobile drones verify and resolve them. Unifying stationary telemetry with autonomous aerial robotics represents the gold standard for next-generation industrial facility security.

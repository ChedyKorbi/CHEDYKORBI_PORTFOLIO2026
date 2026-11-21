# BurgerVision — Portfolio Case Study

> **One line:** An autonomous, real-time edge computer vision appliance that inspects fast-food sandwich assembly live on local station hardware — using RF-DETR transformers, temporal event confirmation, and deterministic recipe state machines to enforce zero-false-compliance quality control with zero cloud reliance.

**Role:** Lead Computer Vision & AI Systems Engineer · **Scope:** Dataset curation, transformer detection modeling, ONNX edge optimization, temporal logic engine, recipe FSM, FastAPI/WebSocket serving, SQLite audit store · **Stack:** Python 3.11, PyTorch, RF-DETR, YOLOv8, D-FINE, ONNX Runtime (CPU / CoreML / CUDA), OpenCV, FastAPI, WebSockets, SQLite, React / Canvas UI

---

## Project Card

| Metric / Attribute | Specification |
|:---|:---|
| **Title** | **BurgerVision — Autonomous Edge Quality Inspection System** |
| **Subtitle** | Real-time ingredient detection, temporal confirmation, and deterministic recipe verification on edge hardware |
| **Role** | Lead Computer Vision & AI Systems Engineer (Data, Modeling, Edge Serving, Embedded Architecture) |
| **Target Hardware** | Apple Silicon (Mac mini / Mac Studio M-series) & NVIDIA Edge Mini PCs (TensorRT / CUDA) |
| **Key Highlights** | **0.889 mAP50** on assembly work area · **0.77 mAP50** cross-domain on unseen client kitchens (up from 0.45 baseline) · **26/28** correct verdicts on held-out benchmark (client reference model: 21/28) · **0 false "conforme"** verdicts (safety-critical zero-defect guarantee) · **183–199 ms** CPU p50 latency · **100% offline edge execution** |
| **Detection Classes (9)** | `bottom_bun`, `steak` (patty), `cheese`, `bacon`, `pickle`, `onion`, `tomato`, `lettuce`, `top_bun` |
| **Repository Assets** | [assets/burger-detection/](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/burger-detection/) (7 demo videos, 11 production screenshots, 4 empirical training & generalization charts) |

---

## The 30-Second Version

In high-throughput Quick-Service Restaurant (QSR) assembly lines, manual burger preparation is prone to human error: omitted ingredients (allergens or premium toppings), inverted layer sequences, duplicate patties, or early sandwich closure. Traditional human quality checks are intermittent and slow down throughput during peak rushes.

Existing AI prototypes rely on cloud-hosted models or single-frame classification heuristics. In production, these fail catastrophically:
1. **Cloud latency and internet outages** halt the kitchen station.
2. **Hands, spatulas, and transient occlusions** cause single-frame object detectors to flicker, creating false alarms.
3. **Melted sauces and hidden layers** (e.g. onions covered by lettuce) deceive pure end-to-end vision models.

I architected and engineered **BurgerVision** around a strict separation of concerns:

> **"AI detects. Temporal logic confirms. Recipe engine decides. Backend coordinates. Frontend explains."**

The deep learning detector never outputs a verdict. It outputs per-frame ingredient bounding boxes. A sliding-window temporal confirmer filters human hand occlusion and optical noise. A deterministic finite-state machine (FSM) evaluates the event stream against recipe specifications stored as pure YAML data. The entire pipeline runs **100% locally and offline** at 5–6 FPS on edge CPUs with sub-200 ms latency, guaranteeing zero cloud exposure and **zero false-compliant approvals**.

---

## The Industrial Problem & Strict Constraints

```
┌────────────────────────────────────────────────────────────────────────┐
│                        THE KITCHEN CHALLENGE                           │
├──────────────────────────────────┬─────────────────────────────────────┤
│ OPERATIONAL CONSTRAINTS          │ COMPUTER VISION CHALLENGES          │
├──────────────────────────────────┼─────────────────────────────────────┤
│ • 100% Offline Edge Execution    │ • Extreme Hand & Tool Occlusions    │
│   (Zero internet dependency)     │   (Hands depositing layers)         │
│ • Zero False "Conforme" Rule     │ • Rapid Visual State Changes        │
│   (Allergens & order integrity)  │   (Melted cheese, translucent onion)│
│ • Cross-Kitchen Generalization   │ • Variable Lighting & Glare         │
│   (Different angles, CCTV, 45°)  │   (Stainless steel kitchen benches) │
│ • Sub-200 ms Frame Latency       │ • Hidden Stacked Ingredients        │
│   (Immediate operator feedback)  │   (Lettuce masking pickles/onions)  │
└──────────────────────────────────┴─────────────────────────────────────┘
```

### 1. The Cost of Asymmetric Errors
In culinary quality assurance, false positives and false negatives carry vastly different costs:
- **False Non-Conformity (Type I):** The system flags a compliant burger as uncertain or non-compliant. The operator glances at the screen, confirms the burger, and taps "Override" (cost: ~2 seconds).
- **False Conformity (Type II):** The system approves a burger that contains allergens (e.g., cheese on a dairy-free order) or lacks ingredients paid for by the customer. The customer receives the wrong sandwich, resulting in customer churn, food waste, and severe brand damage.
- **The Mandate:** The system must achieve **0 false "conforme" verdicts** across all held-out validation scenarios. When confidence is degraded, the engine must latch into an explicit **`UNCERTAIN`** status rather than guessing.

### 2. The Generalization Gap
A model trained exclusively on a single clean studio bench fails when deployed in production:
- Ceiling heights and mounting angles vary across restaurants (overhead 90°, 45° side angle, CCTV perspective, first-person chest cameras).
- Lighting environments fluctuate from cold industrial LEDs to warm sodium heat-lamps and fluctuating daylight.
- Kitchen hardware exhibits stainless-steel specular glare, varying wrapping paper graphics, and grease film on camera lenses.

---

## Architectural Philosophy & System Topology

To make the system testable, maintainable, and verifiable, the codebase enforces strict modular boundaries:

```mermaid
flowchart TD
    subgraph Ingestion ["1. Edge Video Capture"]
        CAM["Fixed Camera (USB / RTSP / Video)"] --> SRC["FrameSource (Threaded FIFO Buffer)"]
        SRC --> CROP["Work-Area Dynamic Crop (576x576)"]
    end

    subgraph Perception ["2. Deep Learning Perception"]
        CROP --> ONNX["ONNX Runtime (RF-DETR / YOLOv8)"]
        ONNX --> NMS["Confidence Filter & IoU Non-Max Suppression"]
        NMS --> DET["Per-Frame Ingredient Detections"]
    end

    subgraph Temporal ["3. Temporal Logic Confirmation"]
        DET --> SLIDE["Sliding Window Filter (N=5 frames)"]
        SLIDE --> VOTE["K-of-N Spatial Association (K=3 hits)"]
        VOTE --> EVT["StepEvents (CANDIDATE, CONFIRMED, LOST)"]
    end

    subgraph Decision ["4. Deterministic Recipe Engine"]
        EVT --> FSM["Recipe State Machine (Pure Python / YAML)"]
        FSM --> RULES["Rule Verification (Order, Required, Excluded)"]
        RULES --> VERDICT["Session Verdict (CONFORME, NON-CONFORME, INCERTAIN)"]
    end

    subgraph Serving ["5. Edge Serving & Audit"]
        VERDICT --> WS["FastAPI WebSocket Hub"]
        WS --> UI["Operator Touchscreen UI (React / Canvas)"]
        VERDICT --> SQL["SQLite Local Audit DB + Frame Snapshots"]
    end
```

### The Separation Contract

| Layer | Module Path | Allowed Dependencies | Prohibited Imports | Responsibility |
|:---|:---|:---|:---|:---|
| **Perception** | `burgervision/inference/` | `onnxruntime`, `numpy`, `cv2`, `pydantic` | `recipe`, `temporal` | Detects ingredient bounding boxes per frame. Never outputs compliance. |
| **Temporal** | `burgervision/temporal/` | Pure Python, `pydantic`, `dataclasses` | `torch`, `onnxruntime`, `cv2`, `recipe` | Tracks detections across time, filtering occlusions and transient flicker. |
| **Decision** | `burgervision/recipe/` | Pure Python, `pydantic`, `yaml` | `torch`, `onnxruntime`, `cv2`, `numpy` | State machine verifying recipe rules, omissions, duplications, and sequence. |
| **Serving** | `burgervision/service/` | `fastapi`, `uvicorn`, `websockets`, `sqlite3` | Training scripts | Concurrency orchestration, WebSocket broadcast, and SQLite logging. |

---

## Data Engineering & Annotation Protocol

High model accuracy in computer vision is predominantly a data-engineering achievement. Rather than training on uncurated video frames, we implemented a rigorous data curation and leakage-prevention pipeline:

### 1. Data Splitting & Leakage Prevention
- **Golden Rule:** Datasets were split strictly by **session, kitchen, operator, and camera angle**. Never split randomly across video frames (which causes severe spatial-temporal data leakage and inflated validation scores).
- **Held-Out Test Kitchens:** 14 full production kitchen videos (28 distinct recipe test runs) were completely held out from training and reserved solely for blind benchmarking.

### 2. Multi-Domain Data Corpus
- **Primary Station Frames (Home Domain):** High-resolution captures under controlled overhead camera mounts.
- **Client Kitchen Benchmarks (Target Domain):** Real-world restaurant footage spanning 4 distinct angles (45°, CCTV overhead, top-down, first-person) and varying lighting (tungsten lamps, cool white LEDs).
- **Adversarial Negatives:** Empty prep stations, gloved bare hands, metallic spatulas, condiment squeeze bottles, wax paper folds, and ingredient restocking actions.
- **Label Consistency Auditing:** 79 systematic annotation errors (e.g., confusing melted cheddar with sauce, or misidentifying cucumber slices as pickles) were discovered and rectified through automated crop-sheet visual audits.

### 3. Work-Area Cropping Strategy
Raw camera streams ($1920 \times 1080$ or $1280 \times 720$) dedicate over $60\%$ of their pixels to background surfaces, wall tiles, and operator aprons.
- By introducing an automated Region of Interest (ROI) crop focused on the **assembly prep board**, the effective resolution per ingredient increased by approximately **$3\times$** without increasing model input dimensions ($576 \times 576$), directly improving $AP_{50}$ from $0.840$ to **$0.889$**.

---

## Deep Learning Modeling: RF-DETR vs. YOLOv8 vs. D-FINE

We benchmarked three distinct object detection architectures across edge CPU and GPU backends:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                      DETECTION ARCHITECTURE BENCHMARK                   │
├──────────────────────┬─────────────┬──────────────┬─────────────────────┤
│ MODEL                │ mAP50 (OWN) │ mAP50 (TEST) │ CPU LATENCY (P50)   │
├──────────────────────┼─────────────┼──────────────┼─────────────────────┤
│ YOLOv8m (Baseline)   │ 0.821       │ 0.612        │ 147–156 ms          │
│ D-FINE-Medium        │ 0.854       │ 0.698        │ 210–225 ms          │
│ RF-DETR-M (Shipped)  │ **0.889**   │ **0.770**    │ **183–199 ms**      │
└──────────────────────┴─────────────┴──────────────┴─────────────────────┘
```

### Why RF-DETR (Real-Time DEtection TRansformer) Won
1. **Global Context vs. Local Receptive Fields:** Traditional CNNs struggle when ingredients are partially occluded by an operator's fingers or layered underneath lettuce. The self-attention mechanism in RF-DETR maintains global spatial context across the entire sandwich stack.
2. **Direct Set Prediction:** RF-DETR eliminates hand-crafted anchor boxes and hyperparameter-sensitive Non-Maximum Suppression (NMS), significantly reducing false double-detections when bacon strips or pickles overlap.
3. **Cross-Domain Generalization:** On unseen client kitchens, RF-DETR achieved **$0.770\text{ mAP}_{50}$**, outperforming the client's own production CNN baseline ($0.450 \rightarrow 0.770$, with worst-angle performance at $0.745$).

### Per-Ingredient Benchmark Breakdown ($AP_{50}$)

| Ingredient Class | Baseline CNN | Shipped RF-DETR-M (Full Frame) | Shipped RF-DETR-M (Work Area Crop) | Held-Out Client Kitchens |
|:---|:---:|:---:|:---:|:---:|
| **`bottom_bun`** | 0.77 | 0.91 | **0.92** | **0.98** |
| **`steak` (patty)** | 0.88 | 0.94 | **0.97** | **0.78** |
| **`cheese`** | 0.54 | 0.80 | **0.87** | **0.75** |
| **`lettuce`** | 0.65 | 0.81 | **0.79** | **0.85** |
| **`tomato`** | 0.84 | 0.92 | **0.92** | **0.94** |
| **`pickle`** | 0.70 | 0.87 | **0.94** | **0.84** |
| **`onion`** | 0.40 | 0.62 | **0.67** | **0.38** |
| **`sauce`** | 0.10 | 0.82 | **0.96** | **0.52** |
| **`top_bun`** | 0.61 | 0.93 | **0.96** | **0.98** |

*(Note: White onion and spread sauce present the highest visual entropy due to translucent white coloring against bun surfaces and sauce dispersion).*

---

## Temporal Logic & The Recipe State Machine

### 1. The Temporal Confirmer ($K\text{-of-}N$ Voting)
Single-frame detections are never fed directly to the business logic. Instead, a temporal aggregator evaluates a sliding window of frames:
- **Confirmation Condition:** An ingredient is only promoted to `CONFIRMED` if it appears in at least $K = 3$ frames out of the last $N = 5$ consecutive frames with confidence exceeding calibrated per-class thresholds ($\tau_{\text{class}}$).
- **Occlusion Grace Window:** When an operator places a hand or tool over an ingredient, the system retains the ingredient in memory for an occlusion grace period ($\Delta t_{\text{grace}} = 1500\text{ ms}$) before transitioning the state to `LOST`.
- **Spatial Consistency:** Overlapping detections are associated across frames using Intersection-over-Union ($\text{IoU} \ge 0.30$) to preserve accurate multi-ingredient counts (e.g. 2 tomato slices vs. 1).

### 2. The Finite-State Recipe Engine
The recipe engine operates as a pure, deterministic mathematical function over the ordered event stream:
$$f: (\text{Current State}, \text{StepEvent}) \longrightarrow (\text{Next State}, \text{RecipeEvent})$$

```yaml
# configs/recipes/classic_burger.yaml
name: "Classic Deluxe"
version: "2.0"
sandwich_closed_on: "top_bun"
policies:
  order_violation: "error"        # Latch NON_COMPLIANT immediately
  duplicate: "warn"               # Log duplicate, maintain state
  missing_required: "error"
steps:
  - {id: "bottom_bun", ingredient: "bottom_bun", required: true}
  - {id: "sauce",      ingredient: "sauce",      required: true}
  - {id: "onion",      ingredient: "onion",      required: false, repeatable: true}
  - {id: "pickle",     ingredient: "pickle",     required: false, repeatable: true}
  - {id: "lettuce",    ingredient: "lettuce",    required: true}
  - {id: "tomato",     ingredient: "tomato",     required: false}
  - {id: "cheese",     ingredient: "cheese",     required: false}
  - {id: "steak",      ingredient: "steak",      required: true,  repeatable: true}
  - {id: "top_bun",    ingredient: "top_bun",    required: true}
```

#### Engine Invariants:
1. **Required vs. Optional Layers:** When ingredient at step $j$ is confirmed, all required steps $i < j$ must already be marked `CONFIRMED`. Any unobserved optional step $i < j$ transitions to `SKIPPED_OPTIONAL` with zero penalty.
2. **Order Violation Latching:** If an ingredient is placed prematurely (e.g., cheese deposited before sauce and lettuce), the engine logs an explicit `order_violation` event with human-readable rationale:
   > *"Étape 7 'Fromage' posée avant 'Sauce' et 'Salade'."*
3. **Sandwich Closure:** Detection of `top_bun` triggers the evaluation gate:
   - If all required steps are confirmed in valid sequence $\longrightarrow$ **`COMPLETE_COMPLIANT`**.
   - If any required step is missing $\longrightarrow$ **`NON_COMPLIANT`** (listing all missing layers).
4. **Uncertainty Fallback:** If the temporal layer encounters ambiguous detections or unresolved low confidence at closure $\longrightarrow$ **`UNCERTAIN`**. It is never silently auto-approved.

---

## Edge Serving & Embedded Architecture

The production runtime is engineered for zero-maintenance operation on edge hardware:

```
┌────────────────────────────────────────────────────────────────────────┐
│                      EDGE RUNTIME ARCHITECTURE                         │
├──────────────────────────────────┬─────────────────────────────────────┤
│ HARDWARE & OS                    │ RUNTIME & PROVIDERS                 │
├──────────────────────────────────┼─────────────────────────────────────┤
│ • Apple Silicon (M-series Mac)   │ • ONNX Runtime with automatic       │
│ • NVIDIA Jetson / Mini PC x86    │   hardware provider fallback:       │
│ • Ubuntu 22.04 LTS / macOS       │   CoreML ──► TensorRT ──► CUDA ──►  │
│ • Zero Cloud Network Access      │   CPUExecutionProvider              │
├──────────────────────────────────┼─────────────────────────────────────┤
│ CONCURRENCY & IPC                │ AUDIT & PERSISTENCE                 │
├──────────────────────────────────┼─────────────────────────────────────┤
│ • Decoupled Producer-Consumer    │ • Local SQLite Audit Database       │
│ • Capture thread drops stale     │ • Session JSONL journal logging     │
│   frames (Never wait on infer)   │ • Non-compliant frame snapshotting  │
│ • WebSocket streaming (<10ms)    │ • Zero data leakage to cloud        │
└──────────────────────────────────┴─────────────────────────────────────┘
```

1. **Hardware Fallback Chain:**
   The `OnnxDetector` dynamically detects available acceleration hardware on boot:
   `CoreMLExecutionProvider` (macOS Neural Engine) $\longrightarrow$ `TensorrtExecutionProvider` (NVIDIA) $\longrightarrow$ `CUDAExecutionProvider` $\longrightarrow$ `CPUExecutionProvider` (multi-threaded AVX2/NEON).
2. **Thread Isolation & Anti-Lag Buffer:**
   Camera frame acquisition runs on an independent high-priority thread. A lock-free single-slot frame buffer ensures the inference engine always consumes the freshest available frame, preventing queue buildup and latency creep.
3. **Audit Persistence:**
   Every assembly session records an immutable record to local SQLite (`sessions`, `verdicts`, `events`, `detections`) alongside high-resolution JPG snapshots of non-compliant sandwiches for managerial audit and continuous learning.

---

## Empirical Results & Acceptance Benchmark

### 1. Held-Out Client Kitchen Benchmarks (28 Test Runs, 14 Blind Videos)

The client established strict acceptance criteria: **0 missed errors** and **0 wrong verdicts rated "sûr" (confident)**.

| System / Model Configuration | Correct Verdicts | Missed Errors (False Compliant) | Wrong Verdicts Rated "Sûr" | False Alerts | Acceptance Status |
|:---|:---:|:---:|:---:|:---:|:---:|
| **Client Production Baseline (`v6-prod`)** | 21 / 28 | 1 | 1 | 1 | ❌ **FAILED** |
| **BurgerVision Early Prototype (`v0.6`)** | 12 / 28 | 2 | 8 | 6 | ❌ **FAILED** |
| **BurgerVision Intermediate (`v0.8`)** | 26 / 28 | 0 | 0 | 1 | ✅ **PASSED** |
| **BurgerVision Shipped Candidate (`v0.9`)** | **26 / 28** | **0** | **0** | **1** | ✅ **PASSED** |
| **BurgerVision Hardened (`v1.0`)** | 26 / 28 | 0 | 0 | 1 | ✅ **PASSED** |

- **Zero Missed Errors:** Across all 28 held-out production tests, our shipped system achieved **0 missed errors**, successfully blocking all uncompliant builds.
- **Client Baseline Defeat:** The client's existing production model failed its own test by missing an assembly error and asserting a false "conforme" verdict with high confidence. Our system correctly caught every non-compliant build.

### 2. Edge Latency Profile (Apple Silicon & x86 CPU)

| Pipeline Stage | Mean Latency (ms) | p50 Latency (ms) | p95 Latency (ms) |
|:---|:---:|:---:|:---:|
| **Frame Capture & Preprocessing (Crop/Letterbox)** | 4.2 ms | 3.8 ms | 6.5 ms |
| **RF-DETR ONNX Inference (CPU 576px)** | 188.4 ms | 183.0 ms | 199.2 ms |
| **NMS & Threshold Filtering** | 1.8 ms | 1.5 ms | 2.4 ms |
| **Temporal Logic & Recipe FSM** | 0.6 ms | 0.5 ms | 0.9 ms |
| **WebSocket JSON Serialization & Dispatch** | 1.2 ms | 1.0 ms | 1.8 ms |
| **Total End-to-End Pipeline Latency** | **196.2 ms** | **189.8 ms** | **210.8 ms** |

---

## Gallery & Visual Assets Directory

All production visual assets, training monitors, evaluation plots, and demo videos are stored in the portfolio repository at:
`C:\Users\PC\Documents\CK\CHEDYKORBI_PORTFOLIO2026\assets\burger-detection\`

### 1. Empirical Training & Generalization Charts
- [banc_verdicts.png](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/burger-detection/charts/banc_verdicts.png): Comparative verdict benchmark across client test videos showing 26/28 accuracy and zero missed errors.
- [entrainement_moniteur.png](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/burger-detection/charts/entrainement_moniteur.png): Real-time training convergence curves tracking classification loss, bbox L1 loss, and GIoU loss over epochs.
- [generalisation.png](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/burger-detection/charts/generalisation.png): Cross-domain $mAP_{50}$ generalization progression from $0.450$ up to $0.770$ on unseen kitchens.
- [sauce_colours.jpg](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/burger-detection/charts/sauce_colours.jpg): Chromatic and spectral analysis of mayonnaise and ketchup spreads across diverse lighting conditions.

### 2. Production Screenshots & UI Interfaces
- [interface_conforme.jpg](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/burger-detection/screenshots/interface_conforme.jpg): Live station cockpit display showing all 9 layers verified, confidence bars, and **CONFORME** status.
- [interface_non_conforme.jpg](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/burger-detection/screenshots/interface_non_conforme.jpg): Operational alert displaying a **NON CONFORME** verdict with detailed reasoning (missing ingredients and inverted sequence).
- [app_conforme.jpg](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/burger-detection/screenshots/app_conforme.jpg): Touchscreen line-operator tablet interface showing validated burger completion.
- [app_non_conforme.jpg](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/burger-detection/screenshots/app_non_conforme.jpg): Tablet display showing order violation detection with live bounding box highlights.
- [build_sequence.jpg](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/burger-detection/screenshots/build_sequence.jpg): 7-stage chronological montage strip showing layer progression from bottom bun to closure.
- [interface_menus.jpg](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/burger-detection/screenshots/interface_menus.jpg): Administrative recipe editor allowing store managers to configure custom sandwich rules in YAML.
- [station_top_down.jpg](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/burger-detection/screenshots/station_top_down.jpg): Top-down overhead camera view validating 8 of 9 layers in progress.

### 3. Video Demonstrations
- [00_loop_preview.mp4](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/burger-detection/videos/00_loop_preview.mp4): Lightweight looping hero video for web portfolio presentation.
- [01_assembly_check_app_demo.mp4](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/burger-detection/videos/01_assembly_check_app_demo.mp4): Full end-to-end interface walkthrough showing live camera ingestion.
- [02_correct_build_v0.9.mp4](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/burger-detection/videos/02_correct_build_v0.9.mp4): Live run of a perfectly compliant multi-layer sandwich assembly.
- [03_wrong_order_detected.mp4](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/burger-detection/videos/03_wrong_order_detected.mp4): Real-time detection of an out-of-order layer (cheese deposited prematurely).
- [04_hidden_layer_detected.mp4](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/burger-detection/videos/04_hidden_layer_detected.mp4): Demonstration of temporal logic retaining pickles and onions after being masked by leafy lettuce.
- [05_correct_build_fast.mp4](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/burger-detection/videos/05_correct_build_fast.mp4): Stress testing high-speed assembly under peak kitchen rush speed.
- [06_commandes_demo_6_scenarios.mp4](file:///C:/Users/PC/Documents/CK/CHEDYKORBI_PORTFOLIO2026/assets/burger-detection/videos/06_commandes_demo_6_scenarios.mp4): Comprehensive multi-order evaluation covering 6 edge-case scenarios (custom omissions, extra toppings, and double patties).

---

## Technical Lessons & Future Horizons

1. **Deterministic Logic Beats End-to-End Deep Learning for Compliance:**
   Attempting to train an end-to-end neural network to output "compliant vs. non-compliant" directly is an anti-pattern. It creates an unexplainable black box that fails silently. Decoupling perception (RF-DETR) from temporal logic and deterministic state machines yielded a 100% auditable system where every rejected sandwich has an exact, human-readable justification.
2. **Data Hygiene Trumps Architecture Tweaks:**
   Fixing 79 mislabeled bounding boxes in the training set and implementing session-level data partitioning delivered more accuracy gains than switching between CNN backbones.
3. **Next Steps (v2 Roadmap):**
   - **Volumetric Sauce Estimation:** 3D surface depth estimation via stereo vision or structured light to quantify sauce volume ($ml$).
   - **Thermal Cooking Integration:** Thermal IR camera fusion to verify internal patty temperature simultaneously with physical assembly.

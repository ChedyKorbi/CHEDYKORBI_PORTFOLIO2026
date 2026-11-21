# Burger Assembly Vision: real-time recipe compliance on the edge

**Role:** AI / ML engineer, end to end: data, labelling, modelling, evaluation, edge deployment, MLOps design
**Domain:** computer vision for quick-service-restaurant kitchens
**Timeline:** Oct to Nov 2026, from first prototype (v0.1) to the shipped model (v0.9), then a v1.0 experiment
**Status:** v0.9 shipped as the default model. Pilot and production plan designed.

> One-liner: a camera above the assembly station watches a burger being built and checks, layer by layer and in order, that it matches the recipe. It runs offline on the device and explains every verdict.

![Correct build, detected layer by layer](screenshots/detector_03_build_complete.jpg)

---

## 1. Problem

A burger chain wants every sandwich to match its recipe: the right ingredients, in the right order, with nothing missing. Today that is checked by eye, if at all.

The task looks like object detection. In practice it is harder:

- **Layers hide each other.** Each ingredient is visible for a few seconds, then gets covered by the next one, and hands and gloves block the view most of the time.
- **Order matters.** Cheese placed before the sauce is a wrong burger, even if every ingredient is present.
- **Every kitchen looks different.** Camera angle, lighting, steel versus paper surfaces, and sauce and bun colours all change. A model that scores 0.89 mAP50 in one kitchen dropped to 0.45 in another.
- **The cost of errors is asymmetric.** Calling a wrong burger "correct" (a false pass) is far worse than asking for a second look. The hard rule: zero false passes.
- **Constraints:** it must run on cheap in-store hardware, without a cloud round-trip, on any OS (Windows, Android, iOS, browser). Video must never leave the restaurant unless needed.

## 2. Solution

Design principle: **AI detects. Temporal logic confirms. Recipe engine decides. Backend coordinates. Frontend explains.** The neural network never outputs a verdict. Each stage was measured on its own before being combined.

![System pipeline](charts/09_system_pipeline.png)

1. **Work-area crop and quality gate.** The detector only sees the station area, measured once at install, which gives about 3× more pixels per ingredient. Blurred, dark or blown-out frames are not allowed to confirm a layer. The limits were measured on 1,839 frames.
2. **Detector: RF-DETR-M (transformer, DINOv2 backbone, Apache-2.0).** It detects 9 ingredient classes, with a confidence threshold tuned per class. It is exported to ONNX and quantised to FP16 and INT8 for CPU, WebGPU and WASM runtimes.
3. **Temporal logic.** The system analyses 2 frames per second. A layer is confirmed when it is seen in 2 of the last 3 frames. Duplicate boxes are fused, and detections outside the burger footprint are ignored.
4. **Recipe engine.** A deterministic state machine follows the recipe, which is stored as data: mandatory and optional layers, the expected order, and what comes next. It returns *conforming*, *non-conforming* with the reason (e.g. "cheese placed before sauce") or *in progress*. It never approves a burger by default.
5. **Explainable verdict.** Every decision comes with its evidence: which layer was seen, when, and with what confidence. A person can audit it in seconds.

## 3. Process

### 3.1 Data: building a dataset that generalises

- **Own data collection.** I recorded assembly sessions at a home station built to mimic a real one: top-down camera, tray, gloves. The sessions covered scripted correct builds, deliberate errors (wrong order, missing layer, hidden layer) and varied speeds. A session manifest tracked operator, recipe, error type and camera for each clip.
- **Splits by session, never by frame.** Neighbouring frames are near-duplicates, so a random split would leak and inflate scores.
- **Labelling.** Frames were sampled from the videos and boxed in 9 classes. From v0.4 on, the current model pre-labelled each round and I reviewed every box by hand. Hard frames were added on purpose: food in hands, hands over the burger, motion blur.
- **Active selection.** Each round targeted the 150 frames where the previous model was least sure. The held-out check set grew from 69 to 126 frames, so per-ingredient scores no longer hinge on 5 to 8 boxes.
- **Multi-source fusion (v0.8).** I unified four sources into one class scheme: own station recordings, partner kitchen frames, and two public datasets.
- **Leak hunting.** One training source already contained every frame of a public dataset, so no public kitchen was truly unseen. From v0.9, the dataset builder refuses two whole public kitchens and keeps them as an honest unseen-kitchen test. It also removed 105 duplicated frames.
- **Clean data only (v1.0 experiment).** I kept only station-like public frames (136 of 584, chosen on thumbnails) and fixed 79 labels after reviewing auto-generated crop sheets.
- **Synthetic variety (v0.7, rejected).** I repainted ingredients in other colours and textures. It plateaued below the baseline, so it was not shipped. The lesson: real cross-domain data beats synthetic recolouring for this task.

![Training data mix](charts/08_training_data_mix.png)
![Assembly sequence from the own station](screenshots/data_build_sequence_strip.jpg)
![Sauce colour variants used for robustness checks](screenshots/data_sauce_colour_variants.jpg)

### 3.2 Modelling: picking the detector on evidence

I benchmarked YOLOv8m, RF-DETR-M and D-FINE-S on the same data, with the same scorer and the same ONNX inference path the app uses.

- **RF-DETR-M won.** It had the best mAP50 (0.832) and lifted the worst ingredient (onion) from 0.34 to 0.57. It also has a permissive licence (Apache-2.0, versus AGPL for YOLOv8), which matters for a commercial product.
- **D-FINE-S** was the fastest, but missed too much (recall 0.41).

![Model selection](charts/01_model_selection.png)

**Training setup:**
- RF-DETR-M, 576 px input, 25 epochs, about 2 h on a laptop RTX GPU.
- Training on work-area crops, with light, colour, camera-tilt and orientation augmentation.
- Validation mixed across domains, so the best epoch is not chosen on home frames alone.
- A custom terminal training monitor tracks mAP, loss and GPU live.

![Training monitor](screenshots/training_monitor_terminal.jpg)

### 3.3 Evaluation: worst domain first

I judged every model on data it never saw, and reported the **worst domain** rather than the average:

- 126 held-out frames from the own station;
- a partner kitchen test set split by camera angle (overhead, 45°, CCTV, first-person);
- two whole unseen public kitchens;
- **end-to-end verdicts** on 28 unseen assembly videos, under a hard rule: 0 missed errors and 0 "wrong-and-sure".

![Generalisation per release](charts/02_generalisation_by_release.png)
![Verdict bench](charts/03_verdict_bench.png)
![Accuracy by domain](charts/06_accuracy_by_domain.png)

**Stress tests.** I applied synthetic perturbations (warm or cool light, darker, brighter, blur, JPEG compression, hue shift, other sauce and cheese colours) and measured how often the ingredient was still found. This exposed the weak spots: overexposure, dark-green lettuce and white onion. That is why the runtime quality gate exists.

![Stress test](charts/07_stress_test.png)

### 3.4 Edge deployment

- **ONNX export and post-training quantisation, with no retraining:**
  - FP32 121 MB, FP16 61 MB, INT8 38 MB;
  - accuracy unchanged (0.889 / 0.888 / 0.890);
  - INT8 runs at 103 ms median on a laptop CPU.
- **Browser runtime (ONNX Runtime Web).** FP16 on WebGPU runs at about 235 ms, with INT8 on WASM (about 440 ms) as the fallback. Parity was checked frame by frame against the Python reference: same ingredients kept on 7 of 7 frames.
- **One inference interface,** with the platform code behind it. The same model runs in a Python/FastAPI service, in the browser, and in native runtimes.

![Quantisation](charts/05_quantisation.png)

### 3.5 MLOps: keeping it accurate after launch

- **Drift detection without labels.** I tested three signal families on 7 domains:
  - simple image statistics (brightness, contrast, sharpness);
  - detector-embedding distance (Fréchet distance, MMD with a permutation test);
  - prediction statistics.

  Image stats did **not** predict accuracy loss (Spearman −0.21). Embedding distance did (+0.68). The monitor now alerts on embedding distance, against a 99th-percentile threshold that must hold several days in a row.
- **Data loop design.** On the device, a RAM ring buffer keeps only the clips around doubtful or contested verdicts. The clips are cropped, carry no audio, are encrypted and capped on disk, and are uploaded at night to object storage with resumable, checksummed transfers. They then feed the next labelling round.
- **Release gate.** A model ships only if:
  - its worst-domain score does not regress;
  - it passes the golden video;
  - it has 0 false passes on the verdict bench;
  - it goes through shadow mode, a small wave, then a regional wave before the full fleet.
- **Model protection.** The design calls for two-party signed releases and an encrypted model decrypted only in memory on attested devices.

![Drift signals](charts/04_drift_signals.png)

### 3.6 Order-check module (prototype)

I also prototyped a second vision module that checks a full order against the receipt:
- OCR reads the ticket;
- an open-vocabulary detector (Grounding DINO + SigLIP-2) counts burgers, fries and drinks on the packing counter;
- tracking across frames and a reconciliation step flag missing or extra items before the bag is closed.

It was evaluated on 6 scenarios of generated test videos.

## 4. Results

| What | Result |
|---|---|
| End-to-end verdicts on 28 unseen videos | **26/28, 0 missed errors, 0 wrong-and-sure** (incumbent model: 21/28) |
| Own station, held-out frames | **0.889 mAP50** |
| Partner kitchen test set, never trained on | 0.45 → **0.77 mAP50** after multi-source training |
| Worst camera angle | 0.41 → **0.745** |
| Unseen kitchens (whole kitchens held out) | 0.59 / 0.40, reported openly as the next target |
| Model size and CPU latency | 121 MB → **38 MB INT8**, **103 ms** per frame, same accuracy |
| Browser inference | about 235 ms per frame, FP16 on WebGPU, fully offline |
| Drift signal validated | embedding distance Spearman **+0.68** vs image stats −0.21 |

**What I would do next:**
- collect real frames from more kitchens: the unseen-kitchen score is the honest ceiling today;
- run a 5-site pilot with shadow mode;
- add per-device fingerprinting of model copies.

## 5. Tech stack

- **Deep learning and CV:**
  - RF-DETR (DETR family, DINOv2 backbone), YOLOv8, D-FINE;
  - Grounding DINO + SigLIP-2 (open-vocabulary);
  - PyTorch, OpenCV.
- **Inference and edge:**
  - ONNX, ONNX Runtime (CPU, CUDA), ONNX Runtime Web (WebGPU, WASM);
  - FP16 and INT8 post-training quantisation.
- **Data:**
  - video frame sampling, active-learning selection, model-assisted pre-labelling, label review sheets;
  - dataset builder with class unification and leak checks;
  - COCO / YOLO formats.
- **Evaluation:** a custom mAP scorer shared by all models, per-domain cross-evaluation, stress-test harness, end-to-end verdict bench, golden video regression.
- **MLOps:**
  - drift monitoring (Fréchet distance, MMD, kNN novelty);
  - release gates, shadow and wave rollout;
  - signed model artefacts;
  - designed for AWS: S3, SageMaker, Model Registry, KMS, IoT credentials.
- **Application:** Python, FastAPI with WebSockets, a temporal logic and recipe state-machine engine, a JavaScript web UI, GitHub Actions CI, pytest.

## 6. Gallery

| File | What it shows |
|---|---|
| `videos/01_assembly_check_app_demo.mp4` | Full app demo (early YOLOv8 model): a correct build gets *conforming*, then a wrong-order build gets *non-conforming* with the reason (78 s) |
| `videos/02_correct_build_v0.9.mp4` | v0.9 detector on an unseen video: every layer detected and confirmed in order (76 s) |
| `videos/03_wrong_order_detected.mp4` | Cheese placed before sauce: flagged at the moment it happens (30 s) |
| `videos/04_hidden_layer_detected.mp4` | A layer is skipped while the glove covers the view: the missing steak is caught (16 s) |
| `videos/05_correct_build_fast.mp4` | A build with messy lettuce sticking out: every layer still tracked, and the verdict matches the expected state (40 s) |
| `screenshots/app_01…04_*.jpg` | The verification app: live view, layer stack, verdict panel, event log |
| `screenshots/detector_01…05_*.jpg` | Detector view: full frame, work-area crop with boxes and confidences, recipe progress |
| `screenshots/data_*.jpg` | Data: the assembly sequence and sauce colour variants |
| `screenshots/training_monitor_terminal.jpg` | Custom training monitor (epochs, mAP, GPU) |
| `charts/01…09_*.png` | Model selection, generalisation, verdict bench, drift, quantisation, per-domain accuracy, stress test, data mix, system pipeline |

The UI text in the videos and screenshots is in French (the app was built for French-speaking kitchens).

## 7. Case study page copy (short version)

**Headline:** Teaching a camera to check a burger, layer by layer.

**Summary:** I built a computer-vision system that checks burger assembly against the recipe in real time. It runs offline on in-store hardware and explains every verdict. I owned the full ML lifecycle:
- own data collection and model-assisted labelling;
- a benchmark of three detector families, choosing a transformer detector (RF-DETR) on evidence;
- cross-domain training that lifted accuracy in an unseen partner kitchen from 0.45 to 0.77 mAP50;
- INT8 quantisation to 38 MB at 103 ms per frame;
- a label-free drift monitor validated against real accuracy loss.

On 28 unseen assembly videos it judged 26 correctly, with zero missed errors and zero confident mistakes. The incumbent model scored 21.

**Key lessons:**
1. Keep the network out of the verdict: detection, then temporal confirmation, then deterministic rules makes every decision auditable.
2. Report the worst domain, not the average.
3. Hunt for data leaks before you celebrate.
4. Synthetic recolouring could not replace real data from new kitchens.
5. Pick drift signals by measuring them against real accuracy loss, not by habit.

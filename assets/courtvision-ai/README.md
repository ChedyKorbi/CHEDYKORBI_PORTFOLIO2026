# CourtVision: turning NBA broadcast video into player tracking and game stats

**Role:** AI / ML engineer, end to end: data collection, hand labelling, modelling, evaluation, pipeline engineering, API, web app, LLM layer
**Domain:** computer vision for basketball analytics (sports video understanding)
**Context:** Computer Vision semester project (university, INFO-CV401), built as a module of a wider NBA AI platform
**Timeline:** Oct to Nov 2026
**Status:** working prototype. Full pipeline, job API and web app run locally on a laptop GPU (8 GB). Locked end-to-end test passed on three games the system had never seen.
**Code:** [github.com/ChedyKorbi/COURTVISION_CV_PROJECT](https://github.com/ChedyKorbi/COURTVISION_CV_PROJECT)

> One-liner: you upload a normal TV broadcast of a basketball game. CourtVision finds every player, follows them, assigns teams, reads jersey numbers and names them from the roster. It maps everyone onto a top-down court and detects shots, made or missed. It then shows the result as an annotated video with a live radar. On top of that, an LLM coach writes a scouting report using only the facts the pipeline measured.

![Full pipeline output: team colours, names, SAM2 masks, score read from the screen](cover.jpg)

---

## 1. Problem

Player-tracking data in the NBA comes from dedicated multi-camera arena systems. Coaches, analysts and fans outside the league only have the TV broadcast. A broadcast is a hard input for computer vision:

- **The camera never stops.** It pans, zooms and cuts to close-ups, replays, the bench and the crowd. Court positions must be recomputed for every frame, and non-game footage must be dropped without hurting the stats.
- **Players look alike.** Ten players in two kits cross, overlap and leave the frame. Keeping the same ID on the same player is the core tracking problem.
- **Jersey numbers are tiny.** They are a few pixels high, blurred by motion and often turned away from the camera.
- **The ball is the smallest and fastest object.** It is often hidden in a hand or blurred in flight.
- **Hardware constraint:** everything had to run on one laptop GPU with 8 GB of memory. Seven models cannot all sit in memory at once.
- **Honesty constraint:** every number had to come from a result file written by code that ran. Test sets were read once, and splits were made by game, never by frame.

## 2. Solution

Design principle: **a staged pipeline of specialised models, each measured on its own, then combined.** No single model does everything. Classical computer vision is used where it is the right tool. Deep learning is used for recognition. Plain rules turn tracks into statistics.

![System pipeline](charts/00_system_pipeline.png)

| Stage | What it does | Model / method |
|---|---|---|
| **M0 classical CV** | Scene-cut detection, court mask, blur gate, camera motion | OpenCV: HSV/Lab colour spaces, Otsu threshold, morphology, Canny + Hough lines, Laplacian variance, ORB + RANSAC |
| **M1 / W1 detection** | Finds players, referees, ball and rim | YOLO11s (10 classes, 1024 px). Players come from YOLO11m at 960 px (W1) |
| **M2 tracking** | Keeps one ID per player across frames | BoT-SORT with camera-motion compensation (production). SAM2.1 with my own re-prompting policy (research result) |
| **M3 teams** | Splits players into two teams, no training labels needed | Lab colour histograms of the torso + k-means + Viterbi smoothing over time |
| **M4 identity** | Reads jersey numbers and names players from the roster | SmolVLM2 vision-language model as reader (confidence threshold τ = 0.7). Compared against a ResNet-18 digit-head CNN I trained |
| **M5 court** | Maps every player's feet onto a top-down court in feet | YOLO11n-pose finds 33 court keypoints, then a RANSAC-gated homography |
| **M6 ball and shots** | Ball tracking, shot detection, made or missed, possession, passes | Ball detector ball-v3 (YOLO11n at 1280 px) trained on my own ball clicks, a ballistic arc fit, and the score read from the on-screen score bug |
| **M7 integration** | Runs everything, caches each stage, renders video, serves results | Python stage runner, FastAPI async job API, Next.js web app |
| **LLM layer** | Coach report and "ask the film" | Groq `openai/gpt-oss-120b`, fed only the measured `intel.json`. It can't invent stats it was not given |

## 3. Process

### 3.1 Data: collection and hand labelling

Most of the work in this project was data work.

- **Video collection.** I gathered 41 NBA broadcast videos from 21 games (6.6 hours): full broadcasts and highlight packages. Three whole games (GSW @ MIN, SAS @ UTA, PHI @ IND) were held out and only used once, for the final locked test.
- **Public datasets, audited before use.** These were 4 Roboflow datasets (player detection, court keypoints, jersey numbers) plus SportsMOT basketball sequences for tracking. For each one I checked class balance, box sizes, keypoint visibility and duplicates. With Roboflow's original split, the court dataset had 227 near-duplicate pairs across splits. After regrouping by game there were 13.
- **Corrected boxes in Roboflow.** The detector pre-labelled 150 frames from 3 new arenas. I then corrected every box by hand in Roboflow: **2,397 boxes** forming a clean test set for the detectors.
- **Custom labelling tools.** For each label type that no tool fitted, I built a small HTML labelling page that exports CSV, then labelled the data myself:

| Label set | Count | Used to evaluate |
|---|---|---|
| Shots (moment, shooter, made / missed, 2 / 3 / free throw) | 148 shots | shot detection (M6) |
| Shot-candidate confirmations on two full games | 120 candidates | shot precision (M6) |
| Ball centre clicks | 294 | ball model (M6) |
| Player foot points on court | 384 | court position accuracy (M5) |
| Team of each track | 300 + 96 tracks | team assignment (M3) |
| Jersey number + team per track piece, with a blind second pass | 55 pieces | identity (M4) |
| Possession changes | 6 | possession (M6) |

A second pass on the shots gave 94.1 % agreement (16 of 17). The 240 jersey crops from our own videos were labelled by the AI assistant, and the project documents say so openly.

![Shot labelling tool](screenshots/label_01_shots_tool.jpg)
![Team labelling sheet](screenshots/label_05_team_labels_sportsmot.jpg)
![Foot-point labelling for the homography](screenshots/label_07_foot_points_homography.jpg)

- **Splits by game, never by frame.** Two frames of the same game are near-identical, so frame-level splits would inflate every score. Every split file stores the image, its split, its group and a perceptual hash. Leakage checks look for group overlap and pHash pairs across splits.
- **Manifests.** Every download script writes a `MANIFEST.csv` (path, size, SHA-256) and a download log, so the exact data behind each result can be checked.

### 3.2 Modelling: proven models first, measured against simpler baselines

Every model was compared against at least one simpler reference on the same split:

- **Detection:** YOLO11s compared to RF-DETR and to other resolutions. Training uses 3 seeds (42, 1337, 2026) and reports mean ± std. A resolution sweep and EigenCAM maps check that the model looks at players, not the score bug.
- **Tracking:** an IoU + Kalman tracker I wrote, ByteTrack, BoT-SORT, then SAM2.1 segmentation tracking with re-prompting every 50 frames. SAM2 had the best identity scores, but it is far too slow for full games, so production uses BoT-SORT with camera-motion compensation.
- **Teams:** I built and measured a deep baseline: SigLIP image embeddings reduced with UMAP, then clustered. It did not beat colour-histogram clustering (0.947 vs 0.987 on train), so the colour method shipped. It needs no labels, works on any kit and reached 0.993 track-level accuracy.
- **Jersey numbers:** I trained a ResNet-18 CNN with three heads (length, tens digit, units digit). It reached 0.764 exact match on 547 test crops. The vision-language model SmolVLM2 was more reliable on real broadcast crops, so it is the production reader, with a confidence threshold that trades read rate for accuracy.
- **Court homography:** keypoint detection followed by RANSAC, with a gate that rejects implausible fits. It was compared to a plain DLT fit, RANSAC without the gate, and an iterative refine, each run on 3 seeds.
- **Shots:** a ballistic (parabola) fit on the ball trajectory near the rim. Made or missed is cross-checked against the score change read from the screen.

![Ballistic arc fit on the ball track](charts/15_m6_ballistic_arc_fit.png)
![Court overlay on test frames](charts/12_m5_court_overlay_test.png)
![EigenCAM: what the detector looks at](charts/06_m1_eigencam_explainability.png)

### 3.3 Evaluation: honest numbers only

- The test set was read **once** per model. Trained models were run on 3 seeds, with bootstrap 95 % confidence intervals.
- **Robustness tests** are mandatory for detection, numbers and court. They cover Gaussian blur, motion blur, noise and JPEG compression, and give a degradation curve per corruption.
- **A locked end-to-end test** ran the whole pipeline on three games never used during development. Its numbers were frozen before any further tuning.
- **Every table is generated by a script** from JSON result files. No number is typed by hand.

![Detector robustness to blur, noise, JPEG](charts/05_m1_robustness_blur_noise_jpeg.png)
![Made / missed confusion matrix](charts/17_m6_made_missed_confusion.png)

### 3.4 Engineering and MLOps

- **Staged execution on 8 GB of VRAM.** Only one model is loaded at a time, and each stage writes its output to a cache keyed on its inputs and weights. Re-running a job only recomputes what changed.
- **Parallel CPU and GPU stages.** Tracking (CPU) runs in a separate process while the GPU computes the court and ball stages. The output tables match the serial run row for row. Call time fell from 343.7 s to 312.5 s on a 2-minute window.
- **Speed work with a strict rule:** only changes that leave the outputs identical are accepted. Compute time fell from 395.8 s to **226.7 s per minute of video** between locked tests v1 and v2. One speed-up, tracking at half resolution, was rejected because it degraded team assignment.
- **FastAPI async job API:** create a job, poll its status, fetch results and artefacts. A worker runs the staged pipeline, and the annotated video is served to the app.
- **Next.js web app:** film room uploads, an annotated clip player with three overlay styles (ellipses, boxes, SAM2 highlight), a live 2D radar, a game digest, model cards, and game, team and player pages.
- **Grounded LLM layer.** The coach report is generated from `intel.json` (the measured stats). The API key stays in the backend environment and is never logged or returned.
- **Testing and reproducibility:** 148 pytest tests and ruff. Seeds and YAML configs are fixed, data manifests carry hashes, and ADRs record every design decision with the alternative that was rejected.
- **Presentation:** a 2 min 46 s pitch film built in code with Remotion (React video), from real pipeline outputs and app captures.

![Pipeline compute time by stage](charts/18_m7_pipeline_speed_by_stage.png)

## 4. Results

All numbers come from the project's generated results page (`results/README.md`), built from the evaluation JSON files.

| Module | Task | Result | Evaluated on |
|---|---|---|---|
| M0 | Scene-cut detection (classical CV) | P 1.000 / R 0.983 / **F1 0.992** | 60 transitions (SportsMOT) |
| M0 | Court mask (Lab colour space) | mean **IoU 0.930** | 127 test images |
| M1 | Detection, 10 classes (YOLO11s) | **mAP@50:95 0.462 ± 0.016** (3 seeds), mAP@50 0.675 | 220 images, unseen arena |
| W1 | Player detection (YOLO11m-960) | precision **0.962** / recall **0.972** | SportsMOT val, 11,939 players |
| M2 | Tracking (BoT-SORT + camera motion comp.) | **HOTA 0.602**, IDF1 0.600, MOTA 0.952 | SportsMOT val, 15 sequences |
| M2 | Tracking (SAM2.1 + my re-prompting, research) | **HOTA 0.634**, IDF1 0.700, ID switches 1,152 → 222 | same |
| M3 | Team assignment | **0.993** track accuracy; 0.966 purity on 420 real NBA players | 300 labelled tracks |
| M4 | Jersey numbers, ResNet-18 digit head | **0.764 ± 0.017** exact match | 547 test crops |
| M4 | Jersey numbers, SmolVLM2 (production) | **0.990** accuracy when read, 0.599 read rate | 240 crops from our videos |
| M5 | Court position (keypoints + RANSAC homography) | median error **0.695 ft** (95 % CI 0.659–0.726), 100 % valid homographies | 127 test images, 3 games |
| M6 | Shot detection | P 0.717 / R 0.675 / **F1 0.695** | 120 hand-labelled shots, 28 clips |
| M6 | Made / missed | **accuracy 0.741**; "made" precision 0.960 | detected and matched shots |
| M7 | Full pipeline speed | **226.7 s compute per minute of video** (v1: 395.8 s) | locked test v2 |

**Limits, stated openly:**
- The pipeline is not real time: it runs about 3.8× slower than the video on a laptop GPU.
- Shot and possession test sets are small, and a single person labelled them.
- Jersey numbers are only readable on part of the frames (read rate above).
- Detection shows a measured accuracy drop between known and unseen arenas.

**What I would do next:**
- a dedicated ball-trajectory model (TrackNet-style heatmaps) to follow the ball through blur and occlusion;
- more labelled games for shots and possession;
- TensorRT / FP16 export of the detectors to bring the pipeline closer to real time.

## 5. Tech stack

- **Deep learning and CV:**
  - YOLO11 (detection, pose / keypoints), RF-DETR (compared), SAM2.1 (video segmentation);
  - SmolVLM2 (vision-language model for OCR), ResNet-18 (custom 3-head digit classifier), SigLIP (image embeddings, team baseline);
  - PyTorch, Ultralytics, OpenCV.
- **Classical CV:** colour spaces (HSV, Lab), CLAHE, Otsu thresholding, morphology, Sobel / Canny edges, Hough lines, ORB features, RANSAC, homography (DLT), Laplacian blur measure.
- **Tracking:** BoT-SORT, ByteTrack, Kalman filter, camera-motion compensation, Viterbi smoothing.
- **ML:** k-means clustering, UMAP (team embedding analysis), bootstrap confidence intervals, calibration.
- **LLM:** Groq API with `openai/gpt-oss-120b`, grounded generation from structured facts.
- **Data:** Roboflow (labelling and dataset versions), SportsMOT, custom HTML labelling tools with CSV export, NBA play-by-play (`nba_api`), Basketball-Reference rosters, pHash leakage checks, SHA-256 manifests.
- **Evaluation:** pycocotools (mAP), TrackEval (HOTA, IDF1, MOTA), custom tested scorers for teams, numbers, court error and shots, plus a robustness harness.
- **Engineering:** Python 3.11, FastAPI, a staged GPU pipeline with stage caching, multiprocessing, ffmpeg, pytest (148 tests), ruff.
- **Frontend and media:** Next.js, React, TypeScript, Tailwind, Playwright (screen capture), Remotion (programmatic video).

## 6. Gallery

### Videos

| File | What it shows |
|---|---|
| `videos/01_pitch_film_2min46.mp4` | The full project pitch film (2 min 46 s, 1280 px), made with Remotion from real outputs |
| `videos/02_full_pipeline_ellipses_radar.mp4` | NYK @ CHI: team-coloured ellipses, player names, live top-down radar with movement trails, possession and pass counters (30 s) |
| `videos/03_detection_tracking_boxes.mp4` | BKN @ BOS: detection and tracking boxes with IDs and names, radar below (28 s) |
| `videos/04_sam2_segmentation_masks.mp4` | GSW @ MIN: per-player SAM2 segmentation masks in team colours (20 s) |
| `videos/05_final_minute_shots_score.mp4` | MIA vs CHA final minute: shots, names and the score read from the screen (30 s) |
| `videos/06_held_out_game_unseen.mp4` | SAS @ DAL: the pipeline on a game held out from development (25 s) |
| `videos/07_web_app_hero_loop.mp4` | The web app's landing-page hero loop (25 s) |

### Screenshots

| Files | What they show |
|---|---|
| `screenshots/app_01…16_*.jpg` | The web app: landing, dashboard, film room, clip player in three overlay styles, **LLM AI coach report**, game digest, model cards, predictions, game / team / player pages, leaders, standings |
| `screenshots/demo_player_*.jpg` | Close crops of the clip player (video + radar) in each overlay style |
| `screenshots/full/*_full.jpg` | Full-length captures of the main app pages |
| `screenshots/label_01…09_*.jpg` | **The labelling tools I built and used:** shots, shot confirmation grid, possessions, team labels, foot points, ball clicks, jersey numbers |
| `screenshots/data_01…08_*.jpg` | Data: detection samples, Roboflow-corrected labels, team crops, jersey crops, court keypoints, ball examples, mined hard negatives, shot confirmation |
| `screenshots/pipeline_*.jpg` | Pipeline outputs: ellipses + radar, boxes, SAM2 highlight, radar frame, shot chart, player cards |
| `screenshots/runs/run_<game>_<style>.jpg` | **Pipeline runs on 13 games**, the same live-play moment in all three render styles: `ellipses` (team-coloured rings, names, speed), `boxes` (detection and tracking boxes with IDs), `player_colours` (one SAM2 colour mask per player). Each frame includes the top-down radar with movement trails and the possession / passes bar |
| `screenshots/runs/video_only/frame_*.jpg` | The same 39 frames cropped to the broadcast view only (1280×720), with no radar: good for hero images and thumbnails |
| `screenshots/uploads/upload_*.jpg` | **Runs on videos uploaded through the app** (MIL vs DET, BKN @ BOS, OKC @ CLE): the job output in each available style |
| `screenshots/cv_upload_and_clips/` | The CV workflow in the app: film room upload form (video, home / away teams and kit colours), the list of processed jobs, and clip pages section by section (video + radar, timeline, stats panels, LLM AI coach, scouting leaders in the film) |
| `screenshots/ui_platform/` | The rest of the platform, section by section: dashboard overview, game predictions (Elo win probabilities), **game preview** (upcoming game, win probability, scouting) and **game recap** (result, analysis, highlights), nightly digest of recaps, games, teams list and team page (rating history, roster), stat leaders, standings, model cards |
| `screenshots/site/` | The public marketing site: home (3D court animation), platform (stage-by-stage pipeline), technology (stack, metrics, API), solutions and company intros |

### Charts

| Files | What they show |
|---|---|
| `charts/00_system_pipeline.png` | System architecture |
| `charts/01–02` | M0 classical CV: HSV / Otsu court mask, Canny + Hough court lines |
| `charts/03–06, 20` | M1 detection: training curves, test confusion matrix, robustness, EigenCAM, resolution sweep |
| `charts/07–08` | M2 tracking: identity timelines, SAM2 masks |
| `charts/09, 21` | M3 teams: UMAP clusters, purity by version |
| `charts/10–11` | M4 numbers: Grad-CAM on digits, confusion matrix |
| `charts/12–14` | M5 court: overlay on test frames, error map, robustness |
| `charts/15–17` | M6 shots: ballistic arc fit, arc progression, made / missed confusion |
| `charts/18–19` | M7 pipeline: compute time per stage, identity linking curve |

*Broadcast frames are from NBA games and appear for academic demonstration only.*

## 7. Case study page copy (short version)

**Headline:** From a TV broadcast to player-tracking data, on one laptop GPU.

**Summary:** I built a computer-vision pipeline that turns an ordinary NBA broadcast into tracking data and game stats. It finds and follows every player, assigns teams, reads jersey numbers to name players, and maps them onto a top-down court with a median error of 0.7 ft. It also detects shots and whether they went in. The pipeline chains seven stages, from classical OpenCV to YOLO11, BoT-SORT, SAM2 and a vision-language model, on an 8 GB GPU. It is served through a FastAPI job API and a Next.js app, and an LLM coach writes reports grounded only in measured facts. I owned the full lifecycle:
- collecting 41 broadcast videos from 21 games;
- correcting 2,397 boxes in Roboflow and labelling shots, ball, foot points, teams and identities with HTML tools I built;
- training and comparing models on game-level splits with 3 seeds;
- a locked test on three unseen games.

**Key lessons:**
1. Split by game, not by frame: frame-level splits made every score look better than it was.
2. Use the right tool per stage. Colour-histogram clustering beat SigLIP embeddings for teams, and needed no labels.
3. The best research model is not always the production model. SAM2 tracked best, but BoT-SORT is the one that can process full games.
4. Ground the LLM in measured facts so it can only explain, never invent.
5. Speed-ups must leave outputs identical. One that hurt team accuracy was rejected.

---

*AI assistance (coding assistant) was used during development. The data collection, the hand labelling and the project decisions are my own work.*

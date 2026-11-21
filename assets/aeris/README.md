# AERIS: clinical AI for breathless patients

**Case study pack for the portfolio.** Everything a case-study page needs: copy, metrics, stack, process,
and an indexed gallery of screenshots and videos. All assets live next to this file.

> Research prototype built for a university *projet fédéré* (2026). Synthetic patients only. No model
> diagnoses anyone, every AI output is reviewed by a clinician, and no clinical or regulatory claim is made.

---

## 1. Page header

**Title:** AERIS
**One-liner:** Five AI models, one clinical record. A care platform that reads lung sounds, chest X-rays,
cardiac risk factors and hourly vital signs, then lets a grounded LLM explain them with sources. The
clinician makes every decision.

**Tags:** Deep learning · Audio transformers · Computer vision · Tabular ML · LLM / RAG · MLOps · Full stack

**Key numbers (hero strip)**

| Number | What it means |
|---|---|
| **5** | AI models in production-style workers (audio, vision, tabular, time series, LLM) |
| **0.876** | Lung-sound AUROC on an external hospital the model never saw (KAUH, Jordan) |
| **0.875** | Cardiac-risk AUROC on a locked test set, scored once |
| **0** | Fabricated AI outputs: failures and abstentions are shown as such |

**Role:** Lead engineer, ML and full stack.
**Timeline:** 2026, one semester.
**Videos:** promo film (2:32, with sound), platform walkthrough (5:16), lung-sound AI demo (4:47), silent AI teaser loop (0:20).

---

## 2. Card blurb (portfolio index)

> **AERIS** · Clinical AI platform. An Audio Spectrogram Transformer that hears wheezes, a DenseNet
> ensemble that reads chest X-rays with Grad-CAM, a calibrated cardiac-risk model, a LightGBM early-warning
> score on hourly vitals, and a citation-checked LLM assistant, all served as workers behind a Spring Boot
> and Next.js platform with four role-based portals.

---

## 3. The problem

A patient who arrives short of breath produces evidence in five places at once, and each one is easy to lose:

- **Lung sounds vanish after the visit.** A clinician hears crackles or wheezes through a stethoscope;
  nothing is recorded, nothing can be re-checked.
- **X-rays wait for a reader.** The film sits in a queue while the patient waits.
- **Cardiac risk hides in scattered numbers.** Age, blood pressure, cholesterol and an ECG are rarely
  weighed together at the bedside.
- **Deterioration shows up as a trend, not a value.** Hourly vital signs on a ward are logged, but the
  slow drift that comes before sepsis is easy to miss across shifts.
- **Patients leave without the story.** Notes are written in clinical shorthand, not for them.

AI can help with each of these, but only if it is honest about what it does not know. A model that
guesses on a silent recording, extrapolates on an impossible value, or invents a guideline citation is
worse than no model at all.

## 4. The solution

AERIS gathers every signal for an encounter into one record and adds an AI second opinion on each,
with three rules that shape the whole system:

1. **The clinician decides.** Every AI result arrives as *awaiting review*. The doctor accepts or
   overrides it; the original model output is stored immutably and never rewritten.
2. **No invented output.** When input is missing, out of range, too quiet or the worker is down, the
   platform says so (`ABSTAINED`, `NOT ANALYSABLE`, `FAILED`) instead of producing a number.
3. **The right people see the right thing.** Doctors, nurses, patients and admins have separate
   portals and permissions. Patients only see content a clinician has released, and never see a risk score.

### Architecture

```
 Browser (4 portals: doctor · nurse · patient · admin)
   │
   ▼
 Next.js 16 web app ── BFF route with an allow-list of API paths
   │
   ▼
 Spring Boot 4 API ── auth, roles, records, job queue, audit trail, immutable ai_result
   │        │
   │        └── MySQL 8.4 (Flyway, 22 additive migrations)
   │
   ├──▶ Lung-sound worker   FastAPI · AST ensemble          :8012
   ├──▶ Cardiac-risk worker FastAPI · logistic regression   :8013
   ├──▶ Chest X-ray worker  FastAPI · 3× DenseNet-121       :8014
   ├──▶ Deterioration worker FastAPI · LightGBM             :8015
   └──▶ LLM (gpt-oss-120b) grounded packet + citation check
```

Each worker runs on loopback with its own bearer token, verifies model files by SHA-256 before
serving, and returns a versioned result with confidence and quality flags. The API queues the job,
stores the raw output, and the UI shows it with its caveats.

---

## 5. The AI models

### M1 · Lung sounds: Audio Spectrogram Transformer

**Question:** in this recording, are there wheezes or crackles?

- **Data:** ICBHI 2017 respiratory database (920 recordings, 6,898 annotated breathing cycles), audited
  file by file with SHA-256 manifests and a patient-disjoint split. SPRSound (2,683 recordings) audited as a
  second source. External test: KAUH (Jordan, Littmann 3200 stethoscope), opened once.
- **Model:** Audio Spectrogram Transformer (AST, pretrained on AudioSet) fine-tuned on a 16 kHz, 8 s,
  128-bin Kaldi filterbank front end; compared against BEATs. Five-fold patient-grouped CV ensemble.
  In the platform, a full recording is cut into 2.5 s windows, scored, and the top-3 windows averaged.
- **Calibration:** expected calibration error reduced from 0.19 to 0.07.
- **The honest path there (11 phases):**
  - Transparent baselines (log-mel + SVM): macro-F1 0.33.
  - Compact CNN: 0.33. CNN-GRU with SpecAugment: 0.36.
  - SPRSound pretraining: **negative transfer** (0.14), documented and closed.
  - AST fine-tuning: CV ICBHI Score 0.592.
- **Results:**

| Test | Metric | Value |
|---|---|---|
| ICBHI official test (2,756 cycles, opened once) | ICBHI Score | **0.574** [0.511, 0.633] (Sp 0.649, Se 0.499) |
| KAUH external hospital | Any-abnormal AUROC | **0.876** [0.799, 0.937] |
| KAUH | Wheezes AUROC | **0.88** |
| KAUH | Crackles AUROC | 0.67 (weak, shown in the UI) |

- **Limits stated in the product:** weak on crackles; on the Littmann 3200 the model calls some normal
  cycles wheezes. The UI says "crackles cannot be ruled out" instead of "no crackles". A quality gate
  refuses silent, clipped or too-short audio with the reason.

### M2 · Cardiac risk: calibrated, explainable tabular model

**Question:** from routine values, what is the probability of coronary artery disease on angiography?

- **Data:** UCI Heart Disease, 918 patients from 4 hospitals (Cleveland, Budapest, Zurich/Basel,
  VA Long Beach), rebuilt from the official archive and hash-checked.
- **Model:** L2 logistic regression, chosen after beating or matching XGBoost (nested-tuned), CatBoost,
  HistGradientBoosting and an Explainable Boosting Machine on identical folds. Two variants: *clinic*
  (11 inputs) and *intake* (7 inputs), routed automatically.
- **Explanation:** an exact per-input contribution breakdown, not an approximation.
- **A shortcut found and removed:** v1 scored 0.890 in CV by learning which hospital left which field
  blank. v2 drops missing-value indicators; on complete records both score the same.

| Test | clinic | intake |
|---|---|---|
| Locked test AUROC (184 patients, scored once) | **0.875** [0.820, 0.922] | **0.837** [0.773, 0.891] |
| Leave-one-hospital-out AUROC | 0.833 | 0.819 |
| Calibration slope (locked test) | 0.95 | 0.96 |
| Sensitivity / specificity at 45 % | 0.88 / 0.73 | 0.84 / 0.73 |

- **Fairness audit (pre-registered):** sensitivity for women at 0.45 is 0.65 against 0.89 for men. The
  product shows this caveat on every result for a female patient.
- **Abstains** without age, sex or chest-pain type, or on out-of-range values. Thresholds 20 % / 45 % are
  labelled *pending clinical sign-off*.

### M3 · Chest X-ray: DenseNet ensemble with Grad-CAM

**Question:** which of five findings are likely on this frontal radiograph, and where did the model look?

- **Data:** NIH ChestX-ray14, 112,120 images from 30,805 patients, official patient-disjoint split.
- **Model:** ensemble of 3 DenseNet-121 (chest-X-ray-pretrained weights from torchxrayvision), 224 px, calibrated probabilities,
  validation-locked thresholds, image-quality flags, Grad-CAM heatmaps. About 1.2 s per image on CPU.
- **Results (official test, opened once):** macro AUROC **0.755** [0.745, 0.765]. Pneumothorax 0.805,
  edema 0.828, atelectasis 0.738, consolidation 0.727, pneumonia 0.676. The 0.80 target was **not met**,
  and the model page says so.
- **Shortcut risks investigated:** a metadata shortcut for edema; pneumothorax positives that already
  have a chest drain.

### M4 · Deterioration early warning: LightGBM on vital-sign trends

**Question:** from the last hours of vital signs, is this ward patient drifting towards sepsis?

- **Data:** PhysioNet / Computing in Cardiology Challenge 2019 (about 40,000 ICU stays from 2 hospitals);
  trained on hospital A, locked test on hospital B.
- **Model:** LightGBM on 127 trend features computed from the hourly vital signs,
  predicting sepsis onset within 6 hours, compared against a NEWS2-style rule baseline.
- **In the product:** nurses log vitals hourly on a ward board; the bedside view plots the vitals and
  the risk trend. The alarm sits at 5 %, labelled *pending clinical sign-off*.

### M5 · Grounded LLM assistant: citations that are checked, not trusted

**Question:** what does this patient's record say, and what should I check next?

- **Model:** `gpt-oss-120b` served through an OpenAI-compatible API (Groq).
- **Grounding:** the API builds a packet only from encounters the caller is authorised to see (vitals,
  notes, model results, approved guideline chunks). Every source gets an id `S1…Sn`.
- **Citation verification:** after generation, the server parses every `(S#)` marker, keeps only ids that
  exist in the packet, and strips and counts the rest (`unverifiedCitationsRemoved`). Answers are stored
  with model and prompt version.
- **Guardrails in the prompt and the code:** never invent values or citations, name missing data as
  missing, never diagnose. The patient assistant only sees content a clinician released.
- **Also used for:** pre-review encounter briefs, and drafts of clinical documents (letters, visit
  summaries) that the doctor edits and signs as PDF.
- **Guideline corpus:** admins register guideline documents, which are chunked and approved before the
  assistant may cite them.

---

## 6. Process

**ML: a protocol, not a leaderboard**
- One phase per step (source audit → EDA → preprocessing → baselines → models → error analysis →
  tuning → locked test → robustness → packaging), each with a report and a grade.
- **Locked test sets opened once**, after a closed list of candidates was pre-registered. Nothing tuned on test.
- Decision logs (`DECISIONS.md`) and model cards for every model; hash manifests for every data file.
- Failures kept on the record: negative transfer, the missing-value shortcut, the unmet X-ray target.
- CPU-first serving; GPU only for training.

**Platform: built like a product**
- Contract-first API (OpenAPI), 22 additive Flyway migrations, 73 API integration tests.
- Every AI result immutable, every action audited (28,000+ audit events in the demo data).
- Tested as a real user: signed in as each role in a browser and walked every flow.
- Code review of a teammate's ward-and-beds feature: found and fixed four issues before merge
  (nurse access that never expired, missing *pending sign-off* labels, an admission reason exposed in the
  patient view).

**Storytelling**
- A 2.5-minute promo film rendered frame by frame from code (HTML canvas + Playwright + ffmpeg), with a
  procedural soundtrack built around a real stethoscope recording, and visuals driven by the audio envelope.

---

## 7. Results

- **5 AI models** integrated end to end: upload → background job → versioned result → clinician review → audit.
- **External validation where it matters:** the lung-sound model holds AUROC 0.876 on a hospital and
  stethoscope it never trained on.
- **Calibrated and explainable** cardiac model with a published fairness gap instead of a hidden one.
- **4 portals, 40+ screens, 120+ API endpoints**, responsive down to a phone.
- **Demo hospital:** 153 active patients, 628 encounters, 730 appointments, 4,395 vital-sign readings,
  17 months of history, all synthetic.
- **Zero fabricated outputs:** every failure mode has a designed screen (abstained, not analysable,
  service unavailable).

## 8. What I learned

- **The test set is sacred.** Opening it once, after pre-registering candidates, is what makes 0.574 a
  number someone can trust.
- **Shortcuts hide in the data, not the model.** The best cardiac score came from learning which hospital
  skipped which field. Removing it lowered the score and made the model real.
- **Pretraining is not free.** More data from a different population (children's lung sounds) made the
  model worse.
- **An LLM's citations must be verified by code.** Asking the model to cite is not enough; the server checks.
- **Saying "I don't know" is a feature.** Abstention, quality gates and *pending sign-off* labels are
  designed screens, not error messages.

---

## 9. Tech stack

| Area | Tools |
|---|---|
| Deep learning | PyTorch, torchaudio, Hugging Face Transformers (Audio Spectrogram Transformer, BEATs), torchxrayvision DenseNet-121, Grad-CAM |
| Classical ML | scikit-learn, LightGBM, XGBoost, CatBoost, Explainable Boosting Machine |
| LLM | gpt-oss-120b via OpenAI-compatible API (Groq), grounded context packets, server-side citation verification |
| Audio | librosa, Kaldi-style log-mel filterbanks, SpecAugment, windowed inference, calibration |
| Data & evaluation | pandas, NumPy, Jupyter, bootstrap confidence intervals, patient-grouped CV, leave-one-site-out, calibration (ECE, slope) |
| Model serving | FastAPI, uvicorn, per-worker bearer tokens, SHA-256 model manifests, uv |
| Backend | Java 17, Spring Boot 4, Spring Security, JdbcTemplate, Flyway, MySQL 8.4, OpenAPI |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, BFF proxy |
| Testing | JUnit integration tests, pytest, Playwright |
| Media | HTML canvas, Playwright, ffmpeg, procedural audio (Python) |

---

## 10. Videos

| File | Length | What it shows |
|---|---|---|
| `videos/aeris-promo-film.mp4` | 2:32, with sound | The promo film: the problem, the platform, the five models, the numbers. Poster: `videos/aeris-promo-film-poster.jpg` |
| `videos/aeris-ai-teaser-loop.mp4` | 0:20, silent | The AI section of the film (X-ray, lung sounds, cardiac risk). Use as an autoplay hero loop. Poster: `videos/aeris-ai-teaser-loop-poster.jpg` |
| `videos/aeris-platform-walkthrough.mp4` | 5:16 | Captioned walkthrough of the doctor and patient portals. Poster: `videos/aeris-platform-walkthrough-poster.jpg` |
| `videos/aeris-lung-sound-ai-demo.mp4` | 4:47 | The lung-sound model end to end: upload, background job, result, quality gate, outage handling. Poster: `videos/aeris-lung-sound-ai-demo-poster.jpg` |

HTML for a hero loop:

```html
<video autoplay muted loop playsinline poster="assets/aeris/videos/aeris-ai-teaser-loop-poster.jpg">
  <source src="assets/aeris/videos/aeris-ai-teaser-loop.mp4" type="video/mp4">
</video>
```

---

## 11. Gallery

All screenshots are JPEG, from the running app on synthetic data. `gallery.json` lists every file with
its caption and size, ready to drive a lightbox.


### Overview sheets (6)

| Image | Caption |
|---|---|
| [`aeris-all-portals.jpg`](screenshots/00-overview/aeris-all-portals.jpg) | All four portals: 12 key screens on one sheet |
| [`aeris-clinician-sheet.jpg`](screenshots/00-overview/aeris-clinician-sheet.jpg) | Every clinician screen |
| [`aeris-patient-sheet.jpg`](screenshots/00-overview/aeris-patient-sheet.jpg) | Every patient screen |
| [`aeris-nurse-admin-sheet.jpg`](screenshots/00-overview/aeris-nurse-admin-sheet.jpg) | Nurse, admin and sign-in screens |
| [`aeris-phone-lineup.jpg`](screenshots/00-overview/aeris-phone-lineup.jpg) | Eight key screens on a phone |
| [`aeris-ai-loading-states.jpg`](screenshots/00-overview/aeris-ai-loading-states.jpg) | Loading states while each AI model runs |

### AI · Lung sounds (AST) (6)

| Image | Caption |
|---|---|
| [`lung-sounds-encounter.jpg`](screenshots/01-ai-lung-sounds/lung-sounds-encounter.jpg) | Lung-sound result in the encounter: per-breath crackles and wheezes probabilities, awaiting clinician review |
| [`lung-sound-model-card.jpg`](screenshots/01-ai-lung-sounds/lung-sound-model-card.jpg) | Lung-sound model page: data, external test, limits |
| [`recording-card-doctor.jpg`](screenshots/01-ai-lung-sounds/recording-card-doctor.jpg) | Doctor's recording card with the AST ensemble output |
| [`not-analysable-quality-gate.jpg`](screenshots/01-ai-lung-sounds/not-analysable-quality-gate.jpg) | Quality gate: a recording too poor to analyse is refused, not guessed |
| [`recording-card-nurse.jpg`](screenshots/01-ai-lung-sounds/recording-card-nurse.jpg) | Nurse view of the same recording (read-only) |
| [`lung-sound-running.jpg`](screenshots/01-ai-lung-sounds/lung-sound-running.jpg) | Loading state while the audio worker runs |

### AI · Cardiac risk (10)

| Image | Caption |
|---|---|
| [`cardiac-risk-encounter.jpg`](screenshots/02-ai-cardiac-risk/cardiac-risk-encounter.jpg) | Cardiac risk in the encounter: probability, thresholds pending clinical sign-off, per-input contributions |
| [`cardiac-risk-model-card.jpg`](screenshots/02-ai-cardiac-risk/cardiac-risk-model-card.jpg) | Cardiac-risk model page: locked test, leave-one-site-out, fairness audit |
| [`completed-clinic-variant.jpg`](screenshots/02-ai-cardiac-risk/completed-clinic-variant.jpg) | Completed run, clinic variant (11 inputs) |
| [`completed-intake-variant.jpg`](screenshots/02-ai-cardiac-risk/completed-intake-variant.jpg) | Completed run, intake variant (7 inputs) |
| [`abstained-missing-age.jpg`](screenshots/02-ai-cardiac-risk/abstained-missing-age.jpg) | The model abstains when a required input is missing |
| [`abstained-out-of-range.jpg`](screenshots/02-ai-cardiac-risk/abstained-out-of-range.jpg) | The model abstains on an out-of-range value instead of extrapolating |
| [`service-unavailable.jpg`](screenshots/02-ai-cardiac-risk/service-unavailable.jpg) | Worker down: the platform says so instead of inventing a result |
| [`run-history.jpg`](screenshots/02-ai-cardiac-risk/run-history.jpg) | Immutable run history with model version |
| [`nurse-read-only.jpg`](screenshots/02-ai-cardiac-risk/nurse-read-only.jpg) | Nurse sees the result read-only |
| [`cardiac-risk-panel.jpg`](screenshots/02-ai-cardiac-risk/cardiac-risk-panel.jpg) | Cardiac-risk panel |

### AI · Chest X-ray (DenseNet + Grad-CAM) (8)

| Image | Caption |
|---|---|
| [`xray-imaging-tab.jpg`](screenshots/03-ai-chest-xray/xray-imaging-tab.jpg) | Imaging tab: upload one frontal chest X-ray and run the model |
| [`xray-upload-checks.jpg`](screenshots/03-ai-chest-xray/xray-upload-checks.jpg) | Upload staged with view position and image-quality checks |
| [`xray-reading.jpg`](screenshots/03-ai-chest-xray/xray-reading.jpg) | Reading view with calibrated probabilities and thresholds |
| [`xray-focus.jpg`](screenshots/03-ai-chest-xray/xray-focus.jpg) | Focus mode on one finding |
| [`xray-focus-atelectasis.jpg`](screenshots/03-ai-chest-xray/xray-focus-atelectasis.jpg) | Atelectasis focus with heatmap |
| [`xray-model-page.jpg`](screenshots/03-ai-chest-xray/xray-model-page.jpg) | X-ray model page: locked-test macro AUROC 0.755, target not met, stated plainly |
| [`gradcam-pneumonia.jpg`](screenshots/03-ai-chest-xray/gradcam-pneumonia.jpg) | Grad-CAM heatmap for pneumonia over the radiograph |
| [`gradcam-atelectasis.jpg`](screenshots/03-ai-chest-xray/gradcam-atelectasis.jpg) | Grad-CAM heatmap for atelectasis over the radiograph |

### AI · Deterioration early warning (3)

| Image | Caption |
|---|---|
| [`deterioration-model-page.jpg`](screenshots/04-ai-deterioration/deterioration-model-page.jpg) | Deterioration model page: LightGBM on hourly vital-sign trends, sepsis within 6 h |
| [`bedside-risk-view.jpg`](screenshots/04-ai-deterioration/bedside-risk-view.jpg) | Bedside view: hourly vitals and risk trend, alarm threshold pending clinical sign-off |
| [`bedside-encounter.jpg`](screenshots/04-ai-deterioration/bedside-encounter.jpg) | Bedside panel inside the encounter |

### AI · Grounded LLM assistant (7)

| Image | Caption |
|---|---|
| [`clinical-assistant.jpg`](screenshots/05-ai-llm-assistant/clinical-assistant.jpg) | Grounded clinical assistant: answers only from the authorised record, every claim cited (S1, S2...) |
| [`assistant-answer.jpg`](screenshots/05-ai-llm-assistant/assistant-answer.jpg) | Assistant answer with verified citations |
| [`assistant-thinking.jpg`](screenshots/05-ai-llm-assistant/assistant-thinking.jpg) | Assistant while it answers |
| [`encounter-brief.jpg`](screenshots/05-ai-llm-assistant/encounter-brief.jpg) | AI encounter brief loading |
| [`patient-assistant.jpg`](screenshots/05-ai-llm-assistant/patient-assistant.jpg) | Patient assistant: released content only, no risk output |
| [`guideline-corpus.jpg`](screenshots/05-ai-llm-assistant/guideline-corpus.jpg) | Admin: guideline corpus the assistant cites |
| [`ai-models-registry.jpg`](screenshots/05-ai-llm-assistant/ai-models-registry.jpg) | AI models registry: every model, version and status |

### Clinician portal (10)

| Image | Caption |
|---|---|
| [`triage-queue.jpg`](screenshots/06-clinician/triage-queue.jpg) | Triage queue |
| [`queue-and-worklist.jpg`](screenshots/06-clinician/queue-and-worklist.jpg) | Queue and worklist |
| [`appointments.jpg`](screenshots/06-clinician/appointments.jpg) | Appointments |
| [`patients.jpg`](screenshots/06-clinician/patients.jpg) | Patient list |
| [`patient-chart.jpg`](screenshots/06-clinician/patient-chart.jpg) | Patient chart |
| [`encounter-overview.jpg`](screenshots/06-clinician/encounter-overview.jpg) | Encounter overview: every piece of evidence in one record |
| [`encounter-decisions.jpg`](screenshots/06-clinician/encounter-decisions.jpg) | Decisions: the clinician accepts or overrides each AI result; the original is kept |
| [`messages.jpg`](screenshots/06-clinician/messages.jpg) | Messages |
| [`availability.jpg`](screenshots/06-clinician/availability.jpg) | Availability |
| [`command-palette.jpg`](screenshots/06-clinician/command-palette.jpg) | Command palette |

### Nurse portal, wards and hourly vitals (8)

| Image | Caption |
|---|---|
| [`nurse-queue.jpg`](screenshots/07-nurse-and-wards/nurse-queue.jpg) | Nurse encounter queue |
| [`nurse-encounter.jpg`](screenshots/07-nurse-and-wards/nurse-encounter.jpg) | Nurse encounter: vitals and recordings |
| [`nurse-arrivals.jpg`](screenshots/07-nurse-and-wards/nurse-arrivals.jpg) | Arrivals and check-in |
| [`nurse-ward.jpg`](screenshots/07-nurse-and-wards/nurse-ward.jpg) | Ward board: beds, patients, hourly vitals due |
| [`shift-handoff.jpg`](screenshots/07-nurse-and-wards/shift-handoff.jpg) | Shift handoff |
| [`hourly-vitals-form.jpg`](screenshots/07-nurse-and-wards/hourly-vitals-form.jpg) | Hourly vitals entry |
| [`doctor-ward.jpg`](screenshots/07-nurse-and-wards/doctor-ward.jpg) | Doctor's ward view |
| [`admission.jpg`](screenshots/07-nurse-and-wards/admission.jpg) | Admission to a bed |

### Patient portal (9)

| Image | Caption |
|---|---|
| [`overview.jpg`](screenshots/08-patient/overview.jpg) | Patient home |
| [`appointments.jpg`](screenshots/08-patient/appointments.jpg) | Appointments |
| [`find-a-doctor.jpg`](screenshots/08-patient/find-a-doctor.jpg) | Find a doctor |
| [`doctor-profile.jpg`](screenshots/08-patient/doctor-profile.jpg) | Doctor profile and booking |
| [`records.jpg`](screenshots/08-patient/records.jpg) | Released records |
| [`health-log.jpg`](screenshots/08-patient/health-log.jpg) | Health log |
| [`messages.jpg`](screenshots/08-patient/messages.jpg) | Messages with the care team |
| [`symptom-guide.jpg`](screenshots/08-patient/symptom-guide.jpg) | Symptom guide |
| [`ai-in-my-care.jpg`](screenshots/08-patient/ai-in-my-care.jpg) | AI in my care: what the models do, in plain words |

### Admin and sign-in (5)

| Image | Caption |
|---|---|
| [`overview.jpg`](screenshots/09-admin/overview.jpg) | Admin overview |
| [`models-and-users.jpg`](screenshots/09-admin/models-and-users.jpg) | Models and users |
| [`facility-layout.jpg`](screenshots/09-admin/facility-layout.jpg) | Facility layout: units, rooms, beds, nurse coverage |
| [`sign-in.jpg`](screenshots/09-admin/sign-in.jpg) | Sign in |
| [`sign-up.jpg`](screenshots/09-admin/sign-up.jpg) | Sign up |

### Phone (8)

| Image | Caption |
|---|---|
| [`doctor-encounter.jpg`](screenshots/10-phone/doctor-encounter.jpg) | Encounter on a phone |
| [`doctor-lung-sounds.jpg`](screenshots/10-phone/doctor-lung-sounds.jpg) | Lung sounds on a phone |
| [`doctor-cardiac-risk.jpg`](screenshots/10-phone/doctor-cardiac-risk.jpg) | Cardiac risk on a phone |
| [`doctor-assistant.jpg`](screenshots/10-phone/doctor-assistant.jpg) | Assistant on a phone |
| [`doctor-queue.jpg`](screenshots/10-phone/doctor-queue.jpg) | Triage queue on a phone |
| [`patient-home.jpg`](screenshots/10-phone/patient-home.jpg) | Patient home on a phone |
| [`patient-assistant.jpg`](screenshots/10-phone/patient-assistant.jpg) | Patient assistant on a phone |
| [`nurse-encounter.jpg`](screenshots/10-phone/nurse-encounter.jpg) | Nurse encounter on a phone |

**Suggested hero image:** `videos/aeris-promo-film-poster.jpg`. **Suggested gallery picks (8):** `screenshots/00-overview/aeris-all-portals.jpg`, `01-ai-lung-sounds/lung-sounds-encounter.jpg`, `02-ai-cardiac-risk/cardiac-risk-encounter.jpg`, `03-ai-chest-xray/xray-reading.jpg`, `03-ai-chest-xray/gradcam-pneumonia.jpg`, `04-ai-deterioration/bedside-risk-view.jpg`, `05-ai-llm-assistant/assistant-answer.jpg`, `00-overview/aeris-phone-lineup.jpg`.


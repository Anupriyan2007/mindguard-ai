# MindGuard AI

## Current State
- Full-stack wellness app with Motoko backend and React frontend.
- Existing stress detection methods: text journal (keyword analysis) and PHQ-9/GAD-7 questionnaires.
- Dashboard, mood tracker, breathing exercises, weekly report, and settings pages.
- Backend stores stress records with textScore, questionnaireScore, combinedScore per user.

## Requested Changes (Diff)

### Add
- **Camera-based stress detection**: Live webcam feed that uses facial expression analysis (brow furrow, jaw tension, eye strain indicators via browser heuristics and color/motion analysis) to estimate stress. Uses `getUserMedia` API. Runs client-side frame analysis in real-time.
- **Speech-based stress detection**: Browser Web Speech API (`SpeechRecognition`) to capture spoken words, then runs through the same keyword stress analysis engine already used for text. Shows live transcript while listening.
- **Multi-modal Stress Check page**: Replaces or extends `StressCheck.tsx` to present three tabs: Text, Speech, and Camera. Each tab produces a stress score. A combined multi-modal score is displayed when multiple inputs are used.
- **New backend field**: Add `cameraScore` and `speechScore` fields to StressRecord so all modalities are persisted.
- **Visual feedback**: Real-time animated face/audio level indicators during camera/speech analysis.

### Modify
- `StressCheck.tsx`: Refactor to a tabbed interface (Text | Speech | Camera).
- `App.tsx`: Update `handleTextScoreSaved` to accept multi-modal score object.
- Backend `addStressRecord`: Accept optional cameraScore and speechScore fields.
- Backend `StressRecord` type: Add optional `cameraScore` and `speechScore` Nat fields.

### Remove
- Nothing removed; text analysis preserved as-is.

## Implementation Plan
1. Update Motoko backend: add `cameraScore` and `speechScore` optional fields to `StressRecord`, update `addStressRecord` to accept them.
2. Create `src/frontend/src/hooks/useSpeechRecognition.ts` - Web Speech API hook with transcript, listening state, and browser support detection.
3. Create `src/frontend/src/hooks/useCameraStress.ts` - webcam hook using camera component, real-time frame capture, and heuristic pixel-level stress analysis (brow region redness/tension proxy using canvas pixel analysis).
4. Create `src/frontend/src/pages/SpeechStressTab.tsx` - speech tab UI with waveform animation, live transcript display, and analyze button.
5. Create `src/frontend/src/pages/CameraStressTab.tsx` - camera tab UI with live video preview, face overlay, capture/analyze button.
6. Refactor `StressCheck.tsx` into tabbed layout: Text / Speech / Camera tabs, unified save that combines all active scores.
7. Update `App.tsx` to pass new multi-modal scores to backend.

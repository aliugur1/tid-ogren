# Animation instead of video: findings (branch exp/animated-character)

## Decision
No AI-generated sign videos. Video models invent handshapes and movement; a learner would memorise a wrong sign and nobody could tell. Same for hand-keyframed signs without an expert: a TİD sign is handshape + location + movement + non-manual markers, and getting any of them wrong changes the meaning.

## Recommended pipeline
1. Record a real TİD instructor once per sign (phone, plain background, hands in frame).
2. Extract 21 hand landmarks per frame with MediaPipe Hand Landmarker (offline, script).
3. `fromLandmarks(frames, fps)` (src/lib/pose.ts) -> `PoseClip` JSON in `public/poses/`.
4. Sign gets `"animation": "/poses/<id>.json"` in content/signs.json; `SignVideo` renders `SignAnimation` automatically when there is no `video`.
5. The instructor reviews the rendered result; only then `verified: true`.

Why this is better than raw video: our own character (no face/copyright issue), free slow motion, tiny files (~8 KB per clip), works offline.

## What exists
- `src/lib/pose.ts`: `samplePose` (interpolation, loop, speed), `fromLandmarks`.
- `src/components/SignAnimation.tsx`: SVG hand skeleton in brand colour, replay, slow 0.5x, reduced-motion respected, error state.
- `scripts/make-sample-poses.mjs`: writes a SYNTHETIC wave (`public/poses/sample-wave.json`). It is not a real sign, is shown only on `/dev/components`, and is labelled "ÖRNEK".
- Mascot moods (`happy | sad | cheer`), cheer on a flawless lesson.
- Prod content mode accepts `verified && (video || animation)`.

## Limits and open questions
- Skeleton only shows the hands. Many signs need face/body (location, mouth, eyebrows); needs MediaPipe Holistic landmarks and a richer renderer, or keep video for those.
- 2D only (z dropped): depth movements (towards/away from the body) look flat.
- Consent and rights for the instructor's recording must be settled before extracting anything.

## Cartoon hand and sample clips (branch feat/cartoon-hand)
- `SignAnimation` draws a filled, outlined cartoon hand with nails and a cuff that follows the wrist, driven by the same 21 landmarks.
- `node scripts/make-sample-poses.mjs` writes one clip per sign in `content/signs.json` (`public/poses/<id>.json`), each with its own handshape (fist, point, peace, horns, ...) and movement, and sets `animation` on the sign.
- These clips are INVENTED. They do not match real TİD signs, every sign stays `verified: false`, the UI labels them "ÖRNEK" and production mode drops them. Replace them clip by clip with MediaPipe output from an instructor recording.

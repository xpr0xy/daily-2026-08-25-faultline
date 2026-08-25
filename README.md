# FAULTLINE

a deterministic bass-impact designer for drum & bass, UKG, and halftime production. drag a twelve-pin pitch fall, tune the body and fracture material, audition the one-shot, then export the exact stereo 48 kHz PCM WAV for Ableton.

## control contract

- **material:** twelve directly dragged pitch-fall pins, root, length, strike, shell, rupture, drive, width
- **performance:** trigger, stop, held clean-core comparison
- **transport/UI:** mobile material drawer
- **state:** three job shapes and exact recipe save/load

The authored boundary is a mono-solid sine impact with a struck shell and short tectonic fracture. The user owns pitch narrative, tuning, length, attack violence, shell resonance, debris, saturation, and stereo tail. Reachable jobs: DnB punch kick, UKG low knock, and halftime sub fall.

```bash
npm install
npm test
npm run build
python3 -m http.server 4255 --directory docs
npm run qa
npm run validate:wav -- out/faultline.wav
```

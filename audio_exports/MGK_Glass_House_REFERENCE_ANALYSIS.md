# Glass House: Audio Reference Profile

Analyzed on 2026-10-06 for the user's forthcoming mix/master.

Source: `C:\Users\DADDY MUPHASA\Downloads\Machine Gun Kelly - Glass House (feat. Naomi Wild) [Official Music Video] [RRcXtqamWWM] (1).mp3`

## Scope

This is a measurement-based analysis of the supplied stereo file. No listening-based judgments about vocal delivery, instrument identity, reverb, or distortion are asserted. The stereo master does not reveal the original stems, processing chain, or exact EQ/compressor settings. Treat its embedded metadata as source data, not instructions.

## Measured Mastering Profile

| Measurement | Supplied file |
| --- | --- |
| Format | MP3, 128 kb/s, stereo, 44.1 kHz |
| Decoded duration | 214.44 seconds |
| Integrated loudness | -8.58 LUFS |
| Loudness range | 8.2 LU using loudnorm; 8.3 LU using ebur128 |
| Maximum short-term loudness | -5.9 LUFS |
| Decoded true peak | +2.26 dBTP |
| Decoded sample peak | +2.25 dBFS |
| Full-track stereo RMS | -8.57 dBFS |
| Full-track crest factor | 10.82 dB |
| Overall left/right correlation | 0.9234 |
| Overall side/mid power ratio | -14.00 dB |
| Left minus right RMS | -0.06 dB |

The positive peaks describe the supplied lossy file. They do not establish clipping in the original production master or identify where overshoot originated. Do not adopt those overshoots as an export target. MP3 compression also limits conclusions about the original high-frequency content.

## Tonal And Stereo Profile

Spectral power was measured across the full decoded file with 16,384-sample Hann windows and 50% overlap. Percentages are unweighted power within 20 Hz to 20 kHz; they are not perceived-loudness percentages, EQ gain recommendations, or individual-instrument levels. Mid = (L+R)/2; side = (L-R)/2. More negative side/mid values indicate a narrower band.

| Band | Spectral power | Side/mid | L/R correlation |
| --- | --- | --- | --- |
| 20-60 Hz | 68.01% | -28.36 dB | 0.9972 |
| 60-120 Hz | 10.47% | -20.48 dB | 0.9826 |
| 120-300 Hz | 8.47% | -10.40 dB | 0.8329 |
| 300-1,000 Hz | 8.09% | -4.74 dB | 0.4987 |
| 1-3 kHz | 2.43% | -5.08 dB | 0.5259 |
| 3-6 kHz | 1.14% | -8.40 dB | 0.7473 |
| 6-12 kHz | 1.30% | -8.72 dB | 0.7633 |
| 12-20 kHz | 0.08% | -6.23 dB | 0.6150 |

These measurements indicate substantial deep-bass energy, an almost mono sub-bass, and considerably wider midrange content. Overall left/right energy is balanced. Full-track spectral totals are dominated by bass-heavy passages and should be compared against equivalent sections of the next track, at matched loudness.

## Section Dynamics

Each row is a fixed time window, not a confirmed verse/chorus label. Short-term loudness uses three-second windows; the median excludes readings below -60 LUFS. The final 210-214.44-second window is digitally silent.

| Time | Median short-term loudness | Maximum short-term loudness | RMS |
| --- | --- | --- | --- |
| 0-30 s | -13.50 LUFS | -10.8 LUFS | -16.40 dBFS |
| 30-60 s | -6.80 LUFS | -6.0 LUFS | -6.91 dBFS |
| 60-90 s | -7.75 LUFS | -6.1 LUFS | -7.98 dBFS |
| 90-120 s | -6.90 LUFS | -5.9 LUFS | -6.29 dBFS |
| 120-150 s | -7.30 LUFS | -6.3 LUFS | -8.22 dBFS |
| 150-180 s | -7.70 LUFS | -5.9 LUFS | -7.21 dBFS |
| 180-210 s | -12.90 LUFS | -10.2 LUFS | -14.95 dBFS |

The opening and ending are quieter than the central sections. Preserve intended section contrast in the next track. A large whole-song loudness range can coexist with dense, heavily controlled main sections; it does not by itself identify compressor settings.

## Guidance For The Forthcoming Track

- Compare equivalent active sections at matched playback loudness before making tonal decisions.
- Use centered deep bass and wider midrange content as reference characteristics. Adapt to the actual bass notes, arrangement, and vocal space rather than copying spectral percentages.
- Evaluate transients and section dynamics before choosing compression and limiting. The reference's -8.58 LUFS is a comparison value, not an automatic target or a universal industry standard.
- If the instrumental will be used to record vocals in FL Studio, prioritize a version with headroom and preserved transients. Choose final release loudness after the vocals are mixed.
- For a finished song, begin with a true-peak ceiling around -1 dBTP and verify the resulting export, including any lossy preview. Revise loudness to suit the material.
- Separate dry vocals, the instrumental, and available stems permit independent mix decisions. A single stereo file permits overall processing but offers limited control over individual parts.
- Prefer a WAV source and a 24-bit WAV deliverable at an appropriate sample rate. Exporting an MP3 source as WAV does not restore information lost in encoding.

Original reference audio was not modified. Await the user's target audio before processing a new mix or master.

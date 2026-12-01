#!/usr/bin/env python3
# Generate SRT subtitles from cues.json
# Usage: python srt.py cues.json subtitles.srt

import json
import sys

def format_time(seconds):
    """Convert seconds to SRT time format HH:MM:SS,mmm"""
    hours = int(seconds // 3600)
    minutes = int((seconds % 3600) // 60)
    secs = int(seconds % 60)
    millis = int((seconds - int(seconds)) * 1000)
    return f"{hours:02d}:{minutes:02d}:{secs:02d},{millis:03d}"

def main():
    if len(sys.argv) < 3:
        print("Usage: python srt.py cues.json output.srt")
        sys.exit(1)

    cues_file = sys.argv[1]
    output_file = sys.argv[2]

    with open(cues_file, 'r', encoding='utf-8') as f:
        cues = json.load(f)

    with open(output_file, 'w', encoding='utf-8') as f:
        for i, cue in enumerate(cues, 1):
            t0 = cue['t0']
            t1 = cue['t1']
            text = cue['text']
            f.write(f"{i}\n")
            f.write(f"{format_time(t0)} --> {format_time(t1)}\n")
            f.write(f"{text}\n\n")

    print(f"Wrote {len(cues)} subtitles to {output_file}")

if __name__ == "__main__":
    main()
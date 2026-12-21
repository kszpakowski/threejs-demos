"""Decode a short reference sequence without overwriting an earlier study."""
import argparse
import json
from pathlib import Path
import shutil
import subprocess
import tempfile


def extract(source, target):
    source = source.resolve(strict=True)
    if target.exists() or target.is_symlink():
        raise FileExistsError(f"Choose a fresh output directory: {target}")
    for tool in ("ffprobe", "ffmpeg"):
        if not shutil.which(tool):
            raise RuntimeError(f"Missing executable: {tool}")
    metadata = json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
        "stream=codec_name,width,height:frame=best_effort_timestamp_time,pts_time,duration_time,pkt_duration_time",
        "-of", "json", str(source),
    ]))
    frames = metadata.get("frames", [])
    if not frames:
        raise ValueError("No decodable frames")
    target.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=target.parent) as tmp:
        stage = Path(tmp) / "frames"
        stage.mkdir()
        subprocess.run([
            "ffmpeg", "-nostdin", "-v", "error", "-xerror", "-n", "-i", str(source),
            "-map", "0:v:0", "-fps_mode", "passthrough", "-start_number", "1",
            "-pix_fmt", "rgba", str(stage / "frame-%06d.png"),
        ], check=True)
        files = sorted(stage.glob("frame-*.png"))
        if len(files) != len(frames):
            raise ValueError(f"Expected {len(frames)} frames, got {len(files)}")
        records = []
        for i, (file, frame) in enumerate(zip(files, frames), 1):
            records.append(dict(index=i, file=file.name,
                                time_s=frame.get("best_effort_timestamp_time", frame.get("pts_time")),
                                duration_s=frame.get("duration_time", frame.get("pkt_duration_time"))))
        result = dict(source=source.name, stream=metadata["streams"][0],
                      frame_count=len(records), frames=records)
        (stage / "manifest.json").write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
        stage.rename(target)
    return len(records)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    try:
        count = extract(args.source, args.output)
    except (OSError, ValueError, RuntimeError, subprocess.CalledProcessError) as error:
        parser.error(str(error))
    print(f"Decoded {count} frames into {args.output}")

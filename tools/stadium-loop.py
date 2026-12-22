"""Make a seamless muted H.264 loop from a five-second stadium master."""
import subprocess
import sys
from pathlib import Path

source, destination = map(Path, sys.argv[1:])
if destination.exists():
    raise SystemExit("Choose a new output path to avoid replacing an existing asset.")
# Start 12 frames in. Dissolve the last 12 frames into the first 12.
graph = (
    "[0:v]fps=24,scale=1280:720:force_original_aspect_ratio=increase,"
    "crop=1280:720,setsar=1,format=yuv420p,split=2[lead][rest];"
    "[lead]trim=end_frame=12,setpts=PTS-STARTPTS,fps=24[head];"
    "[rest]trim=start_frame=12:end_frame=120,setpts=PTS-STARTPTS,fps=24[body];"
    "[body][head]xfade=transition=fade:duration=0.5:offset=4,format=yuv420p[out]"
)
subprocess.run([
    "ffmpeg", "-loglevel", "error", "-n", "-i", str(source),
    "-filter_complex_threads", "1", "-filter_complex", graph, "-map", "[out]",
    "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "21",
    "-maxrate", "3500k", "-bufsize", "3500k", "-movflags", "+faststart",
    str(destination)
], check=True)
frames = subprocess.check_output([
    "ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
    "stream=nb_frames", "-of", "csv=p=0", str(destination)
])
if int(frames) != 108:
    raise SystemExit("Expected 108 frames. Review input duration before publishing.")
print(destination, destination.stat().st_size, "bytes")

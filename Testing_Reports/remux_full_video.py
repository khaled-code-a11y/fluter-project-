import os
import subprocess
import imageio_ffmpeg
import av

webm_path = r"C:\Users\Khaled\OneDrive\Desktop\fluter\Testing_Reports\temp_master_recordings\page@f76a94452342f09b906be9d6ff224d45.webm"
output_mp4 = r"C:\Users\Khaled\OneDrive\Desktop\fluter\Testing_Reports\SAYH_V164_MASTER_SCENARIO_TEST.mp4"
chime_wav = r"C:\Users\Khaled\OneDrive\Desktop\fluter\audio\sayh_booking_chime.wav"
alert_wav = r"C:\Users\Khaled\OneDrive\Desktop\fluter\audio\sayh_offers_elegant_alert_short_v6.wav"

c = av.open(webm_path)
video_duration = float(c.duration) / av.time_base
print(f"Raw video duration: {video_duration:.2f} seconds")

# Chime timestamps from execution:
# Chime 1: Ticket #19 call at ~53.5s
# Chime 2: Partner approval at ~108.0s
# Chime 3: City launch at ~126.5s
audio_events = [
    (53.5, chime_wav),
    (108.0, alert_wav),
    (126.5, chime_wav)
]

ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()

# We provide a silent audio source with duration equal to video_duration
# and mix the delayed audio events onto it.
inputs = [
    "-i", webm_path,
    "-f", "lavfi", "-t", str(video_duration), "-i", "anullsrc=channel_layout=stereo:sample_rate=44100"
]

filter_parts = []
for idx, (ts_sec, wav_path) in enumerate(audio_events):
    inputs.extend(["-i", wav_path])
    delay_ms = int(ts_sec * 1000)
    filter_parts.append(f"[{idx+2}:a]adelay={delay_ms}|{delay_ms}[a{idx+1}]")

# Mix all audio: silent base [1:a] + chimes
all_inputs = "[1:a]" + "".join([f"[a{i+1}]" for i in range(len(audio_events))])
filter_complex = f"{';'.join(filter_parts)};{all_inputs}amix=inputs={len(audio_events)+1}:duration=first:dropout_transition=0[aout]"

cmd = [
    ffmpeg_exe, "-y",
    *inputs,
    "-filter_complex", filter_complex,
    "-map", "0:v", "-map", "[aout]",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "fast", "-crf", "19",
    "-c:a", "aac", "-b:a", "192k",
    output_mp4
]

print("Running FFmpeg remuxing...")
res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
if res.returncode != 0:
    print("Error:", res.stderr)
else:
    c_out = av.open(output_mp4)
    out_duration = float(c_out.duration) / av.time_base
    print(f"Success! Output duration: {out_duration:.2f} seconds ({out_duration/60:.2f} minutes)")
    print(f"File size: {os.path.getsize(output_mp4)/(1024*1024):.2f} MB")

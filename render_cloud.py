import json, os, subprocess

with open('guion.json', 'r') as f:
    DATA = json.load(f)
    
ESCENAS = DATA["escenas"]

print("Generando audios TTS...")
scenes_props = []
for i, esc in enumerate(ESCENAS):
    subprocess.run(["edge-tts", "--voice", "es-CO-SalomeNeural", "--rate", "+5%", "--text", esc["texto"], "--write-media", f"a_{i}.mp3"])
    subprocess.run(["ffmpeg", "-y", "-i", f"a_{i}.mp3", "-af", "apad=whole_dur=6.0", f"a_pad_{i}.mp3"])
    os.replace(f"a_pad_{i}.mp3", f"a_{i}.mp3")
    
    scenes_props.append({"text": esc["texto"], "duration": 6})

print("Concatenando audios y aplicando Loudnorm (-14 LUFS)...")
with open("concat_audio.txt", "w") as f:
    for i in range(len(ESCENAS)):
        f.write(f"file 'a_{i}.mp3'\n")
        
subprocess.run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", "concat_audio.txt", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "44100", "voice_master.wav"])

print("Generando silencio para música de fondo...")
subprocess.run(["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", "-t", "120", "music.wav"])

print("Generando props para Remotion...")
with open("props.json", "w") as f:
    json.dump({"scenes": scenes_props, "audio": "voice_master.wav", "music": "music.wav"}, f)

print("Renderizando con Remotion (Código Puro)...")
subprocess.run(["npm", "install"], check=True)
os.makedirs("public", exist_ok=True)
subprocess.run("cp voice_master.wav music.wav public/", shell=True)

subprocess.run(["npx", "remotion", "render", "src/index.ts", "TechUcronia", "video_final.mp4", "--props=props.json", "--public-dir=public"], check=True)
print("¡Video Listo!")

import json, os, subprocess, requests, urllib.parse

with open('guion.json', 'r') as f:
    DATA = json.load(f)
    
ESCENAS = DATA["escenas"]
api_key = DATA.get("api_key", "")
headers = {'Authorization': f'Bearer {api_key}'}

print("Descargando assets...")
scenes_props = []
for i, esc in enumerate(ESCENAS):
    # Audio
    subprocess.run(["edge-tts", "--voice", "es-CO-SalomeNeural", "--rate", "+5%", "--text", esc["texto"], "--write-media", f"a_{i}.mp3"])
    subprocess.run(["ffmpeg", "-y", "-i", f"a_{i}.mp3", "-af", "apad=whole_dur=6.0", f"a_pad_{i}.mp3"])
    os.replace(f"a_pad_{i}.mp3", f"a_{i}.mp3")
    
    # Imagen
    url = f"https://gen.pollinations.ai/image/{urllib.parse.quote(esc['prompt'])}?width=1080&height=1920&nologo=true&model=flux"
    r = requests.get(url, headers=headers)
    with open(f"i_{i}.jpg", "wb") as f: f.write(r.content)
    
    scenes_props.append({"text": esc["texto"], "image": f"i_{i}.jpg", "duration": 6})

print("Concatenando audios y aplicando Loudnorm (-14 LUFS)...")
# Concatenar todos los audios
with open("concat_audio.txt", "w") as f:
    for i in range(len(ESCENAS)):
        f.write(f"file 'a_{i}.mp3'\n")
        
# Unir audios y aplicar Loudnorm (Estándar TikTok/YouTube)
subprocess.run([
    "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", "concat_audio.txt",
    "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "44100", "voice_master.wav"
])

print("Generando música...")
import mido
from mido import MidiFile, MidiTrack, Message, MetaMessage, bpm2tempo
mid = MidiFile(ticks_per_beat=480)
track = MidiTrack()
mid.tracks.append(track)
track.append(MetaMessage('set_tempo', tempo=bpm2tempo(85), time=0))
track.append(Message('program_change', program=80, time=0))
for _ in range(60): 
    for nota in [57, 60, 64]:
        track.append(Message('note_on', note=nota, velocity=40, time=0))
    track.append(Message('note_off', note=57, velocity=0, time=1920))
    for nota in [60, 64]:
        track.append(Message('note_off', note=nota, velocity=0, time=0))
track.append(MetaMessage('end_of_track', time=0))
mid.save('m.mid')
subprocess.run(["fluidsynth", "-ni", "-F", "music.wav", "-r", "44100", "-g", "0.3", "res/soundfont.sf2", "m.mid"])

print("Generando props para Remotion...")
with open("props.json", "w") as f:
    json.dump({"scenes": scenes_props, "audio": "voice_master.wav", "music": "music.wav"}, f)

print("Renderizando con Remotion...")
# Instalar dependencias y renderizar
subprocess.run(["npm", "install"], check=True)
# Copiar assets a la carpeta public para staticFile
os.makedirs("public", exist_ok=True)
subprocess.run("cp voice_master.wav music.wav i_*.jpg public/", shell=True)

subprocess.run([
    "npx", "remotion", "render", "src/index.ts", "TechUcronia", 
    "video_final.mp4", "--props=props.json"
], check=True)

print("¡Video Listo!")

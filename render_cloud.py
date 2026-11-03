import json, os, subprocess, requests

with open('guion.json', 'r') as f:
    DATA = json.load(f)
    
ESCENAS = DATA["escenas"]
# Puedes configurar tu API Key de ElevenLabs como variable o dejarla integrada
ELEVENLABS_API_KEY = os.environ.get("ELEVENLABS_API_KEY", "tu_api_key_de_elevenlabs_aqui")
VOICE_ID = "EXAVITQu4vr4xnSDxMaL" # Voice ID de ejemplo (Rachel o puedes usar el que prefieras)

print("🎙️ Generando locuciones hiperrealistas con ElevenLabs...")
scenes_props = []

for i, esc in enumerate(ESCENAS):
    audio_path = f"a_{i}.mp3"
    
    if ELEVENLABS_API_KEY and ELEVENLABS_API_KEY != "tu_api_key_de_elevenlabs_aqui":
        url = f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}"
        headers = {
            "Accept": "audio/mpeg",
            "Content-Type": "application/json",
            "xi-api-key": ELEVENLABS_API_KEY
        }
        payload = {
            "text": esc["texto"],
            "model_id": "eleven_multilingual_v2",
            "voice_settings": {
                "stability": 0.45,         # Mayor expresividad y dinamismo emocional
                "similarity_boost": 0.80,
                "style": 0.20,             # Exageración de estilo para enganchar en TikTok
                "use_speaker_boost": True
            }
        }
        response = requests.post(url, json=payload, headers=headers)
        if response.status_code == 200:
            with open(audio_path, "wb") as f:
                f.write(response.content)
        else:
            print(f"⚠️ Error en ElevenLabs ({response.status_code}), usando respaldo edge-tts...")
            subprocess.run(["edge-tts", "--voice", "es-CO-SalomeNeural", "--rate", "+5%", "--text", esc["texto"], "--write-media", audio_path])
    else:
        # Respaldo a edge-tts si no se ha configurado la key todavía
        subprocess.run(["edge-tts", "--voice", "es-CO-SalomeNeural", "--rate", "+5%", "--text", esc["texto"], "--write-media", audio_path])

    # Aplicar padding estricto por escena (6 segundos)
    subprocess.run(["ffmpeg", "-y", "-i", audio_path, "-af", "apad=whole_dur=6.0", f"a_pad_{i}.mp3"])
    os.replace(f"a_pad_{i}.mp3", audio_path)
    
    scenes_props.append({"text": esc["texto"], "duration": 6})

print("🎛️ Concatenando audios y aplicando Loudnorm (-14 LUFS)...")
with open("concat_audio.txt", "w") as f:
    for i in range(len(ESCENAS)):
        f.write(f"file 'a_{i}.mp3'\n")
        
subprocess.run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", "concat_audio.txt", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "44100", "voice_master.wav"])

print("🎵 Generando atmósfera de audio...")
subprocess.run(["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", "-t", "120", "music.wav"])

print("📦 Empaquetando props para Remotion...")
with open("props.json", "w") as f:
    json.dump({"scenes": scenes_props, "audio": "voice_master.wav", "music": "music.wav"}, f)

print("🎬 Renderizando video final en la nube con Remotion...")
subprocess.run(["npm", "install"], check=True)
os.makedirs("public", exist_ok=True)
subprocess.run("cp voice_master.wav music.wav public/", shell=True)

subprocess.run(["npx", "remotion", "render", "src/index.ts", "TechUcronia", "video_final.mp4", "--props=props.json", "--public-dir=public"], check=True)
print("¡Video Maestro Listo!")

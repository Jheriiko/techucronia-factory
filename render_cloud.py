import json, os, subprocess, requests, urllib.parse, glob

# 1. CARGAR DATOS
with open('guion.json', 'r') as f:
    DATA = json.load(f)
    
ESCENAS = DATA["escenas"]
api_key = DATA.get("api_key", "")
NOMBRE = "video_final"
TOTAL_ESCENAS = len(ESCENAS)
headers = {'Authorization': f'Bearer {api_key}'}

# 2. DESCARGAR ASSETS
print("Descargando assets en la nube...")
for i, esc in enumerate(ESCENAS):
    subprocess.run(["edge-tts", "--voice", "es-CO-SalomeNeural", "--rate", "+5%", "--text", esc["texto"], "--write-media", f"a_{i}.mp3"])
    subprocess.run(["ffmpeg", "-y", "-i", f"a_{i}.mp3", "-af", "apad=whole_dur=5.0", f"a_pad_{i}.mp3"])
    os.replace(f"a_pad_{i}.mp3", f"a_{i}.mp3")
    
    url = f"https://gen.pollinations.ai/image/{urllib.parse.quote(esc['prompt'])}?width=1080&height=1920&nologo=true&model=flux"
    r = requests.get(url, headers=headers)
    with open(f"i_{i}.jpg", "wb") as f: f.write(r.content)

# 3. RENDERIZAR CON MANIM (MÁXIMO PODER)
print("Renderizando con Manim en Full HD...")
codigo = """
from manim import *
import os

config.pixel_width = 1080
config.pixel_height = 1920
config.frame_width = 9
config.frame_height = 16
config.background_color = "#0a192f"

class CloudScene(Scene):
    def construct(self):
        W, H = config.frame_width, config.frame_height
        
        # HUD PROFESIONAL
        hud_title = Text("TECHUCRONÍA // CLOUD ENGINE", font="monospace", color=CYAN, font_size=24).to_corner(UL, buff=0.4)
        hud_line = Line(LEFT*4.5, RIGHT*4.5, color=CYAN, stroke_width=2).to_edge(DOWN, buff=0.6)
        hud_group = VGroup(hud_title, hud_line)
        self.add(hud_group)

        for i in range(""" + str(TOTAL_ESCENAS) + """):
            # Efecto Parallax (Zoom lento y paneo)
            img = ImageMobject(f"i_{i}.jpg").height(H*1.1).width(W*1.1)
            self.add_sound(f"a_{i}.mp3", gain=0)
            
            # Texto Cinético (Aparece golpeando la pantalla)
            self.add(img)
            self.play(img.animate.scale(1.0), run_time=5.0, rate_func=linear)
            
            # Efecto Glitch en la línea del HUD al cambiar de escena
            self.play(hud_line.animate.set_color(YELLOW), run_time=0.1)
            self.play(hud_line.animate.set_color(CYAN), run_time=0.1)
            
            self.wait(0.1)
            self.play(FadeOut(img), run_time=0.3)
"""
with open("scene.py", "w") as f: f.write(codigo)

# -qh = Full HD 1080p60 (La nube puede con esto y más)
subprocess.run(["manim", "-qh", "scene.py", "CloudScene"])
vid = glob.glob("media/videos/**/CloudScene.mp4", recursive=True)[0]

# 4. MÚSICA Y MEZCLA PROFESIONAL (FFMPEG)
print("Mezclando Audio y añadiendo Visualizador...")
import mido
from mido import MidiFile, MidiTrack, Message, MetaMessage, bpm2tempo
mid = MidiFile(ticks_per_beat=480)
track = MidiTrack()
mid.tracks.append(track)
track.append(MetaMessage('set_tempo', tempo=bpm2tempo(85), time=0))
track.append(Message('program_change', program=80, time=0))
for _ in range(30): 
    for nota in [57, 60, 64]:
        track.append(Message('note_on', note=nota, velocity=40, time=0))
    track.append(Message('note_off', note=57, velocity=0, time=1920))
    for nota in [60, 64]:
        track.append(Message('note_off', note=nota, velocity=0, time=0))
track.append(MetaMessage('end_of_track', time=0))
mid.save('m.mid')

# SoundFont de respaldo descargado por GitHub Actions
subprocess.run(["fluidsynth", "-ni", "-F", "m.wav", "-r", "44100", "-g", "0.3", "res/soundfont.sf2", "m.mid"])

# Filtro Profesional:
# 1. Sidechain: La música baja cuando habla la voz.
# 2. Onda de neón: Generada a 540x100 y escalada a 1080x200 (rapidísimo).
cmd_ffmpeg = [
    "ffmpeg", "-y", "-i", vid, "-i", "m.wav",
    "-filter_complex", 
    "[0:a]asplit=2[voice][voice_side];"
    "[1:a][voice_side]sidechaincompress=threshold=0.05:ratio=8:attack=10:release=500[ducked_music];"
    "[voice][ducked_music]amix=inputs=2:duration=first:normalize=0,asplit=2[audio_final][audio_wave];"
    "[audio_wave]showwaves=s=540x100:mode=cline:colors=#00FFFF,format=yuva420p,colorchannelmixer=aa=0.7,scale=1080x200[wave];"
    "[0:v][wave]overlay=0:H-200[video_final]",
    "-map", "[video_final]", "-map", "[audio_final]",
    "-c:v", "libx264", "-preset", "fast", "-crf", "18",
    "-c:a", "aac", "-b:a", "320k", "-t", "60", f"{NOMBRE}.mp4"
]
subprocess.run(cmd_ffmpeg)

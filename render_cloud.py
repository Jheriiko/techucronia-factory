import json, os, subprocess, requests, urllib.parse, glob

with open('guion.json', 'r') as f:
    DATA = json.load(f)
    
ESCENAS = DATA["escenas"]
api_key = DATA.get("api_key", "")
NOMBRE = "video_final"
TOTAL_ESCENAS = len(ESCENAS)
headers = {'Authorization': f'Bearer {api_key}'}

for i, esc in enumerate(ESCENAS):
    subprocess.run(["edge-tts", "--voice", "es-CO-SalomeNeural", "--rate", "+5%", "--text", esc["texto"], "--write-media", f"a_{i}.mp3"])
    subprocess.run(["ffmpeg", "-y", "-i", f"a_{i}.mp3", "-af", "apad=whole_dur=5.0", f"a_pad_{i}.mp3"])
    os.replace(f"a_pad_{i}.mp3", f"a_{i}.mp3")
    
    url = f"https://gen.pollinations.ai/image/{urllib.parse.quote(esc['prompt'])}?width=1080&height=1920&nologo=true&model=flux"
    r = requests.get(url, headers=headers)
    with open(f"i_{i}.jpg", "wb") as f: f.write(r.content)

codigo = """
from manim import *
config.pixel_width = 1080
config.pixel_height = 1920
config.frame_width = 9
config.frame_height = 16
class CloudScene(Scene):
    def construct(self):
        for i in range(""" + str(TOTAL_ESCENAS) + """):
            img = ImageMobject(f"i_{i}.jpg").height(16).width(9)
            self.add_sound(f"a_{i}.mp3", gain=0)
            self.play(FadeIn(img), run_time=0.5)
            self.wait(4.0)
            self.play(FadeOut(img), run_time=0.5)
"""
with open("scene.py", "w") as f: f.write(codigo)
subprocess.run(["manim", "-ql", "scene.py", "CloudScene"])

vid = glob.glob("media/videos/**/CloudScene.mp4", recursive=True)[0]
subprocess.run(["cp", vid, f"{NOMBRE}.mp4"])

# Pastes models.json into ../index.html between the BLENDER-MODELS markers, so the game stays one file.
import os, re
here = os.path.dirname(os.path.abspath(__file__))
data = open(os.path.join(here,'models.json')).read()
p = os.path.join(here,'..','index.html'); s = open(p).read()
s2 = re.sub(r'/\*BLENDER-MODELS-START\*/.*?/\*BLENDER-MODELS-END\*/', '/*BLENDER-MODELS-START*/'+data+'/*BLENDER-MODELS-END*/', s, flags=re.S)
assert s2 != s or data in s, 'markers not found'
open(p,'w').write(s2); print('injected', len(data), 'bytes')

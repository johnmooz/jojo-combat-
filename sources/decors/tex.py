from PIL import Image
import os,sys
D='/home/claude/jojo-combat-/jeu/decor/t/'
G=set('forrest_ground_01 old_wooden_floor_01 asphalt_02 mossy_cobblestone burned_ground_01 snow_02 coast_sand_01 cobblestone_floor_04 damaged_concrete_floor metal_plate metal_plate_02 gravel_ground_01 damp_beach_sand concrete_floor_painted cobblestone_floor_08 forest_ground_04 leaves_forest_ground black_painted_planks marble_01 wood_planks_grey brown_mud_leaves_01'.split())
t=0
for n in open('/tmp/ph/tex.txt').read().split():
    g=1024 if n in G else 512
    for s,o,q,z in(('diff','d',76,g),('nor_gl','n',74,g),('arm','r',70,g//2)):
        f=f'/tmp/ph/tx/{n}_{s}.jpg'
        if not os.path.exists(f):print('manque',f);continue
        Image.open(f).convert('RGB').resize((z,z),Image.LANCZOS).save(D+n+'_'+o+'.webp',quality=q,method=5);t+=os.path.getsize(D+n+'_'+o+'.webp')
print(t>>20,'Mo')

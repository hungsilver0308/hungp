import sys,numpy as np
sys.path.insert(0,'/home/claude/work/maps/src')
import render
from render import sprite,S3
render.INFO['boat']=dict(path='中原北区\\渡船',rect=[97,98,104,101],off=[0,0])
t,c,objs=render.records('boat',0,0,8,4)
def scr(p,o):return (p[0]-o['ax'],p[1]/2-p[2]*S3-o['ay'])
def gal(p,o):x=p[0]-o['ax'];y=p[1]/2-o['ay'];return (x+2*y)/4,(x-2*y)/4

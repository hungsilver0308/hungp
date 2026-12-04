"""v830: ui/quick/tong-kim.png = the original 64 x 64 icon enlarged 4x with the EDSR super-resolution model (OpenCV dnn_superres,
EDSR_x4.pb from github.com/Saafke/EDSR_Tensorflow), alpha enlarged the same way, light unsharp mask. No redrawing."""
import sys,cv2,numpy as np
from PIL import Image,ImageFilter
src,model,out=sys.argv[1:4]
a=np.array(Image.open(src).convert('RGBA'));rgb=cv2.cvtColor(a[:,:,:3],cv2.COLOR_RGB2BGR);al=a[:,:,3]
sr=cv2.dnn_superres.DnnSuperResImpl_create();sr.readModel(model);sr.setModel('edsr',4)
fill=cv2.inpaint(rgb,(al<8).astype(np.uint8)*255,3,cv2.INPAINT_TELEA)
up=cv2.cvtColor(sr.upsample(fill),cv2.COLOR_BGR2RGB);alu=sr.upsample(cv2.cvtColor(al,cv2.COLOR_GRAY2BGR))[:,:,0]
r=Image.fromarray(up).filter(ImageFilter.UnsharpMask(radius=1.2,percent=60,threshold=2));r.putalpha(Image.fromarray(alu));r.save(out,optimize=True)

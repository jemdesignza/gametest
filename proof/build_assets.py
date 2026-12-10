# PROOF! asset builder: rebuilds every game asset from the generated source images.
# Run from the folder that CONTAINS the game folder:  python game/build_assets.py
from PIL import Image
import numpy as np, os
from scipy import ndimage
U='/mnt/user-data/uploads/'; O='game/assets/'
for d in ['items','chars','people','bg','fx']: os.makedirs(O+d,exist_ok=True)
def white_to_alpha(a):
    a=a.astype(int); white=(a[...,0]>232)&(a[...,1]>232)&(a[...,2]>232)
    lab,_=ndimage.label(white); edge=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0}
    a[np.isin(lab,list(edge)),3]=0; return a.astype(np.uint8)
def load(fn,white=False):
    a=np.array(Image.open(U+fn).convert('RGBA')); return white_to_alpha(a) if white else a
def save_icon(cell,path,size=256):
    im=Image.fromarray(cell); im=im.crop(im.getbbox()); im.thumbnail((size-16,size-16),Image.LANCZOS)
    cv=Image.new('RGBA',(size,size)); cv.paste(im,((size-im.width)//2,(size-im.height)//2),im); cv.save(path,'WEBP',quality=88)
def sheet(fn,names,rows):
    a=load(fn); alpha=a[:,:,3]>25
    lab,nl=ndimage.label(ndimage.binary_dilation(alpha,iterations=14))
    objs=ndimage.find_objects(lab); sizes=ndimage.sum(alpha,lab,range(1,nl+1))
    it=[(objs[k],k+1) for k in range(nl) if sizes[k]>3000]; H=a.shape[0]
    it.sort(key=lambda t:(int(((t[0][0].start+t[0][0].stop)/2)/(H/rows)),t[0][1].start))
    assert len(it)==len(names),(fn,len(it))
    for (sl,k),n in zip(it,names):
        c=a[sl].copy(); c[~((lab[sl]==k)&alpha[sl]),3]=0; save_icon(c,O+f'items/{n}.webp')
def grid(fn,names,cols,rows,out='items',size=256):
    a=load(fn,True); H,W=a.shape[:2]; p=50
    for i,n in enumerate(names):
        r,c=divmod(i,cols); y0=max(0,int(r*H/rows)-p); x0=max(0,int(c*W/cols)-p)
        cell=a[y0:int((r+1)*H/rows)+p, x0:int((c+1)*W/cols)+p].copy()
        alpha=cell[:,:,3]>25; lab,nl=ndimage.label(alpha); idx=list(range(1,nl+1))
        sizes=ndimage.sum(alpha,lab,idx); cms=ndimage.center_of_mass(alpha,lab,idx)
        oy=int(r*H/rows)-y0; ox=int(c*W/cols)-x0; ch=H/rows; cw=W/cols
        keep=[k+1 for k in range(nl) if oy<=cms[k][0]<oy+ch and ox<=cms[k][1]<ox+cw and sizes[k]>60]
        cell[~np.isin(lab,keep),3]=0; save_icon(cell,O+f'{out}/{n}.webp',size)
sheet('create_a_game_item_sprite_7a17a0f485.png',['battery','wire','bulb','spoon','coin','paperclip','foil','ruler','rubberband','eraser','peg','marble','string','magnet','crayon','key'],4)
sheet('create_a_production_ready_game_c8fc10503b.png',['sBattery','sWire','sClipCopper','sClip','sSwitch','sBell','bulbLit','buzzer','burst'],3)
grid('create_the_actual_production_sprite_637bad2dc0.png',['clayPot','pottingSoil','waterJug','windowsill','newSeeds','lemonade','rainwater','compost','greenPot','soilBucket','sand','wateringCan','shelf','oldSeeds','healthyPlant','wiltedPlant'],4,4)
grid('create_a_game_production_sprite_34db6f3bee.png',['coolBox','coolLid','icePack','shadeTree','metalTin','towel','frozenPeas','sunnyStep','sBox','sLid','sPacks','sBike','lollyFrozen','lollyMelted','thermometer','fan'],4,4)
grid('generate_a_single_square_high_5c63be6b10.png',['kitCloth','kitSand','kitGravel','kitPipe','fishnet','charcoal','pebbles','cottonWool','sCloth','sSand','sGravel','sPipe','muddyJar','clearJar','funnel','riverBucket'],4,4)
grid('create_one_square_high_resolution_0dd8d6defc.png',['kitTorch','kitScreen','kitMatte','sSign','sRoof','sShade','sWindow','mirror','kitCompass','kitStool','kitBlock','sTripod','sCase','sFlask','sTorchM','steelBolt'],4,4)
grid('generate_one_square_1_1_c32f811369.png',['kitFoam','kitBottles','kitRope','kitDuck','sPlanks','sBarrels','sRope','sChair','kitRamp','kitWheels','kitBrake','kitChock','sTyres','sBrakePad','sChock','sPath'],4,4)
grid('create_one_production_ready_game_80ad172dba.png',['velvet','brick','corks','iceCube','carpet','alumCan','soap','magGlass'],4,2)
grid('generate_one_production_game_sprite_39cbb4846c.png',['cloud1','cloud2','cloud3','raincloud','gullUp','gullDown','balloon','leaf'],4,2,out='fx',size=384)
def cut(fn,keep_all=False,white=False):
    a=load(fn,white); alpha=a[:,:,3]>25
    lab,nl=ndimage.label(ndimage.binary_dilation(alpha,iterations=6)); sizes=ndimage.sum(alpha,lab,range(1,nl+1))
    keep=np.isin(lab,[i+1 for i,s in enumerate(sizes) if s>2000]) if keep_all else lab==int(np.argmax(sizes))+1
    a[~keep,3]=0; im=Image.fromarray(a); return im.crop(im.getbbox())
def face(im):
    w,h=im.size; top=np.array(im)[:int(h*.17)].astype(int); r,g,b,al=top[...,0],top[...,1],top[...,2],top[...,3]
    skin=(al>200)&(r>g)&(g>b)&(r-b>25)&(r>70); ys,xs=np.where(skin)
    cx,cy=(int(np.median(xs)),int(np.median(ys))) if len(xs)>200 else (w//2,int(h*.12))
    s=int(h*.21); x0=max(0,min(w-s,cx-s//2)); y0=max(0,cy-int(s*.5)); return im.crop((x0,y0,x0+s,y0+s))
def save(im,path):
    f=face(im); im=im.copy(); im.thumbnail((560,860),Image.LANCZOS); im.save(path+'.webp','WEBP',quality=88)
    f.thumbnail((200,200),Image.LANCZOS); f.save(path+'_face.webp','WEBP',quality=88)
C={'sister_1':'create_a_game_ready_character_03049de9ef.png','sister_2':'create_a_single_game_character_a0fcdfc6e6.png',
 'sister_3':'create_a_game_character_cut_8671e1b0d6.png','sister_4':'generate_a_single_game_ready_fdd0d912cf.png',
 'brother_1':'create_a_game_ready_character_0772d1cac2.png','brother_2':'create_a_game_ready_character_ed2b10c7dd.png',
 'brother_3':'create_a_game_ready_character_d1a6e84c5f.png','brother_4':'create_a_game_character_cut_5306fb44c7.png'}
for n,fn in C.items(): save(cut(fn),O+'chars/'+n)
P={'principal':('create_a_single_game_ready_06fb8c5124.png',False,False),'principal_shock':('create_one_full_body_character_996d3cbf65.png',True,True),
 'caretaker':('create_a_single_game_ready_be52181b4e.png',False,False),'teacher':('create_a_single_game_character_0d8ce3b51b.png',False,False),
 'leo':('create_a_game_character_cut_ad67dd0c5d.png',False,False),
 'amira':('create_one_production_character_illustr_91030e0f6f.png',True,True),'coach':('single_full_body_character_illustration_86f7dff11b.png',True,True),
 'chen':('create_one_production_character_illustr_0a39ea3aaf.png',True,True),'silva':('create_one_production_character_illustr_71bfacf4f7.png',True,True),
 'joy':('create_one_production_ready_character_8fe01351da.png',True,True),'lind':('create_a_single_full_body_34c68da01f.png',True,True),
 'kai':('single_game_character_illustration_for_8090e26c37.png',True,True),'hendrik':('create_one_production_character_illustr_66a442a6d3.png',True,True)}
for n,(fn,ka,wh) in P.items(): save(cut(fn,ka,wh),O+'people/'+n)
for n,(fn,mode) in {'school':('create_one_wide_16_10_6419e05236.png','scene'),'greenhouse':('create_one_wide_16_10_22724e8232.png','scene'),
   'shop':('generate_one_wide_16_10_01ea9a3a93.png','scene'),'dam':('create_one_production_ready_wide_53e9d41ea3.png','scene'),
   'taxi':('create_one_wide_16_10_f7e8bf8edc.png','scene'),'observatory':('generate_one_finished_wide_16_d032fe7106.png','scene'),
   'beach':('create_one_production_ready_full_6ac2c5f546.png','scene'),'farm':('create_one_production_ready_full_6be5a9d310.png','scene'),
   'map':('create_one_wide_16_10_7c1eb3eb73.png',26),'hq':('generate_one_full_bleed_landscape_c7df43ef63.png',20),
   'bench':('create_one_production_ready_video_b7203ea75a.png','bench')}.items():
    im=Image.open(U+fn).convert('RGB')
    if mode=='scene': im.resize((1536,1024),Image.LANCZOS).save(O+f'bg/{n}.webp','WEBP',quality=78)
    elif mode=='bench': im.resize((1020,680),Image.LANCZOS).save(O+f'bg/{n}.webp','WEBP',quality=78)
    else: im.resize((1280,853),Image.LANCZOS).crop((0,mode,1280,mode+800)).save(O+f'bg/{n}.webp','WEBP',quality=78)
print('assets ok')

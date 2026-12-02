import sys, json
from PIL import Image
import numpy as np
from scipy import ndimage
BRON='/home/claude/stroken/bron/'; UIT='/home/claude/stroken/uit/'
BLADEN = {
 'Zes_speelse_stenen_en_ballen.png': ['beek/stapsteen-1','beek/stapsteen-2','beek/stapsteen-3','beek/stapsteen-4','wei/bal-groot','wei/bal-klein'],
 'Vier_stenen_en_kleurrijke_vlaggetjes.png': ['dijk/kei-1','dijk/kei-2','dijk/kei-3','dijk/kei-4','sneeuw/vlag-rood','sneeuw/vlag-blauw','sneeuw/vlag-geel','sneeuw/vlag-groen'],
 'Stenen_staptegels_en_vintage_koffers.png': ['tuin/tegel-1','tuin/tegel-2','tuin/tegel-3','tuin/tegel-4','zolder/koffer','zolder/laken-over-koffer','zolder/laken-hoopje'],
 'Gees_en_groenten_met_mandrand.png': ['boomgaard/appel-rood','boomgaard/appel-geel','boomgaard/mand','markt/tomaat','markt/komkommer','markt/citroen','markt/aubergine'],
 'Vintage_Cartoon_Icons__Lantaarns_Zakken_en_Dieren.png': ['zandweg/lampje-groot','zandweg/lampje-klein','molen/zak-meel-1','molen/zak-meel-2','vijver/eend','vijver/kikker','boerderij/schaap'],
 'Houten_wegwijzerpijlen_op_transparante_achtergrond.png': ['wegwijzer/paal','wegwijzer/bord-rechts','wegwijzer/bord-links','wegwijzer/bord-voren'],
 'Drie_Cavalier-hondjes_met_pilotenbrillen.png': ['figuren/hond-staand','figuren/hond-zittend','figuren/hond-snuffelend'],
 'Fien_in_vijf_vrolijke_poses.png': ['figuren/fien-zwaai','figuren/fien-blij','figuren/fien-duim','figuren/fien-nadenkend','figuren/fien-aanmoedigend'],
 'Stripfiguurjongen_in_vijf_vrolijke_poses.png': ['figuren/jef-zwaai','figuren/jef-blij','figuren/jef-duim','figuren/jef-nadenkend','figuren/jef-aanmoedigend'],
 'Vrolijke_jongen_op_houten_slee.png': ['sneeuw/jef-op-slee'],
 'Drie_Fien-en-Jef_stripfiguren.png': ['houding/voeten-plat','houding/rug-recht','houding/schouders-los'],
 'Vrolijke_stripfiguren_in_drie_poses.png': ['figuren/samen-wijzen','figuren/samen-zwaaien','figuren/samen-trots'],
}
info={}
for blad, namen in BLADEN.items():
    im=Image.open(BRON+blad).convert('RGBA'); a=np.array(im)[:,:,3]
    mask=a>16
    lab,n=ndimage.label(ndimage.binary_dilation(mask,iterations=3))
    objs=ndimage.find_objects(lab)
    boxes=[]
    for i,sl in enumerate(objs):
        if (lab[sl]==i+1).sum()<800: continue
        boxes.append([sl[1].start,sl[0].start,sl[1].stop,sl[0].stop,{i+1}])
    # samenvoegen: een box die grotendeels binnen een andere valt
    changed=True
    while changed:
        changed=False
        for i in range(len(boxes)):
            for j in range(len(boxes)):
                if i==j: continue
                a,b=boxes[i],boxes[j]
                ox=max(0,min(a[2],b[2])-max(a[0],b[0])); oy=max(0,min(a[3],b[3])-max(a[1],b[1]))
                areaa=(a[2]-a[0])*(a[3]-a[1])
                if ox*oy>0.5*areaa:
                    boxes[j]=[min(a[0],b[0]),min(a[1],b[1]),max(a[2],b[2]),max(a[3],b[3]),a[4]|b[4]]; boxes.pop(i); changed=True; break
            if changed: break
    boxes.sort(key=lambda b:(b[0]+b[2])/2)
    while len(boxes)>len(namen):
        gaps=[boxes[k+1][0]-boxes[k][2] for k in range(len(boxes)-1)]
        k=gaps.index(min(gaps)); a,b=boxes[k],boxes[k+1]
        boxes[k]=[min(a[0],b[0]),min(a[1],b[1]),max(a[2],b[2]),max(a[3],b[3]),a[4]|b[4]]; boxes.pop(k+1)
    groepen=[(b[0],b[2]-1,b[1],b[3]-1,b[4]) for b in boxes]
    if len(groepen)!=len(namen):
        print('AFWIJKING',blad,len(groepen),'groepen voor',len(namen),'namen',groepen); continue
    for (x0,x1,y0,y1,ids),naam in zip(groepen,namen):
        p=4; box=(max(0,x0-p),max(0,y0-p),min(im.width,x1+1+p),min(im.height,y1+1+p))
        arr=np.array(im); keep=np.isin(lab,list(ids)); arr[~keep,3]=0
        uit=Image.fromarray(arr).crop(box); import os; os.makedirs(UIT+naam.rsplit('/',1)[0],exist_ok=True)
        uit.save(UIT+naam+'.png',optimize=True)
        info[naam]={'blad':blad,'box_op_blad':[int(v) for v in box],'breed':uit.width,'hoog':uit.height}
json.dump(info,open(UIT+'knipsels.json','w'),indent=1,ensure_ascii=False)
print(len(info),'knipsels')

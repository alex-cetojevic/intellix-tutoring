"""Rebuild the Newsreader and Hanken Grotesk files in fonts/ (needs fonttools and brotli).

Run it in a folder that holds the two originals from github.com/google/fonts (ofl/newsreader, ofl/hankengrotesk),
saved as N.ttf and H.ttf. Add a letter to X below if a page needs one that is missing.
"""
import io,os
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
R=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'fonts','')
L=list(range(0x20,0x7f))+list(range(0xa0,0x100))+[0x131,0x152,0x153,0x2c6,0x2da,0x2dc,0x2013,0x2014,0x2018,0x2019,0x201a,0x201c,0x201d,0x201e,0x2022,0x2026,0x2032,0x2033,0x2039,0x203a,0x2044,0x20ac,0x2122,0x2190,0x2191,0x2192,0x2193,0x2212,0x2215,0x2248,0x2260,0x2264,0x2265]
X=[0x106,0x107,0x10c,0x10d,0x110,0x111,0x160,0x161,0x17d,0x17e]
for src,lim,n in (('N.ttf',{'wght':300,'opsz':72},'newsreader-display-%s-300'),('N.ttf',{'wght':400,'opsz':24},'newsreader-text-%s-400'),('H.ttf',{'wght':(400,700)},'hanken-grotesk-%s-wght')):
    b=io.BytesIO();instancer.instantiateVariableFont(TTFont(src),lim).save(b)
    for u,t in ((L,'latin'),(X,'latin-ext')):
        b.seek(0);f=TTFont(b);o=subset.Options();o.flavor='woff2';o.layout_features=['kern','liga','mark','mkmk','ccmp','locl','lnum','pnum','tnum','calt']
        if n[0]=='h' and 'GSUB' in f: 
            g=f['GSUB'].table
            if getattr(g,'FeatureVariations',None): g.FeatureVariations=None; g.Version=0x00010000
        s=subset.Subsetter(o);s.populate(unicodes=u);s.subset(f);f.flavor='woff2';p=R+(n%t)+'-normal.woff2';f.save(p)
        c=set(f.getBestCmap());print(os.path.basename(p),os.path.getsize(p),[hex(x) for x in u if x not in c])

def lum(s):
 c=[int(s[i:i+2],16)/255 for i in (0,2,4)]
 return .05+sum(a*(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for a,x in zip([.2126,.7152,.0722],c))
for fg,bg in [('202520','f6f2e8'),('202520','ff792e'),('ffffff','12603f'),('535851','f6f2e8'),('903400','f6f2e8'),('702900','ffead6'),('7a0910','fff0ed')]+[(c,'ffffff') for c in ['00655d','b23728','855000','154ea2','6631ad']]:
 r=max(lum(fg),lum(bg))/min(lum(fg),lum(bg))
 print(fg,bg,round(r,2))
 assert r>=4.5

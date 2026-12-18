# Generates site/data/sample-plan.dxf : a synthetic 216-plot subdivision in UTM 38N (north of Riyadh, imaginary).
# Blocks 1-9 are closed LWPOLYLINEs, blocks 10-12 are loose LINEs (long unsplit lines) to exercise the line builder.
import math
E0,N0,ROT=667200.0,2779400.0,math.radians(17)
def T(x,y): return (E0+x*math.cos(ROT)-y*math.sin(ROT), N0+x*math.sin(ROT)+y*math.cos(ROT))
out=["0","SECTION","2","HEADER","9","$INSUNITS","70","6","0","ENDSEC","0","SECTION","2","ENTITIES"]
def lw(pts,layer):
    out.extend(["0","LWPOLYLINE","8",layer,"90",str(len(pts)),"70","1"])
    for x,y in pts:
        X,Y=T(x,y); out.extend(["10","%.3f"%X,"20","%.3f"%Y])
def line(a,b,layer):
    A=T(*a);B=T(*b); out.extend(["0","LINE","8",layer,"10","%.3f"%A[0],"20","%.3f"%A[1],"11","%.3f"%B[0],"21","%.3f"%B[1]])
def text(x,y,s,layer="TEXT",h=3):
    X,Y=T(x,y); out.extend(["0","TEXT","8",layer,"10","%.3f"%X,"20","%.3f"%Y,"40",str(h),"1",s])
widths=[25]+[20]*7+[25]; BW=sum(widths); D=30; BH=2*D
cols=3; rows=4; st=15; boul=30
no=1; bi=0; y=0
W=cols*BW+(cols-1)*st; 
for r in range(rows):
    x=0
    for c in range(cols):
        bi+=1; as_lines = bi>=10
        if as_lines:
            line((x,y),(x+BW,y),"PLOTS");line((x,y+D),(x+BW,y+D),"PLOTS");line((x,y+BH),(x+BW,y+BH),"PLOTS")
        for row in range(2):
            px=x
            for k,w in enumerate(widths):
                y0=y+row*D
                if as_lines:
                    if k==0: line((px,y0),(px,y0+D),"PLOTS")
                    line((px+w,y0),(px+w,y0+D),"PLOTS")
                else:
                    lw([(px,y0),(px+w,y0),(px+w,y0+D),(px,y0+D)],"PLOTS")
                text(px+w/2-2,y0+D/2,str(no)); text(px+w/2-5,y0+D/2-6,"%.2f"%(w*D),"AREA",2)
                no+=1; px+=w
        x+=BW+st
    y+=BH+(boul if r==1 else st)
H=y-st
lw([(-st,-st),(W+st,-st),(W+st,H+st),(-st,H+st)],"BOUNDARY")
out.extend(["0","ENDSEC","0","EOF"])
open("site/data/sample-plan.dxf","w").write("\n".join(out)+"\n")
print(no-1,"plots",len(out)//2,"pairs")

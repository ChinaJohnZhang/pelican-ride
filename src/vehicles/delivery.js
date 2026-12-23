import {Model,paint,artTwo,brass,gold,steel,bronze,aged,cream,white,thread} from '../brdf.js'
import {Batch} from '../mesh.js'
import {axisZ,sides,plume,loftXYZ,sweep} from '../sculpt.js'
import {iron,black,coffee,scarlet,ivory,ember,beam,cold,axisX,flat,cherry,lime,melon,disc,jewel,lens} from './rig.js'
import {PI,TAU,cos,sin,lerp,abs,clamp,hash,spring} from '../math.js'

const teal=paint(0x009da7,.245),blue=paint(0x0073d7,.24),ice=paint(0x71edff,.154,'glass',.35)
const pink=paint(0xf12459,.241),jade=paint(0x32ad52,.28),orange=paint(0xff7910,.24),marine=paint(0x094878,.32)
const red=paint(0xe51e23,.218),lemon=paint(0xffda35,.258),paper=paint(0xffedc6,.46,'cloth')
const glint=paint(0xffffef,.103,'glass',.9)

// A pair of folding courier's wings hinged to the leather rack. An actual
// wax-sealed envelope sits at the roots on either side of the wheel.
export function airmail({body:b,joint}){
  for(const s of sides){
    b.rod(aged,[-1.066,1.332,.072*s],[-1.221,1.263,.344*s],.051,.04,8)
    b.pipe(teal,[[-1.496,1.289,.302*s],[-1.613,.854,.31*s],[-.831,.818,.303*s],[-.874,1.323,.297*s]],.037,14,7)
    const wing=new Model()
    for(let i=0;i<4;i++){
      const d=i*.212,span=1.19-i*.099,y=.734-d
      plume(wing,i%2?thread:white,[[0,-.07,.022*s,.091,.052],[-.3,.086-d*.234,.054*s,.196,.079],
        [-span*.685,.51-d*.74,.176*s,.135,.058],[-span,y+.127,.287*s,.006,.008]],{steps:13,ribs:7})
      wing.pipe(i===0?gold:cream,[[-.13,.04-d*.223,.093*s],[-.455,.263-d*.492,.16*s],
        [-span*.723,.535-d*.768,.245*s],[-span,y+.136,.286*s]],i?.013:.023,11,5)
    }
    for(let i=0;i<3;i++){
      const y=.094-i*.129
      wing.egg(teal,-.257-i*.047,y,.148*s,.351,.098,.063,-.407+i*.094,10)
      wing.egg(gold,-.21-i*.045,y+.007,.208*s,.233,.018,.012,-.407+i*.094,8)
    }
    joint(wing,-1.139,1.165,.308*s,(node,{t,air,boost})=>{
      node.rotation.x=s*(.398+.31*sin(t*5.52)+air*.29)
      node.rotation.z=-.021-.106*sin(t*5.52)-boost*.179
    })
    b.box(paper,-1.144,1.169,s*.493,.802,.517,.077,-.046,.043)
    b.pipe(bronze,[[-1.544,1.41,s*.535],[-1.16,1.103,s*.537],[-.76,1.385,s*.535]],.016,12,5)
    b.rod(gold,[-1.531,.933,s*.54],[-1.33,1.181,s*.54],.01)
    b.rod(gold,[-.738,.912,s*.54],[-.974,1.181,s*.54],.01)
    for(let i=0;i<7;i++)b.box(i%2?blue:scarlet,-1.454+.1*i,1.409-.0046*i,s*.537,.064,.036,.019,.23)
    disc(b,red,-1.141,1.16,.558*s,.11,.047,14)
    b.ring(gold,-1.141,1.16,.588*s,.076,.012,null,14,5)
    disc(b,lemon,-1.142,1.162,.589*s,.044,.015,6)
  }
  return {width:4.469,height:2.262,center:-.253}
}

// Two glass tanks feed a pressure-driven line of sparkling orange bubbles.
export function bubbles({root,body:b,joint}){
  const syrup=paint(0xffa718,.171,'satin',.39),rim=paint(0x01c192,.22,'metal')
  for(const s of sides){
    const z=s*.319
    b.rod(steel,[-.922,.99,.146*s],[-1.146,1.224,z],.053,.04)
    const bottle=new Model()
    loftXYZ(bottle,syrup,'x',[[-.638,0,0,.041],[-.607,0,0,.117],[-.339,0,0,.113],[-.181,0,0,.213],
      [.241,0,0,.222],[.319,0,0,.16],[.337,0,0,.055]].map(p=>[...p,p[3]]),17,2)
    boltRing(bottle,-.502,.128,rim)
    boltRing(bottle,-.299,.135,white)
    boltRing(bottle,.212,.22,rim)
    bottle.cyl(aged,-.645,0,0,.149,.155,.095,axisX,15)
    boltRing(bottle,-.69,.138,gold)
    bottle.cyl(beam,-.706,0,0,.089,.089,.026,axisX,13)
    bottle.cyl(orange,.014,0,0,.229,.23,.264,axisX,18)
    bottle.cyl(ivory,.073,0,0,.234,.232,.063,axisX,17)
    bottle.egg(glint,-.039,.125,.15*s,.251,.021,.043,0,9)
    const pivot=joint(bottle,-1.29,1.373,z,(m,{boost,air,t})=>{
      m.rotation.z=-.543+.096*air+.136*boost+.017*sin(t*8)
    })
    // Orange slices spin independently of the bottle.
    const fruit=new Model()
    disc(fruit,ivory,0,0,0,.256,.083,18)
    fruit.ring(orange,0,0,0,.248,.029,null,20,6)
    for(let i=0;i<7;i++){
      const a=i*TAU/7
      fruit.grid(i%2?syrup:lemon,5,1,(u,v)=>{
        const r=.049+.171*v,t=a+(u-.5)*.79
        return [cos(t)*r,sin(t)*r,.046*s]
      })
    }
    disc(fruit,gold,0,0,.048*s,.044,.035,8)
    joint(fruit,0,0,s*.228,(m,{dist})=>m.rotation.z=-dist*.978,pivot)
  }
  const bead=new Model()
  bead.egg(syrup,0,0,0,1,1,1,0,9)
  bead.egg(glint,.381,.44,.72,.176,.148,.119,0,6)
  const fizz=new Batch(root,bead.geometry(),14,artTwo)
  joint(null,0,0,0,(_,{t,boost,air})=>{
    for(const s of sides){
      const a=.543-.096*air-.136*boost
      for(let i=0;i<7;i++){
        const k=(.155*i+t*1.174+.18*s)%1
        const span=.756+(.415+.601*boost)*k
        const y=1.373+sin(a)*span+k*k*.368+.062*sin(i*13)
        if(k>0)fizz.put(-1.29-cos(a)*span,y,.319*s+.127*k*cos(17*i),(.066+.076*hash(i+31))*(1-k*.846))
      }
    }
    fizz.flush()
  })
  return {width:4.21,center:-.346,height:2.278}
}
function boltRing(b,x,r,c){b.ring(c,x,0,0,r,.024,axisX,15,6)}

// Scalloped fabric over the ice cream counter. Poles clear the grips and
// the little pendant cherries swing as the tricycle lands.
export function canopy({body:b,joint}){
  const red=paint(0xd90d42,.523,'cloth'),cream=paint(0xfff9d5,.585,'cloth')
  const frame=joint(null,0,1.24,0,(m,{parked})=>{
    m.position.x=parked?0:.067
    m.scale.y=parked?1:.861
  })
  const legs=new Model()
  for(const s of sides)for(const x of [.711,1.689]){
    const z=s*.47
    legs.rod(brass,[x,1.237,z],[x,2.072,z],.022,.017,7)
    for(let i=0;i<4;i++)legs.cyl(red,x,1.364+i*.169,z,.025,.025,.086,null,8)
    legs.egg(gold,x,2.082,z,.047,.052,.052,null,8)
  }
  joint(legs,0,-1.24,0,null,frame)
  const roof=new Model(),n=7
  const outer=(v)=>[.279*cos((v-.5)*PI),1.272*(v-.5)]
  for(let i=0;i<n;i++){
    const c=i%2?cream:red
    const x=(u)=>-.739+(i+u)*1.478/n
    roof.grid(c,4,17,(u,v)=>{
      const [y,z]=outer(v)
      return [x(u),y+.016*sin(u*PI),z]
    })
    for(const s of sides){
      roof.grid(c,6,3,(u,v)=>[x(u),.016-v*(.074+.075*sin(u*PI)),s*(.621+.023*v)])
      roof.pipe(gold,Array.from({length:7},(_,j)=>[x(j/6),-.06-.075*sin(PI*j/6),.648*s]),.008,6,4)
    }
  }
  for(const s of sides){
    roof.pipe(gold,Array.from({length:15},(_,i)=>[s*.74,...outer(i/14)]),.017,16,5)
    roof.rod(brass,[s*.74,0,-.632],[s*.74,0,.632],.015,.015,7)
  }
  joint(roof,1.206,.854,0,(m,{t,air})=>m.rotation.x=.024*sin(t*5)+.084*air,frame)
  for(const s of sides){
    const fruit=new Model()
    for(const dx of [-1,1]){
      const x=.124*dx
      fruit.egg(dx<0?red:scarlet,x,-.077,.053*s,.137,.142,.129,null,13)
      fruit.egg(glint,x+.045,-.014,.162*s,.04,.019,.022,0,7)
      fruit.pipe(jade,[[0,.207,0],[.086*dx,.126,.024*s],[x,.041,.079*s]],.018,9,5)
    }
    fruit.egg(jade,-.117,.218,.056*s,.17,.054,.042,-.233,10)
    joint(fruit,1.211,.928,.645*s,(m,{t,boost,land=10})=>m.rotation.z=.016+.129*sin(t*3.155)-.27*boost+.21*Math.exp(-6*land),frame)
  }
  return {height:2.57,width:4.155,center:.065}
}

export function hive({body:b,joint}){
  const honey=paint(0xffac16,.218,'glass'),pane=paint(0xadf5f6,.217,'glass',.227)
  for(const s of sides){
    const wing=new Model()
    for(let j=0;j<2;j++){
      const end=j?-.881:-1.181,h=j?.127:.703
      plume(wing,pane,[[-.039,0,0,.025,.03],[-.367,h*.59,.065,.157,.046],
        [end*.726,h,.119,.214,.037],[end,h,.194,.008,.012]],{steps:14,ribs:8})
      for(const k of sides){
        wing.pipe(k>0?gold:brass,[[0,0,0],[-.339,h*.58+.148*k,.071],[end*.754,h+.194*k,.13],[end,h,.194]],.021,13,6)
      }
      wing.pipe(brass,[[0,0,.01],[-.36,h*.61,.064],[-.66,h*.929,.14],[end,h,.196]],.013,9,5)
      for(let i=0;i<2;i++){
        const f=.486+i*.149
        wing.rod(thread,[end*f,h*.79,.127],[end*(f+.132),h+.165,.18],.012,.01,5)
      }
    }
    wing.egg(honey,-.061,.073,.021,.147,.19,.151,-.34,13)
    const hinge=joint(wing,-1.266,1.291,.234*s,(m,{air,t,boost,parked})=>{
      const frequency=parked?4.5:13.4
      m.rotation.x=s*(.438+sin(t*frequency)*(.229+.467*air))
      m.rotation.y=s*(.238+.294*boost)
      m.rotation.z=-.059-.116*sin(t*frequency)
    })
    hinge.scale.z=s
  }
  b.cyl(gold,-1.219,1.546,0,.229,.167,.12,null,14)
  b.ring(aged,-1.219,1.495,0,.199,.018,flat,17,6)
  for(let i=0;i<7;i++){
    const a=i*TAU/7
    const x=-1.219+.213*cos(a),z=.213*sin(a)
    b.cyl(gold,x,1.674,z,.018,.088,.192,null,7)
    b.egg(i%2?lemon:red,x,1.77,z,.044,.048,.044,null,7)
  }
  return {width:4.284,height:2.576,center:-.362}
}

// A second swept plane, braced from the engine housing. Its two outboard
// propellers turn in opposite directions to cancel the rolling torque.
export function biplane({body:b,joint}){
  const blue=paint(0x1350ce,.247),mid=paint(0x1b92fd,.208)
  for(const s of sides){
    const ax=.922,ay=1.598
    b.rod(brass,[1.121,1.223,.162*s],[ax,ay,1.141*s],.028,.022,8)
    b.rod(steel,[.385,1.125,.193*s],[ax-.127,ay,1.142*s],.034,.024,8)
    b.rod(marine,[.682,1.32,.079*s],[ax+.13,ay,.574*s],.059,.027,8)
    b.egg(mid,.929,ay,s*.93,.337,.056,.898,[.111*-s,-.255*s,0],23)
    b.egg(ivory,.941,ay+.032,s*.961,.308,.044,.787,[-.111*s,-.255*s,0],22)
    b.egg(scarlet,.785,ay+.079,s*1.531,.249,.034,.131,[-.107*s,.065,0],15)
    b.egg(marine,.746,ay+.091,s*1.708,.141,.039,.069,0,12)
    loftXYZ(b,blue,'x',[[.302,ay,.995*s,.006],[.479,ay,1.083*s,.122],[.82,ay,1.147*s,.208],[1.203,ay,1.178*s,.203],[1.282,ay,1.178*s,.137]].map(p=>[...p,p[3]]),16,2)
    b.ring(scarlet,1.111,ay,1.176*s,.205,.029,axisX,18,6)
    b.ring(steel,1.197,ay,1.176*s,.195,.021,axisX,18,6)
    b.rod(brass,[1.21,ay,1.176*s],[1.429,ay,1.176*s],.153,.066,10)
    const rotor=new Model()
    for(let j=0;j<3;j++){
      const a=j*TAU/3
      const p=r=>[0,r*cos(a),r*sin(a)]
      rotor.egg(marine,...p(.234),.057,.257,.061,[a,0,.096],10)
      rotor.egg(lemon,...p(.459),.045,.059,.045,[a,0,.096],8)
    }
    rotor.egg(scarlet,.031,0,0,.142,.122,.122,null,14)
    rotor.egg(beam,.135,0,0,.051,.061,.061,null,9)
    joint(rotor,1.348,ay,1.176*s,(m,{t,dist,glide})=>m.rotation.x=s*(t*5.84+dist*1.186))
  }
  return {width:4.682,height:2.401,center:-.063}
}

export function plough({body:b,joint}){
  const metal=paint(0x92e4ff,.179,'metal'),navy=paint(0x10386a,.249,'metal')
  const scoop=new Model()
  for(const s of sides){
    b.pipe(steel,[[.605,.831,.168*s],[1.347,.519,.299*s],[1.82,.478,.475*s]],.059,11,7)
    b.rod(gold,[.796,.654,.171*s],[1.755,.298,.44*s],.036,.046,7)
    // A ribbed, rolled blade splits the snow across both runners.
    const point=(u,v,pad=0)=>[.57-.589*u-.23*sin(v*PI)+pad,.111+.78*v,s*u*1.038]
    scoop.grid(metal,11,11,(u,v)=>point(u,v))
    scoop.grid(navy,11,11,(u,v)=>point(u,v,-.051))
    for(const v of [0,1])scoop.rod(v?scarlet:iron,point(0,v),point(1,v),.055,.055,8,true)
    for(const u of [0,.333,.666,1]){
      scoop.pipe(steel,Array.from({length:10},(_,i)=>point(u,i/9)),.026,11,6)
      for(const f of [.086,.91])scoop.egg(brass,...point(u,f,.013),.041,.038,.04,0,7)
    }
    for(let i=0;i<6;i++)scoop.grid(i%2?ivory:red,2,3,(u,v)=>point((i+u)*.141+.082*v,.655+.234*v,.021))
    scoop.rod(marine,point(1,.556),[.017,1.415,s*1.046],.027,.018,8)
    scoop.cyl(gold,.017,1.396,s*1.046,.065,.073,.103,null,10)
    scoop.egg(ember,.017,1.498,s*1.046,.072,.111,.072,null,10)
    scoop.grid(scarlet,10,2,(u,v)=>[.019-u*.482,1.409-v*.241*(1-u)-.038*u,s*(1.043+.046*sin(7.14*u))])
  }
  let lift=0
  joint(scoop,1.755,0,0,(node,{parked,t,air,glide,dt})=>{
    lift=spring(lift,parked?.094+.093*sin(t*2.89):air*.28,10,dt)
    node.position.y=lift
    node.rotation.z=.107*lift
  })
  // A rotating amber warning light over the luggage.
  b.cyl(iron,-1.206,1.616,0,.178,.174,.101,null,14)
  b.egg(orange,-1.207,1.732,0,.151,.197,.151,null,14)
  const spin=new Model()
  spin.egg(beam,.134,.004,0,.045,.114,.063,null,8)
  joint(spin,-1.207,1.737,0,(m,{t})=>m.rotation.y=7.174*t)
  return {width:4.829,center:.224,height:2.036}
}

// Seven enamel streams bend apart from the blowhole. The surrounding pearls
// move along ballistic arcs. A rescue sends the spring higher for a moment.
export function fountain({root,body:b,joint}){
  const colors=[0xf94074,0xffa71b,0xffe847,0x23d592,0x21cfff,0x6971fc,0xbf62ff]
  const k=new Model()
  for(let j=0;j<7;j++){
    const a=j/6,h=.772-.123*abs(j-3)
    const c=paint(colors[j],.241,'satin',.66)
    const p=u=>[.249*u+(a-.5)*1.492*u*u,h*(2.29*u-1.353*u*u),.057*sin(j*1.655)*u-.021]
    const pts=[0,.31,.552,.786,1].map(u=>[...p(u),.043+.013*u])
    sweep(k,c,pts,15,7)
    k.egg(c,...p(1),.074,.09,.071,.346*(j-3),9)
    const [x,y,z]=p(1)
    k.egg(glint,x+.009,y+.033,z+.065,.018,.019,.013,null,6)
  }
  for(let i=0;i<5;i++){
    const a=TAU*(i/5+.1)
    b.egg(i%2?teal:gold,1.249+.147*cos(a),1.704,.147*sin(a),.056,.074,.056,0,8)
  }
  const bead=new Model()
  bead.egg(ice,0,0,0,1,1,1,0,8)
  bead.egg(glint,.32,.175,.878,.26,.211,.178,0,6)
  const pearls=new Batch(root,bead.geometry(),15,artTwo)
  joint(k,1.249,1.697,0,(m,{parked,t,ride,boost})=>{
    const rescue=ride?.wake||0
    const f=(parked?.944:.579)+.145*sin(6.28*t)+.365*rescue+.209*boost
    m.scale.set(.976,f,1)
    m.rotation.z=parked?-.015:-.38-.176*rescue
    for(let i=0;i<15;i++){
      const u=(i*.227+t*1.337)%1,d=hash(i+179),v=TAU*hash(74+i)
      pearls.put(1.249+u*((parked?.22:.493)+.785*cos(v)),1.677+f*u*(4.101-3.943*u)*(.74+.391*d),.57*u*sin(v),sin(PI*u)*(.042+.049*d))
    }
    pearls.flush()
  })
  return {width:4.965,center:-.102,height:2.721}
}

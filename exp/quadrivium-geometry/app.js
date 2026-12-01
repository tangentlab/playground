const $ = id => document.getElementById(id);
const slider = $('parameter');
let study = 'circle';
const config = {
  circle: { title: 'An inscribed polygon', desc: 'A regular polygon inside a fixed circle. Increasing the number of sides makes its area approach the area of the circle.', label: 'A CIRCLE, BY DEGREES', topic: 'THE CIRCLE', heading: 'Many sides.<br>One continuous idea.', explanation: 'A regular polygon sits inside a circle. Add more sides and the straight edges begin to approach a curve. The circle is the limit this process points toward.', control: 'Number of sides', min: 3, max: 60, value: 6, minLabel: '3 · TRIANGLE', maxLabel: '60 · ALMOST A CIRCLE', resultLabel: 'POLYGON AREA / CIRCLE AREA', observation: 'The gaps get smaller. The radius stays the same.', prompt: 'Start with three sides, then move slowly toward sixty. Where does the polygon begin to look like a circle?' },
  triangle: { title: 'A right triangle and its three squares', desc: 'Squares on each side of a right triangle illustrate that the two smaller square areas sum to the largest square area.', label: 'THE SQUARES ON THE SIDES', topic: 'THE RIGHT TRIANGLE', heading: 'Two squares.<br>A third in balance.', explanation: 'For every right triangle, the squares on the two shorter sides add up to the square on the longest side. Change one leg and watch this relationship hold: a² + b² = c².', control: 'Length of leg a', min: 2, max: 7, value: 3, minLabel: '2 UNITS', maxLabel: '7 UNITS', resultLabel: 'a² + b² = c²', observation: 'Leg b stays at 4 units. The angle stays at 90°.', prompt: 'Set a to 3. With b equal to 4, the longest side is exactly 5: the classic 3–4–5 triangle.' },
  proportion: { title: 'A rectangle with constant area', desc: 'A rectangle changes proportions while keeping an area of 36 square units.', label: 'SAME AREA, DIFFERENT FORM', topic: 'PROPORTION', heading: 'A changing shape.<br>A constant whole.', explanation: 'These rectangles all contain the same area: 36 square units. Make one side longer and the other must become shorter. Proportion changes the form without changing the amount.', control: 'Width of rectangle', min: 3, max: 12, value: 6, minLabel: '3 UNITS', maxLabel: '12 UNITS', resultLabel: 'WIDTH × HEIGHT', observation: 'The area remains 36 square units at every step.', prompt: 'Find the square. Then compare widths of 3 and 12: the rectangles have exchanged their long and short sides.' }
};
const line = (x1,y1,x2,y2,color='#849a91',extra='') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" ${extra}/>`;
const label = (x,y,text,color='#b9c9bd',size=16) => `<text x="${x}" y="${y}" fill="${color}" font-family="Georgia,serif" font-size="${size}" text-anchor="middle">${text}</text>`;
function render(){
  const n=Number(slider.value); $('value').textContent=n;
  let svg='';
  if(study==='circle'){
    const r=164,cx=320,cy=226;
    const points=Array.from({length:n},(_,i)=>{const t=i*2*Math.PI/n-Math.PI/2;return [cx+r*Math.cos(t),cy+r*Math.sin(t)];});
    svg=`${line(110,cy,530,cy,'#435b58','stroke-dasharray="3 6"')}${line(cx,30,cx,422,'#435b58','stroke-dasharray="3 6"')}<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#9db1a2" stroke-width="1.4"/>`;
    svg+=points.map(p=>line(cx,cy,...p,'#79694f','stroke-width=".8"')).join('');
    svg+=`<polygon points="${points.map(p=>p.join(',')).join(' ')}" fill="#d78b4f" fill-opacity=".14" stroke="#e7a168" stroke-width="2"/>`;
    svg+=points.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="${n>25?2:3.5}" fill="#edb386"/>`).join('');
    svg+=`<circle cx="320" cy="226" r="4" fill="#d9ded0"/>${label(341,247,'O')}${label(343,138,'r','#e7a168',20)}${label(320,437,`${n} equal sides · fixed radius`, '#9db1a2',15)}`;
    $('result').innerHTML=`${(n*Math.sin(2*Math.PI/n)/(2*Math.PI)*100).toFixed(1)}<span>%</span>`;
  }else if(study==='triangle'){
    const s=19,a=n*s,b=4*s,x=260,y=237;
    const hyp=Math.hypot(n,4);
    svg=`<polygon points="${x},${y} ${x+a},${y} ${x},${y-b}" fill="#d78b4f" fill-opacity=".15" stroke="#e7a168" stroke-width="2"/>`;
    svg+=`<rect x="${x}" y="${y}" width="${a}" height="${a}" fill="#d78b4f" fill-opacity=".12" stroke="#e7a168"/><rect x="${x-b}" y="${y-b}" width="${b}" height="${b}" fill="#94b5a4" fill-opacity=".12" stroke="#94b5a4"/>`;
    svg+=`<polygon points="${x},${y-b} ${x+a},${y} ${x+a+b},${y-a} ${x+b},${y-b-a}" fill="#94b5a4" fill-opacity=".08" stroke="#94b5a4"/>`;
    svg+=`<path d="M ${x+12} ${y} v -12 h -12" stroke="#e7a168" fill="none"/>`;
    svg+=label(x+a/2,y+a/2+6,`${n}² = ${n*n}`,'#e7a168',20)+label(x-b/2,y-b/2+6,'4² = 16','#b9c9bd',18)+label(x+(a+b)/2,y-(a+b)/2+6,`c² = ${n*n+16}`,'#b9c9bd',20)+label(320,442,`a = ${n}    b = 4    c = ${hyp.toFixed(2)}`);
    $('result').textContent=`${n*n} + 16 = ${n*n+16}`;
  }else{
    const w=n*25,h=36/n*25,x=320-w/2,y=225-h/2;
    svg=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#d78b4f" fill-opacity=".13" stroke="#e7a168" stroke-width="2"/>`;
    for(let i=1;i<n;i++)svg+=line(x+i*25,y,x+i*25,y+h,'#8b7958','stroke-opacity=".45"');
    for(let i=1;i<36/n;i++)svg+=line(x,y+i*25,x+w,y+i*25,'#8b7958','stroke-opacity=".45"');
    svg+=label(320,y-19,`${n} units`,'#e7a168',19)+label(320,230,'36','#f1d4ac',36)+label(320,y+h+33,`height = ${(36/n).toFixed(2).replace(/\.00$/,'')} units`);
    $('result').textContent=`${n} × ${Number((36/n).toFixed(2))} = 36${36%n?'*':''}`;
  }
  $('geometry').innerHTML=svg;
  if(study==='proportion')$('observation').textContent=36%n?'* Height is rounded here; its exact value is 36 ÷ width.':config.proportion.observation;
}
function selectStudy(key){
  study=key;const c=config[key];
  for(const [id,value] of Object.entries({'svg-title':c.title,'svg-desc':c.desc,'drawing-label':c.label,topic:c.topic,explanation:c.explanation,'control-label':c.control,'min-label':c.minLabel,'max-label':c.maxLabel,'result-label':c.resultLabel,observation:c.observation,prompt:c.prompt}))$(id).textContent=value;
  $('heading').innerHTML=c.heading;slider.min=c.min;slider.max=c.max;slider.value=c.value;
  document.querySelectorAll('[data-study]').forEach(button=>{const active=button.dataset.study===key;button.classList.toggle('selected',active);button.setAttribute('aria-pressed',String(active));});
  render();
}
document.querySelectorAll('[data-study]').forEach(button=>button.addEventListener('click',()=>selectStudy(button.dataset.study)));
slider.addEventListener('input',render);$('reset').addEventListener('click',()=>selectStudy(study));selectStudy(study);

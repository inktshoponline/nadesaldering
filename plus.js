/* Na de Saldering, ronde 2: hero-tekening, licht op kaarten, aftelklok na 1 januari 2027. */
(function(){
  var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EINDE=Date.UTC(2026,11,31,23,0,0); // 1 januari 2027 00:00 in Nederland

  // ---------- na 1 januari: van aftellen naar optellen
  var cd=$('#d');
  if(cd&&Date.now()>=EINDE){
    var dag=Math.floor((Date.now()-EINDE)/864e5)+1;
    var h1=$('.hero h1');if(h1)h1.innerHTML='Sinds 1 januari 2027 is de <em>saldering</em> voorbij.';
    var meter=cd.closest('.meter');if(meter){meter.classList.add('na');meter.setAttribute('aria-label','Dagen sinds het einde van de saldering')}
    var zet=function(){cd.textContent=dag;var l=cd.nextElementSibling;if(l)l.textContent=dag===1?'dag':'dagen'};
    zet();setInterval(zet,1000);
    var cap=$('.meter-cap');if(cap)cap.textContent=(dag===1?'De eerste dag':'Dag '+dag)+' zonder saldering. Wat het mij kost, lees je hier.';
  }

  // ---------- balk met schaduw bij scrollen
  var bar=$('.bar');
  if(bar){var sb=function(){bar.classList.toggle('scrolled',window.scrollY>8)};sb();window.addEventListener('scroll',sb,{passive:true})}

  // ---------- licht dat de muis volgt
  $$('.door,.entry,.fresh-item').forEach(function(c){
    c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')});
  });

  // ---------- hero-tekening
  var sc=$('svg.sc');if(!sc)return;
  var LAT=52.66,LON=4.82; // Heerhugowaard
  var rad=Math.PI/180;
  function zon(t){ // eenvoudige zonnestand (NOAA-benadering), goed genoeg voor een tekening
    var d=t/864e5+2440587.5-2451545.0;
    var g=(357.529+0.98560028*d)*rad,q=280.459+0.98564736*d;
    var L=(q+1.915*Math.sin(g)+0.020*Math.sin(2*g))*rad,e=(23.439-0.00000036*d)*rad;
    var ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)),dec=Math.asin(Math.sin(e)*Math.sin(L));
    var gmst=(18.697374558+24.06570982441908*d)%24,ha=((gmst*15+LON)*rad-ra);
    var lat=LAT*rad;
    var alt=Math.asin(Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(ha));
    var az=Math.atan2(Math.sin(ha),Math.cos(ha)*Math.sin(lat)-Math.tan(dec)*Math.cos(lat))/rad+180;
    return {alt:alt/rad,az:(az+360)%360};
  }
  function mix(a,b,t){a=parseInt(a.slice(1),16);b=parseInt(b.slice(1),16);t=Math.max(0,Math.min(1,t));
    var r=Math.round((a>>16)+(((b>>16)-(a>>16))*t)),g=Math.round((a>>8&255)+(((b>>8&255)-(a>>8&255))*t)),bl=Math.round((a&255)+(((b&255)-(a&255))*t));
    return '#'+((1<<24)+(r<<16)+(g<<8)+bl).toString(16).slice(1)}
  var NACHT=['#0d1830','#233757'],SCHEM=['#3b4f7a','#eda56e'],DAG=['#8fbfe2','#e6eef2'];
  function lucht(alt){
    if(alt<=-8)return NACHT;
    if(alt<=0){var t=(alt+8)/8;return [mix(NACHT[0],SCHEM[0],t),mix(NACHT[1],SCHEM[1],t)]}
    if(alt<=8){var u=alt/8;return [mix(SCHEM[0],DAG[0],u),mix(SCHEM[1],DAG[1],u)]}
    return DAG;
  }
  var sun=$('#sc-sun',sc),moon=$('#sc-moon',sc),stars=$('#sc-stars',sc),s0=$('#sc-s0',sc),s1=$('#sc-s1',sc);
  function teken(){
    var p=zon(Date.now()),alt=p.alt;
    var x=300+(180-p.az)*(260/90); // kijkrichting noord: oost rechts, west links
    var y=alt<=0?330-alt*14:alt<6?330-alt*30:150-120*Math.pow(Math.min(1,(alt-6)/58),.7);
    sun.setAttribute('transform','translate('+x.toFixed(1)+' '+y.toFixed(1)+')');
    var c=lucht(alt);s0.setAttribute('stop-color',c[0]);s1.setAttribute('stop-color',c[1]);
    var nacht=alt<-3;
    sc.classList.toggle('night',nacht);sc.classList.toggle('sun-up',alt>0);
    stars.setAttribute('opacity',Math.max(0,Math.min(1,(-alt-4)/6)).toFixed(2));
    moon.setAttribute('opacity',nacht?'1':'0');moon.setAttribute('transform','translate(470 86)');
  }
  teken();setInterval(teken,60000);

  // cijfers van gisteren uit het thuis-blok op dezelfde pagina
  function k(n){var e=$('[data-k="'+n+'"]');return e?e.textContent.replace(/\s+/g,' ').trim():''}
  function getal(s){var m=s.match(/[\d.]+(,\d+)?/);return m?m[0]:''}
  var labels={zon:getal(k('zon'))?'Zon gisteren '+getal(k('zon'))+' kWh':'',
    bat:k('bat-soc')?'Batterij '+k('bat-soc'):'',
    net:getal(k('net-in'))?'Net '+getal(k('net-in'))+' kWh':'',
    wp:k('wp-cop')&&k('wp-cop')!=='–'?'Warmtepomp COP '+k('wp-cop'):'Warmtepomp',
    huis:getal(k('huis'))?'Huis '+getal(k('huis'))+' kWh':''};
  function maat(){$$('[data-sc]',sc).forEach(function(t){
    var g=t.parentNode;if(g.style.display==='none')return;
    if(!g.dataset.x){var m=(g.getAttribute('transform')||'').match(/translate\(([\d.]+) ([\d.]+)\)/);if(!m)return;g.dataset.x=m[1];g.dataset.y=m[2]}
    try{var w=Math.ceil(t.getComputedTextLength()+42),x=Math.min(+g.dataset.x,588-w);
      g.querySelector('rect').setAttribute('width',w);g.setAttribute('transform','translate('+Math.max(8,x)+' '+g.dataset.y+')')}catch(e){}
  })}
  $$('[data-sc]',sc).forEach(function(t){
    var v=labels[t.getAttribute('data-sc')];
    if(!v){t.parentNode.style.display='none';return}
    t.textContent=v;
  });
  maat();window.addEventListener('resize',maat);if(document.fonts)document.fonts.ready.then(maat);
  var soc=parseFloat(k('bat-soc'));
  if(!isNaN(soc))$('#sc-soc',sc).setAttribute('stroke-dasharray',soc+' 100');
  if($('.eapp.on'))sc.classList.add('wp-on');
  var cap=$('[data-scene-cap]');
  if(cap)cap.textContent='Tekening, geen foto. De lucht volgt nu de tijd in Heerhugowaard; de cijfers zijn van gisteren, uit Home Assistant.';

  // lichte kanteling bij bewegen
  var fig=sc.parentNode;
  if(!reduce&&window.matchMedia('(pointer:fine)').matches){
    fig.addEventListener('pointermove',function(e){var r=fig.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;
      sc.style.setProperty('--ry',(px*6).toFixed(2)+'deg');sc.style.setProperty('--rx',(-py*5).toFixed(2)+'deg')});
    fig.addEventListener('pointerleave',function(){sc.style.setProperty('--ry','0deg');sc.style.setProperty('--rx','0deg')});
  }
  if(reduce&&sc.pauseAnimations)sc.pauseAnimations();
})();

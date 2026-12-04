(function(){
  'use strict';
  var doc=document, root=doc.documentElement;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine=window.matchMedia('(pointer: fine)').matches;
  function $(s,c){return (c||doc).querySelector(s)}
  function $$(s,c){return Array.prototype.slice.call((c||doc).querySelectorAll(s))}
  function store(k,v){try{if(v===undefined)return sessionStorage.getItem(k);if(v===null)sessionStorage.removeItem(k);else sessionStorage.setItem(k,v)}catch(e){return null}}

  /* ---------- переход между страницами ---------- */
  var pt=$('#pt'), entering=root.classList.contains('pt-in');
  function endEnter(){
    if(!pt)return;
    root.classList.remove('pt-in');pt.classList.remove('go');pt.classList.add('out');
  }
  if(entering&&!reduce){store('v4pt',null);void pt.offsetWidth;setTimeout(endEnter,380)}
  else if(pt){pt.classList.add('out');root.classList.remove('pt-in')}
  window.addEventListener('pageshow',function(e){
    if(e.persisted&&pt){root.classList.remove('pt-in');pt.classList.remove('go');pt.classList.add('out')}
  });
  doc.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href]');
    if(!a||reduce||!pt)return;
    var h=a.getAttribute('href');
    if(!h||h.charAt(0)==='#'||a.target==='_blank'||a.hasAttribute('download')||/^(https?:|mailto:|tel:|javascript:)/i.test(h))return;
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button>0)return;
    if(a.href===location.href.split('#')[0])return;
    e.preventDefault();
    store('v4pt','1');
    pt.classList.remove('out');void pt.offsetWidth;pt.classList.add('go');
    var dest=a.href;
    setTimeout(function(){location.href=dest},820);
  });

  /* ---------- позвоночник ---------- */
  var spines=[];
  function buildSpine(svg){
    var NS='http://www.w3.org/2000/svg', n=+svg.getAttribute('data-n')||20, items=[];
    var d='M100 24C14 120 14 230 100 305S186 480 100 576';
    var path=doc.createElementNS(NS,'path');
    path.setAttribute('d',d);path.setAttribute('class','v-core');svg.appendChild(path);
    var L=path.getTotalLength();
    function mk(tag,cls,w,h){var r=doc.createElementNS(NS,tag);r.setAttribute('x',-w/2);r.setAttribute('y',-h/2);r.setAttribute('width',w);r.setAttribute('height',h);r.setAttribute('rx',h/2.6);r.setAttribute('class',cls);return r}
    for(var i=0;i<n;i++){
      var t=i/(n-1), s=L*(.02+.96*t);
      var p=path.getPointAtLength(s), q=path.getPointAtLength(Math.min(L,s+1)), p0=path.getPointAtLength(Math.max(0,s-1));
      var ang=Math.atan2(q.y-p0.y,q.x-p0.x)*180/Math.PI;
      var w=30+34*t, h=17+7*t;
      var g=doc.createElementNS(NS,'g');
      g.setAttribute('transform','translate('+p.x.toFixed(1)+' '+p.y.toFixed(1)+') rotate('+(ang-90).toFixed(1)+')');
      var r2=mk('rect','v-glow',w,h);r2.style.animationDelay=(i*0.16).toFixed(2)+'s';
      var r3=mk('rect','v-sc',w,h);
      var c=doc.createElementNS(NS,'circle');
      c.setAttribute('r',1.6);c.setAttribute('cy',-h/2-5);c.setAttribute('class','v-pin');
      g.appendChild(mk('rect','v-base',w,h));g.appendChild(r2);g.appendChild(r3);g.appendChild(c);svg.appendChild(g);
      items.push(r3);
    }
    spines.push(items);
  }
  $$('svg.spine').forEach(buildSpine);

  /* боковая шкала прокрутки */
  var rail=null, railItems=[];
  (function(){
    rail=doc.createElement('div');rail.className='rail';rail.setAttribute('aria-hidden','true');
    for(var i=0;i<18;i++){var b=doc.createElement('i');rail.appendChild(b);railItems.push(b)}
    doc.body.appendChild(rail);
  })();

  /* ---------- «расшифровка» заголовков ---------- */
  if(!reduce){
    $$('.dec').forEach(function(el){
      var txt=el.textContent, idx=0;
      el.setAttribute('aria-label',txt);
      el.textContent='';
      txt.split(' ').forEach(function(word,wi){
        var w=doc.createElement('span');w.className='w';w.setAttribute('aria-hidden','true');
        word.split('').forEach(function(ch){
          var s=doc.createElement('span');s.className='ch';s.textContent=ch;s.style.setProperty('--i',idx++);w.appendChild(s);
        });
        if(wi)el.appendChild(doc.createTextNode(' '));
        el.appendChild(w);
      });
    });
  }

  /* ---------- счётчики-«табло» ---------- */
  $$('.cn .num').forEach(function(el){
    var v=String(el.getAttribute('data-count')||el.textContent).trim();
    el.textContent='';el.setAttribute('aria-label',v);
    v.split('').forEach(function(d){
      var reel=doc.createElement('span');reel.className='reel';reel.setAttribute('aria-hidden','true');
      var col=doc.createElement('div');col.style.setProperty('--n',d);
      for(var i=0;i<10;i++){var s=doc.createElement('span');s.textContent=i;col.appendChild(s)}
      reel.appendChild(col);el.appendChild(reel);
    });
  });

  /* ---------- пульс-линии (кардиограмма) ---------- */
  $$('.pulse').forEach(function(s){s.setAttribute('aria-hidden','true')});

  /* ---------- линии сетки ---------- */
  if(!reduce){
    $$('.hero,.ph').forEach(function(box){
      [18,38,58,78].forEach(function(x,i){var l=doc.createElement('i');l.className='dl v';l.style.left=x+'%';l.style.animationDelay=(.3+i*.18)+'s';box.insertBefore(l,box.firstChild.nextSibling)});
      [30,66].forEach(function(y,i){var l=doc.createElement('i');l.className='dl h';l.style.top=y+'%';l.style.animationDelay=(.6+i*.25)+'s';box.insertBefore(l,box.firstChild.nextSibling)});
    });
  }

  /* ---------- появление блоков ---------- */
  $$('[data-stagger]').forEach(function(p){
    $$(':scope > .rv',p).forEach(function(c,i){c.style.setProperty('--d',(i*0.07).toFixed(2)+'s')});
  });
  var ready=false;
  var targets=$$('.rv,.ln,.pulse,.dec');
  function show(t,i){if(t.classList.contains('in'))return;if(i&&!t.style.getPropertyValue('--d'))t.style.setProperty('--d',(i*0.08).toFixed(2)+'s');t.classList.add('in')}
  function sweep(){
    if(!ready)return;
    var h=window.innerHeight*.95, i=0;
    targets.forEach(function(t){
      if(!t.classList.contains('in')&&t.getBoundingClientRect().top<h){show(t,i%5);i++}
    });
  }
  var io=null;
  if('IntersectionObserver' in window){
    io=new IntersectionObserver(function(es){
      if(!ready)return;
      es.forEach(function(e){if(e.isIntersecting){show(e.target);io.unobserve(e.target)}});
    },{threshold:.1,rootMargin:'0px 0px -4% 0px'});
    targets.forEach(function(t){io.observe(t)});
  }
  window.addEventListener('scroll',sweep,{passive:true});
  window.addEventListener('load',sweep);
  window.addEventListener('resize',sweep);
  setTimeout(function(){ready=true;sweep();
    if(io)targets.forEach(function(t){io.unobserve(t);if(!t.classList.contains('in'))io.observe(t)});
  },reduce?0:(entering?900:160));
  setTimeout(function(){ready=true;sweep()},2000);

  /* ---------- прокрутка: шапка, прогресс, параллакс, позвонки ---------- */
  var hdr=$('#hdr'), prog=$('#prog'), vid=$('.hero-vid'), hero=$('.hero'), ticking=false;
  function frame(){
    ticking=false;
    var y=window.pageYOffset, H=Math.max(1,root.scrollHeight-window.innerHeight), p=Math.min(1,Math.max(0,y/H));
    hdr.classList.toggle('solid',y>24);
    if(prog)prog.style.transform='scaleX('+p.toFixed(4)+')';
    if(vid&&!reduce&&hero&&y<hero.offsetHeight)vid.style.transform='translate3d(0,'+(y*.2).toFixed(1)+'px,0)';
    var ri=Math.round(p*(railItems.length-1));
    railItems.forEach(function(el,i){el.classList.toggle('on',i===ri);el.classList.toggle('near',Math.abs(i-ri)===1)});
    spines.forEach(function(items){
      var k=Math.round(p*(items.length-1));
      items.forEach(function(el,i){el.classList.toggle('on',i===k)});
    });
  }
  window.addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(frame)}},{passive:true});
  window.addEventListener('resize',frame);
  frame();

  /* ---------- мобильное меню ---------- */
  var mnav=$('#mnav'), mb=$('#menuBtn');
  function menu(o){
    mnav.classList.toggle('open',o);mnav.setAttribute('aria-hidden',o?'false':'true');
    mb.setAttribute('aria-expanded',o?'true':'false');doc.body.style.overflow=o?'hidden':'';
    if(o)setTimeout(function(){$('#mnavX').focus()},50);else if(doc.activeElement&&mnav.contains(doc.activeElement))mb.focus();
  }
  mb.addEventListener('click',function(){menu(true)});
  $('#mnavX').addEventListener('click',function(){menu(false)});
  var mw=window.matchMedia('(min-width:980px)');
  if(mw.addEventListener)mw.addEventListener('change',function(){if(mw.matches&&mnav.classList.contains('open'))menu(false)});

  /* ---------- язык (визуально) ---------- */
  $$('.lang button').forEach(function(b){b.addEventListener('click',function(){
    $$('.lang button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
  })});

  /* ---------- «сейчас открыто» (время Душанбе, UTC+5) ---------- */
  var SCH={1:[480,1020],2:[480,1020],3:[480,1020],4:[480,1020],5:[480,1020],6:[480,720],0:null};
  var DN=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];
  function hm(m){return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2)}
  function status(){
    var t=new Date(Date.now()+5*3600*1000), d=t.getUTCDay(), m=t.getUTCHours()*60+t.getUTCMinutes();
    var s=SCH[d];
    if(s&&m>=s[0]&&m<s[1])return {open:true,day:d,main:'Сейчас открыто',sub:'до '+hm(s[1])+' · время Душанбе'};
    for(var k=0;k<8;k++){
      var dd=(d+k)%7, ss=SCH[dd];
      if(ss&&(k>0||m<ss[0])){return {open:false,day:d,main:'Сейчас закрыто',sub:'откроется '+(k===0?'сегодня':k===1?'завтра':DN[dd])+' в '+hm(ss[0])}}
    }
    return {open:false,day:d,main:'Сейчас закрыто',sub:''};
  }
  var S=status();
  $$('[data-status]').forEach(function(el){
    el.textContent=S.main;
    var box=el.closest('.st,.stw');if(box)box.classList.toggle('closed',!S.open);
    var sub=$('[data-status-sub]',box||doc);if(sub)sub.textContent=S.sub;
  });
  $$('.hours li').forEach(function(li){if(+li.getAttribute('data-d')===S.day)li.classList.add('today')});

  /* ---------- плитки: рамка-бегунок, свечение и наклон ---------- */
  $$('.bx').forEach(function(el){var g=doc.createElement('i');g.className='gl';g.setAttribute('aria-hidden','true');el.appendChild(g)});
  if(fine&&!reduce){
    $$('.bx').forEach(function(el){
      var tilt=el.hasAttribute('data-tilt');
      el.addEventListener('mousemove',function(e){
        var r=el.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top;
        el.style.setProperty('--mx',x.toFixed(0)+'px');el.style.setProperty('--my',y.toFixed(0)+'px');
        if(tilt&&el.classList.contains('in')){
          el.style.transition='transform .15s ease-out';
          el.style.transform='perspective(900px) rotateX('+(((r.height/2-y)/r.height)*6).toFixed(2)+'deg) rotateY('+(((x-r.width/2)/r.width)*8).toFixed(2)+'deg) translateZ(0)';
        }
      });
      el.addEventListener('mouseleave',function(){
        if(!tilt)return;
        el.style.transition='transform .7s cubic-bezier(.2,.7,.1,1)';el.style.transform='';
        setTimeout(function(){el.style.transition=''},700);
      });
    });
  }

  /* ---------- курсор-кружок и магнитные кнопки ---------- */
  if(fine&&!reduce){
    var cur=$('#cur'), dot=$('#curd'), mx=0,my=0,cx=0,cy=0;
    doc.body.classList.add('cur-on');
    window.addEventListener('mousemove',function(e){mx=e.clientX;my=e.clientY;cur.classList.add('on');dot.classList.add('on');dot.style.transform='translate3d('+mx+'px,'+my+'px,0)'});
    doc.addEventListener('mouseleave',function(){cur.classList.remove('on');dot.classList.remove('on')});
    doc.addEventListener('mouseover',function(e){cur.classList.toggle('big2',!!(e.target.closest&&e.target.closest('a,button,.bx,input,select')))});
    (function loop(){cx+=(mx-cx)*.2;cy+=(my-cy)*.2;cur.style.transform='translate3d('+cx.toFixed(1)+'px,'+cy.toFixed(1)+'px,0)';requestAnimationFrame(loop)})();
    $$('.mag').forEach(function(el){
      el.addEventListener('mousemove',function(e){
        var r=el.getBoundingClientRect();
        el.style.transform='translate3d('+((e.clientX-r.left-r.width/2)*.28).toFixed(1)+'px,'+((e.clientY-r.top-r.height/2)*.28).toFixed(1)+'px,0)';
      });
      el.addEventListener('mouseleave',function(){
        el.style.transition='transform .6s cubic-bezier(.2,.7,.1,1),background-color .35s,color .35s,border-color .35s,box-shadow .35s';
        el.style.transform='';setTimeout(function(){el.style.transition=''},600);
      });
    });
  }

  /* ---------- анимированная переписка ---------- */
  var chat=$('#chat');
  if(chat&&!reduce){
    var msgs=$$('.msg',chat), typing=$('.typing',chat), seq=[], timers=[];
    function later(fn,ms){timers.push(setTimeout(fn,ms))}
    function run(){
      msgs.forEach(function(m){m.classList.remove('show')});
      typing.classList.remove('on');
      var t=500;
      msgs.forEach(function(m){
        var cl=m.classList.contains('cl');
        if(cl){later(function(){typing.classList.add('on')},t);t+=1400;later(function(){typing.classList.remove('on');m.classList.add('show')},t);t+=1300}
        else{later(function(){m.classList.add('show')},t);t+=1200}
      });
      later(run,t+3200);
    }
    var started=false;
    var go=function(){if(started)return;started=true;run()};
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)go()})},{threshold:.2}).observe(chat);
    } else go();
    setTimeout(function(){var r=chat.getBoundingClientRect();if(r.top<window.innerHeight)go()},1800);
  }

  /* ---------- отзывы (карусель) ---------- */
  var revs=$$('.rev');
  if(revs.length){
    var ri=0, rt=null, rbox=$('#revs'), rpaused=false;
    var rshow=function(n){
      ri=(n+revs.length)%revs.length;
      revs.forEach(function(r,i){r.classList.toggle('on',i===ri)});
      $('#rCount').textContent='0'+(ri+1)+' / 0'+revs.length;
      clearTimeout(rt);
      if(!reduce)rt=setTimeout(function(){rshow(rpaused?ri:ri+1)},7000);
    };
    $('#rPrev').addEventListener('click',function(){rshow(ri-1)});
    $('#rNext').addEventListener('click',function(){rshow(ri+1)});
    rbox.addEventListener('mouseenter',function(){rpaused=true});
    rbox.addEventListener('mouseleave',function(){rpaused=false});
    rshow(0);
  }

  /* ---------- фильтр врачей с анимированной перестановкой (FLIP) ---------- */
  var chips=$$('.chip'), cards=$$('.dc');
  if(chips.length){
    chips.forEach(function(ch){
      ch.addEventListener('click',function(){
        chips.forEach(function(x){x.setAttribute('aria-pressed',x===ch?'true':'false')});
        var f=ch.getAttribute('data-f'), first=cards.map(function(c){return c.classList.contains('gone')?null:c.getBoundingClientRect()});
        cards.forEach(function(c){
          var ok=f==='all'||(c.getAttribute('data-g')||'').split(' ').indexOf(f)>-1;
          c.classList.toggle('gone',!ok);
        });
        if(reduce||!doc.body.animate)return;
        cards.forEach(function(c,i){
          if(c.classList.contains('gone'))return;
          var r=c.getBoundingClientRect(), a=first[i];
          if(a){
            var dx=a.left-r.left, dy=a.top-r.top;
            if(dx||dy)c.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'none'}],{duration:520,easing:'cubic-bezier(.2,.7,.1,1)'});
          } else {
            c.animate([{opacity:0,transform:'scale(.9)'},{opacity:1,transform:'none'}],{duration:480,easing:'cubic-bezier(.2,.7,.1,1)'});
          }
        });
      });
    });
  }

  /* ---------- модальное окно записи ---------- */
  var modal=$('#modal'), form=$('#form'), card=$('.m-card',modal), lastFocus=null;
  function openM(svc){
    lastFocus=doc.activeElement;
    if(mnav.classList.contains('open')){mnav.classList.remove('open');mnav.setAttribute('aria-hidden','true');mb.setAttribute('aria-expanded','false')}
    card.classList.remove('sent');form.reset();
    if(svc){var sel=$('select',form);for(var i=0;i<sel.options.length;i++)if(sel.options[i].value===svc)sel.selectedIndex=i}
    modal.classList.add('open');modal.setAttribute('aria-hidden','false');doc.body.style.overflow='hidden';
    setTimeout(function(){$('input',form).focus()},200);
  }
  function closeM(){
    modal.classList.remove('open');modal.setAttribute('aria-hidden','true');doc.body.style.overflow='';
    if(lastFocus&&lastFocus.focus)lastFocus.focus();
  }
  $$('[data-open]').forEach(function(b){b.addEventListener('click',function(){openM(b.getAttribute('data-svc'))})});
  $('#mClose').addEventListener('click',closeM);
  $('#mDone').addEventListener('click',closeM);
  modal.addEventListener('mousedown',function(e){if(e.target===modal)closeM()});
  doc.addEventListener('keydown',function(e){
    if(e.key==='Escape'){if(modal.classList.contains('open'))closeM();else if(mnav.classList.contains('open'))menu(false)}
    if(e.key==='Tab'&&modal.classList.contains('open')){
      var f=$$('button,input,select,a[href]',modal).filter(function(x){return !x.disabled&&x.offsetParent!==null});
      var first=f[0], last=f[f.length-1];
      if(e.shiftKey&&doc.activeElement===first){e.preventDefault();last.focus()}
      else if(!e.shiftKey&&doc.activeElement===last){e.preventDefault();first.focus()}
    }
  });
  form.addEventListener('submit',function(e){
    e.preventDefault(); /* макет: ничего не отправляется */
    card.classList.add('sent');
    setTimeout(function(){$('#mDone').focus()},60);
  });
})();

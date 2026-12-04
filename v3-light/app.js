(function(){
  'use strict';
  var doc=document, root=doc.documentElement;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine=window.matchMedia('(pointer: fine)').matches;
  function $(s,c){return (c||doc).querySelector(s)}
  function $$(s,c){return Array.prototype.slice.call((c||doc).querySelectorAll(s))}

  /* построчное появление заголовков (шторка уходит ~1 c) */
  function startLines(){$$('.ln').forEach(function(l,i){
    if(l.closest('.rv'))return;
    setTimeout(function(){l.classList.add('in')},i*150);
  })}
  if(reduce){startLines()}else{setTimeout(startLines,700)}

  /* появление блоков при скролле + подстраховка */
  var targets=$$('.rv,.rule');
  $$('.rv .ln').forEach(function(l){targets.push(l)});
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);counters(e.target)}});
    },{threshold:.12,rootMargin:'0px 0px -4% 0px'});
    targets.forEach(function(t){io.observe(t)});
  } else targets.forEach(function(t){t.classList.add('in');counters(t)});
  function sweep(){
    var h=window.innerHeight*.95;
    targets.forEach(function(t){if(!t.classList.contains('in')&&t.getBoundingClientRect().top<h){t.classList.add('in');counters(t)}});
  }
  window.addEventListener('load',sweep);
  window.addEventListener('resize',sweep);
  setTimeout(sweep,400);

  /* счётчики цифр */
  function counters(t){
    $$('[data-count]',t).forEach(function(c){
      if(c.dataset.done)return;c.dataset.done='1';
      var to=+c.dataset.count;
      if(reduce){c.textContent=to;return}
      var t0=performance.now(),dur=1400;
      setTimeout(function(){c.textContent=to},dur+400);
      (function step(now){
        var p=Math.max(0,Math.min(1,(now-t0)/dur));
        c.textContent=Math.round(to*(1-Math.pow(1-p,3)));
        if(p<1)requestAnimationFrame(step);
      })(t0);
    });
  }

  /* прогресс скролла, параллакс арки */
  var progress=$('#progress'), archV=$('.arch video'), ticking=false;
  var decos=$$('.deco');
  function frame(){
    ticking=false;
    var y=window.pageYOffset, H=root.scrollHeight-window.innerHeight;
    if(progress)progress.style.transform='scaleX('+(H>0?y/H:0)+')';
    if(archV&&!reduce){
      var r=archV.parentNode.getBoundingClientRect(), vh=window.innerHeight;
      var p=((r.top+r.height/2)-vh/2)/vh;
      archV.style.transform='translate3d(0,'+(p*-28).toFixed(1)+'px,0) scale(1.04)';
    }
  }
  function req(){if(!ticking){ticking=true;requestAnimationFrame(frame)}}
  window.addEventListener('scroll',function(){req();sweep()},{passive:true});
  window.addEventListener('resize',req);
  frame();
  $$('video').forEach(function(v){var p=v.play&&v.play();if(p&&p.catch)p.catch(function(){})});

  /* статус «сейчас открыто» по времени Душанбе (UTC+5) */
  var DAYS=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];
  var HRS={1:[8,17],2:[8,17],3:[8,17],4:[8,17],5:[8,17],6:[8,12]};
  function fmt(h){return (h<10?'0':'')+h+':00'}
  function dushanbe(){var n=new Date();return new Date(n.getTime()+n.getTimezoneOffset()*60000+5*3600000)}
  function status(){
    var d=dushanbe(), day=d.getDay(), h=d.getHours()+d.getMinutes()/60, t=HRS[day];
    if(t&&h>=t[0]&&h<t[1])return {open:true,text:'Сейчас открыто · до '+fmt(t[1])};
    for(var i=0;i<8;i++){
      var dd=(day+i)%7, th=HRS[dd];
      if(th&&(i>0||h<th[0])){
        var when=i===0?'сегодня':(i===1?'завтра':DAYS[dd]);
        return {open:false,text:'Сейчас закрыто · откроемся '+when+' в '+fmt(th[0])};
      }
    }
    return {open:false,text:'Сейчас закрыто'};
  }
  var st=status();
  $$('[data-status]').forEach(function(el){
    el.classList.toggle('is-open',st.open);
    var tx=$('.st-t',el);if(tx)tx.textContent=st.text;
  });
  var today=dushanbe().getDay();
  $$('.hrs li').forEach(function(li){if(+li.dataset.day===today)li.classList.add('today')});

  /* мобильное меню */
  var mnav=$('#mnav'), mb=$('#menuBtn');
  function menu(o){mnav.classList.toggle('open',o);mnav.setAttribute('aria-hidden',!o);mb.setAttribute('aria-expanded',o);doc.body.style.overflow=o?'hidden':''}
  mb.addEventListener('click',function(){menu(true);setTimeout(function(){$('#mnavX').focus()},50)});
  $('#mnavX').addEventListener('click',function(){menu(false);mb.focus()});

  /* язык (только визуально) */
  $$('.lang button').forEach(function(b){b.addEventListener('click',function(){
    $$('.lang button').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});
  })});

  /* анимированная переписка */
  var chat=$('#chat');
  if(chat){
    var bs=$$('.bub',chat), dots='<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>', reply=bs[1]?bs[1].getAttribute('data-t'):'';
    if(reduce){chat.classList.add('nochat')}
    else{
      var seen=false, tm=[];
      var later=function(f,ms){tm.push(setTimeout(f,ms))};
      var run=function(){
        bs.forEach(function(b){b.classList.remove('show')});
        bs[1].innerHTML=dots;
        later(function(){bs[0].classList.add('show')},500);
        later(function(){bs[1].classList.add('show')},1500);
        later(function(){bs[1].textContent=reply},3000);
        later(function(){bs[2].classList.add('show')},4200);
        later(run,9000);
      };
      var co=new IntersectionObserver(function(es){
        if(es[0].isIntersecting&&!seen){seen=true;run()}
      },{threshold:.3});
      co.observe(chat);
    }
  }

  /* карусель отзывов */
  var slides=$$('.q-slide');
  if(slides.length){
    var qi=0, qc=$('#qCount');
    var show=function(n){
      qi=(n+slides.length)%slides.length;
      slides.forEach(function(s,i){s.classList.toggle('on',i===qi)});
      if(qc)qc.textContent='0'+(qi+1)+' / 0'+slides.length;
    };
    $('#qPrev').addEventListener('click',function(){show(qi-1)});
    $('#qNext').addEventListener('click',function(){show(qi+1)});
    if(!reduce)setInterval(function(){if(!doc.hidden&&!$('.rvw:hover'))show(qi+1)},7000);
  }

  /* фильтр врачей с анимированной перестановкой (FLIP) */
  var chips=$$('.fc'), cards=$$('.doc');
  chips.forEach(function(c){c.addEventListener('click',function(){
    chips.forEach(function(x){x.setAttribute('aria-pressed',String(x===c))});
    var tag=c.dataset.f, first=cards.map(function(d){return d.hidden?null:d.getBoundingClientRect()});
    cards.forEach(function(d){
      var ok=tag==='all'||d.classList.contains('doc-cta')||(d.dataset.tag===tag);
      d.hidden=!ok;
    });
    if(reduce)return;
    cards.forEach(function(d,i){
      if(d.hidden)return;
      var r=d.getBoundingClientRect(), f=first[i];
      d.style.transition='none';
      if(f){d.style.transform='translate('+(f.left-r.left)+'px,'+(f.top-r.top)+'px)'}
      else{d.style.transform='scale(.85)';d.style.opacity='0'}
      void d.offsetWidth;
      d.style.transition='transform .7s cubic-bezier(.2,.7,.1,1),opacity .6s';
      d.style.transform='';d.style.opacity='';
      setTimeout(function(){d.style.transition=''},760);
    });
  })});

  /* 3D-наклон карточек за курсором + блик */
  if(fine&&!reduce){
    $$('.tilt').forEach(function(el){
      el.addEventListener('mousemove',function(e){
        var r=el.getBoundingClientRect(), x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
        el.style.transform='perspective(900px) rotateX('+((.5-y)*6).toFixed(2)+'deg) rotateY('+((x-.5)*8).toFixed(2)+'deg) translateZ(0)';
        el.style.setProperty('--mx',(x*100)+'%');el.style.setProperty('--my',(y*100)+'%');
      });
      el.addEventListener('mouseleave',function(){el.style.transform=''});
    });
  }

  /* курсор-кружок и магнитные кнопки */
  var cur=$('#cur'), mx=0, my=0, cx=0, cy=0;
  if(fine&&!reduce&&cur){
    doc.body.classList.add('cur-on');
    window.addEventListener('mousemove',function(e){mx=e.clientX;my=e.clientY;cur.classList.add('on')});
    $$('a,button,input,select,label').forEach(function(el){
      el.addEventListener('mouseenter',function(){cur.classList.add('big2')});
      el.addEventListener('mouseleave',function(){cur.classList.remove('big2')});
    });
    doc.addEventListener('mouseleave',function(){cur.classList.remove('on')});
    (function loop(){
      cx+=(mx-cx)*.22;cy+=(my-cy)*.22;
      cur.style.transform='translate3d('+cx.toFixed(1)+'px,'+cy.toFixed(1)+'px,0)';
      requestAnimationFrame(loop);
    })();
    $$('.mag').forEach(function(el){
      el.addEventListener('mousemove',function(e){
        var r=el.getBoundingClientRect();
        var x=(e.clientX-r.left-r.width/2)*.28, y=(e.clientY-r.top-r.height/2)*.28;
        el.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0)';
      });
      el.addEventListener('mouseleave',function(){el.style.transform=''});
    });
  }

  /* модальное окно записи */
  var modal=$('#modal'), lastFocus=null, done=$('#mDone'), form=$('#form'), sel=$('select',form);
  function openM(src){
    lastFocus=doc.activeElement;menu(false);
    done.classList.remove('show');form.style.display='';
    var d=src&&src.getAttribute&&src.getAttribute('data-dir');
    if(d){$$('option',sel).forEach(function(o){if(o.textContent===d)sel.value=o.value})}
    modal.classList.add('open');modal.setAttribute('aria-hidden','false');doc.body.style.overflow='hidden';
    setTimeout(function(){$('input',form).focus()},200);
  }
  function closeM(){
    modal.classList.remove('open');modal.setAttribute('aria-hidden','true');doc.body.style.overflow='';
    if(lastFocus&&lastFocus.focus)lastFocus.focus();
  }
  $$('[data-open]').forEach(function(b){b.addEventListener('click',function(){openM(b)})});
  $('#mClose').addEventListener('click',closeM);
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
    form.style.display='none';
    done.classList.remove('show');void done.offsetWidth;done.classList.add('show');
  });

  /* шторка при переходе между страницами */
  var curtains=$$('.curtain');
  if(curtains.length&&!reduce)setTimeout(function(){curtains.forEach(function(c){c.style.display='none'})},2800);
  if(!reduce){
    doc.addEventListener('click',function(e){
      var a=e.target.closest&&e.target.closest('a[href]');
      if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      if(a.target&&a.target!=='_self')return;
      var h=a.getAttribute('href');
      if(!h||h.charAt(0)==='#'||!/^[\w-]+\.html(#.*)?$/.test(h))return;
      if(a.getAttribute('aria-current')==='page'){e.preventDefault();return}
      e.preventDefault();
      menu(false);
      curtains.forEach(function(c){c.style.display=''});
      root.classList.add('leaving');
      setTimeout(function(){window.location.href=a.href},760);
    });
    window.addEventListener('pageshow',function(e){if(e.persisted){root.classList.remove('leaving');curtains.forEach(function(c){c.style.display='none'})}});
  }
})();

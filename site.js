// Shared by every page. Works with both looks: site.css (menu, .cta-row, a.more cards) and new-look.css (.get lines). Reads only the browser's user agent and touch support.
// Nothing is sent or stored.
(function(){
  // The older look's menu closes with Escape (focus goes back to its button) and on a tap or click outside it.
  var menu=document.querySelector('header.site details.menu');
  if(menu){
    document.addEventListener('keydown',function(e){
      if(e.key!=='Escape'||!menu.open)return;
      menu.open=false;menu.querySelector('summary').focus();
    });
    document.addEventListener('pointerdown',function(e){if(menu.open&&!menu.contains(e.target))menu.open=false;});
  }

  // On an iPhone or iPad there is no app to download, so the "get the app" buttons lead to something that works
  // today: the sample report, or the iPhone page where the button says data-iph="beta". The home page and
  // the download page do this themselves.
  var ua=navigator.userAgent||'';
  if(!(/iPhone|iPad|iPod/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)))return;
  if(document.documentElement.getAttribute('data-beta')==='closed')return;
  var row=null;
  document.querySelectorAll('#main .cta-row a[href="download.html"],#main .get a[href="download.html"],#main a.button[href="download.html"],#main a[data-iph="beta"]').forEach(function(b){
    var beta=b.getAttribute('data-iph')==='beta';
    b.textContent=beta?'About the iPhone app':'Read a sample report';
    b.href=beta?'iphone.html':'sample-report.html';
    row=row||b.closest('.cta-row,.get');
  });
  document.querySelectorAll('#main a.more[href="download.html"]').forEach(function(c){
    var t=c.querySelector('strong'),s=c.querySelector('span');
    if(!t||!s||t.textContent!=='Get the free app')return;
    t.textContent='About the iPhone app';s.textContent='Coming to TestFlight, Apple’s app for test versions. No date yet.';
    c.href='iphone.html';
  });
  var line=document.getElementById('iphLine');
  if(line)line.hidden=false;
  else if(row){
    var plain=row.classList.contains('get');
    line=document.createElement('p');
    if(!plain){line.className='hp-note iph-line';line.style.marginTop='14px';}
    line.innerHTML=(plain?'If you’re on an iPhone, the app is <a':'<strong>On an iPhone?</strong> The app is <a')+' href="iphone.html">coming to TestFlight</a>, Apple’s app for test versions. I’m waiting on Apple and don’t have a date yet. The demo, the sample report and the <a href="guide-check-used-car.html#checklist">free checklist</a> work in your browser now.';
    row.insertAdjacentElement('afterend',line);
  }
})();

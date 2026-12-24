/* Consent-gated public-site analytics. Never add to /app/ (signed-in web app).
   Nothing loads until the visitor accepts. Decline = no GA, no Meta, no cookies. */
(function(){
  var GA_ID='G-CNDGGZZ8LM', PIXEL_ID='1436171911604906', KEY='md-tracking-consent';
  // Cookie settings control in footer: clears consent and reloads so banner reappears
  try{var foot=document.querySelector('.foot-bottom')||document.querySelector('footer'); if(foot){var cs=document.createElement('button');cs.type='button';cs.textContent='Cookie settings';cs.style.cssText='background:none;border:0;color:inherit;font:inherit;font-weight:700;text-decoration:underline;text-underline-offset:4px;cursor:pointer;padding:9px 0';cs.addEventListener('click',function(){try{localStorage.removeItem(KEY)}catch(e){} location.reload()}); foot.appendChild(cs);}}catch(e){}
  var choice=null;
  try{choice=localStorage.getItem(KEY)}catch(e){}
  function track(gaEvent,metaEvent,custom){
    if(window.gtag)gtag('event',gaEvent,{event_category:'funnel'});
    if(window.fbq){if(custom)fbq('trackCustom',metaEvent);else fbq('track',metaEvent,{content_name:gaEvent});}
  }
  function loadTracking(){
    var s=document.createElement('script');s.async=true;
    s.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID;
    document.head.appendChild(s);
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){dataLayer.push(arguments)};
    gtag('js',new Date());
    gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});
    gtag('consent','update',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});
    gtag('config',GA_ID,{anonymize_ip:true});
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init',PIXEL_ID);
    fbq('track','PageView');
    document.querySelectorAll('a[href*="play.google.com"]').forEach(function(a){
      a.addEventListener('click',function(){track('click_android','Lead');});
    });
    document.querySelectorAll('a[href*="apps.apple.com"]').forEach(function(a){
      a.addEventListener('click',function(){track('click_ios','Lead');});
    });
    document.querySelectorAll('a[href*="founders"],a[href*="founding"]').forEach(function(a){
      a.addEventListener('click',function(){track('click_founding','ViewContent');});
    });
    document.querySelectorAll('a[href="/app/"],a[href$="/app/"]').forEach(function(a){
      a.addEventListener('click',function(){track('click_signin','ClickSignIn',true);});
    });
    var form=document.getElementById('f');
    if(form)form.addEventListener('submit',function(){track('founding_checkout_start','InitiateCheckout');});
    if(/\/founders\//.test(location.pathname))track('view_founding','ViewContent');
  }
  if(choice==='yes'){loadTracking();return}
  if(choice==='no'){return}
  var style=document.createElement('style');
  style.textContent='.md-consent{position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:520px;margin:0 auto;background:#2C1535;color:#FFF6E6;border-radius:18px;padding:16px 18px;box-shadow:0 18px 40px -18px rgba(44,21,53,.55);font:14px/1.45 -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif}.md-consent p{margin:0 0 12px}.md-consent a{color:#FFC24D}.md-consent .row{display:flex;gap:10px}.md-consent button{flex:1;border-radius:999px;padding:10px 14px;font-weight:700;font-size:14px;cursor:pointer;border:1.5px solid #FFF6E6}.md-consent .yes{background:#E85A88;border-color:#E85A88;color:#fff}.md-consent .no{background:transparent;color:#FFF6E6}';
  document.head.appendChild(style);
  var box=document.createElement('div');
  box.className='md-consent';box.setAttribute('role','dialog');box.setAttribute('aria-label','Cookie consent');
  box.innerHTML='<p>We use Google Analytics and Meta cookies to see how people find Mingle Dots and whether they tap through to the app. Nothing is tracked unless you accept. <a href="/privacy/">Privacy policy</a></p><div class="row"><button class="no" type="button">Decline</button><button class="yes" type="button">Accept</button></div>';
  document.body.appendChild(box);
  box.querySelector('.yes').addEventListener('click',function(){
    try{localStorage.setItem(KEY,'yes')}catch(e){}
    box.remove();loadTracking();
  });
  box.querySelector('.no').addEventListener('click',function(){
    try{localStorage.setItem(KEY,'no')}catch(e){}
    box.remove();
  });
})();

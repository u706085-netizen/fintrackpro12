// Simple on-page error logger to surface runtime errors when DevTools unavailable
(function(){
  function createOverlay(){
    if (document.getElementById('error-overlay')) return;
    const style = document.createElement('style');
    style.textContent = `
      #error-overlay{position:fixed;right:12px;top:12px;z-index:99999;max-width:420px;box-shadow:0 6px 18px rgba(0,0,0,.2);font-family:Inter,system-ui,Arial,sans-serif}
      #error-overlay .box{background:rgba(20,20,20,0.95);color:#fff;padding:12px;border-radius:8px;font-size:13px;line-height:1.3}
      #error-overlay .title{font-weight:700;margin-bottom:6px}
      #error-overlay pre{white-space:pre-wrap;word-break:break-word;max-height:260px;overflow:auto;margin:0;padding-top:6px}
      #error-overlay .actions{display:flex;gap:8px;margin-top:8px}
      #error-overlay button{background:#fff;color:#111;border:none;padding:6px 8px;border-radius:6px;cursor:pointer}
    `;
    document.head.appendChild(style);

    const wrap = document.createElement('div');
    wrap.id = 'error-overlay';
    wrap.innerHTML = `
      <div class="box">
        <div class="title">Runtime Errors (visible)</div>
        <div id="error-list"><em>No errors yet.</em></div>
        <div class="actions"><button id="error-close">Close</button><button id="error-copy">Copy</button></div>
      </div>
    `;
    document.body.appendChild(wrap);

    document.getElementById('error-close').addEventListener('click', ()=> wrap.style.display='none');
    document.getElementById('error-copy').addEventListener('click', ()=>{
      const txt = document.getElementById('error-list').innerText;
      try{navigator.clipboard.writeText(txt);}catch(e){}
    });
  }

  function appendError(msg){
    createOverlay();
    const list = document.getElementById('error-list');
    const pre = document.createElement('pre');
    pre.textContent = msg;
    // Replace placeholder if first
    if (list.querySelector('em')) list.innerHTML = '';
    list.insertBefore(pre, list.firstChild);
  }

  window.addEventListener('error', function(ev){
    const msg = `${ev.message} — ${ev.filename}:${ev.lineno}:${ev.colno}`;
    appendError(msg);
  });

  window.addEventListener('unhandledrejection', function(ev){
    const reason = ev.reason && ev.reason.stack ? ev.reason.stack : String(ev.reason);
    appendError('Unhandled promise rejection:\n' + reason);
  });

  // Also capture console.error calls
  const origErr = console.error.bind(console);
  console.error = function(){
    try{appendError(Array.from(arguments).map(a=> (a && a.stack) ? a.stack : String(a)).join(' '));}catch(e){}
    origErr.apply(null, arguments);
  };

  // Expose helper to show arbitrary debug text on page
  window.__showDebug = function(text){ appendError(text); };

})();

(function(){
  "use strict";
  window.MemeFactory=window.MemeFactory||{};var api=window.MemeFactory;
  api.initSharing=function(){
    document.getElementById("share-button").addEventListener("click",api.openShare);
    document.getElementById("result-share").addEventListener("click",api.openShare);
    document.getElementById("share-close").addEventListener("click",api.closeShare);
    document.getElementById("copy-button").addEventListener("click",function(){
      var text="https://memefactory.fun/m/"+(api.state.character||"meme")+"-2026", status=document.getElementById("share-status");
      var done=function(){status.textContent="Скопировано! Отправляй в чат 🎉";api.toast("Ссылка скопирована!");};
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(done).catch(function(){fallback(text,done);});else fallback(text,done);api.tap();
    });
    document.getElementById("native-share-button").addEventListener("click",function(){
      api.shareMeme();
    });
    document.getElementById("yandex-share-button").addEventListener("click",api.shareMeme);
  };
  api.shareMeme=function(){
    var sdk=api.ysdk||window.ysdk;
    var payload={title:"Мем-Фабрика: Безумный Блогер",text:"Я сделал этот мем! Повторишь? 🔥",url:window.location.href};
    var status=document.getElementById("share-status");
    if(sdk&&typeof sdk.share==="function"){
      try{var result=sdk.share(payload);if(result&&result.catch)result.catch(function(){});
        if(status)status.textContent="Мем отправлен через Я.Игры 🔥";api.tap();return;
      }catch(error){}
    }
    if(navigator.share){navigator.share(payload).catch(function(){});api.tap();return;}
    var done=function(){if(status)status.textContent="Скопировано! Отправляй в чат 🎉";api.toast("Ссылка скопирована!");};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(window.location.href).then(done).catch(function(){fallback(window.location.href,done);});
    else fallback(window.location.href,done);
    api.tap();
  };
  window.shareMeme=api.shareMeme;
  function fallback(text,done){var area=document.createElement("textarea");area.value=text;area.style.position="fixed";area.style.opacity="0";document.body.appendChild(area);area.select();try{document.execCommand("copy");}catch(e){}document.body.removeChild(area);done();}
})();
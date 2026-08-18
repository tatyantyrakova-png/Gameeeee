(function(){
  "use strict";
  var KEY="meme-factory-crazy-blogger-state";
  var SETTINGS_KEY="meme_factory_settings";
  var ysdk=null;
  window.MemeFactory=window.MemeFactory||{};var api=window.MemeFactory;
  var defaults={background:"candy",character:"blob",pose:"chill",items:[],effects:[],activeTab:"backgrounds",unlocked:false};
  var settingsDefaults={sfx:true,music:true,vibration:true};
  api.state=loadState();
  api.settings=loadSettings();
  api.saveState=function(){try{localStorage.setItem(KEY,JSON.stringify(api.state));}catch(error){}};
  api.saveSettings=function(){try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(api.settings));}catch(error){}};
  api.setSetting=function(name,value){if(Object.prototype.hasOwnProperty.call(settingsDefaults,name)){api.settings[name]=!!value;api.saveSettings();if(name==="music"&&api.settings.music&&api.startMusic)api.startMusic();if(name==="music"&&!api.settings.music&&api.stopMusic)api.stopMusic();if(api.applySettings)api.applySettings();}};
  api.clearProgress=function(){
    api.state=Object.assign({},defaults,{items:[],effects:[]});
    api.settings=Object.assign({},settingsDefaults);
    if(api.stopMusic)api.stopMusic();
     try{localStorage.removeItem(KEY);localStorage.removeItem(SETTINGS_KEY);}catch(error){}
     if(api.resetProfile)api.resetProfile();
    api.saveState();api.saveSettings();if(api.applySettings)api.applySettings();
  };
  api.resetState=function(){api.state={background:defaults.background,character:defaults.character,pose:defaults.pose,items:[],effects:[],activeTab:"backgrounds",unlocked:api.state.unlocked};api.saveState();};
  api.toast=function(message){
    var toast=document.getElementById("toast");if(!toast)return;toast.textContent=message;toast.classList.add("is-visible");
    clearTimeout(api.toastTimer);api.toastTimer=setTimeout(function(){toast.classList.remove("is-visible");},2600);
  };
  var audioContext,musicTimer=0,musicIndex=0;
  var melody=[261.63,329.63,392,329.63,293.66,349.23,440,349.23];
  function playMusicNote(){
    if(!api.settings.music)return;
    try{
      audioContext=audioContext||new (window.AudioContext||window.webkitAudioContext)();
      var osc=audioContext.createOscillator(),gain=audioContext.createGain(),now=audioContext.currentTime;
      osc.type="triangle";osc.frequency.value=melody[musicIndex++%melody.length];
      gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.012,now+.03);gain.gain.exponentialRampToValueAtTime(.0001,now+.42);
      osc.connect(gain);gain.connect(audioContext.destination);osc.start(now);osc.stop(now+.45);
    }catch(error){}
  }
  api.startMusic=function(){if(!api.settings.music||musicTimer)return;playMusicNote();musicTimer=window.setInterval(playMusicNote,900);};
  api.stopMusic=function(){if(musicTimer){window.clearInterval(musicTimer);musicTimer=0;}};
  api.tap=function(){
    if(api.settings.sfx){try{audioContext=audioContext||new (window.AudioContext||window.webkitAudioContext)();var osc=audioContext.createOscillator(),gain=audioContext.createGain();
       osc.type="sine";osc.frequency.value=520;gain.gain.setValueAtTime(.035,audioContext.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+.07);osc.connect(gain);gain.connect(audioContext.destination);osc.start();osc.stop(audioContext.currentTime+.08);
     }catch(error){}}
    if(api.settings.music)api.startMusic();
    api.vibrate(8);
  };
  api.ding=function(){
    if(api.settings.sfx){try{audioContext=audioContext||new (window.AudioContext||window.webkitAudioContext)();var now=audioContext.currentTime;
      [880,1175,1568].forEach(function(freq,index){var osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.type="triangle";osc.frequency.value=freq;gain.gain.setValueAtTime(.001,now+index*.07);gain.gain.exponentialRampToValueAtTime(.16,now+index*.07+.02);gain.gain.exponentialRampToValueAtTime(.001,now+index*.07+.28);osc.connect(gain);gain.connect(audioContext.destination);osc.start(now+index*.07);osc.stop(now+index*.07+.3);});
    }catch(error){}} api.vibrate(45);
  };
  api.vibrate=function(duration){if(api.settings.vibration&&navigator.vibrate)navigator.vibrate(duration||12);};
  function loadState(){
    try{var saved=JSON.parse(localStorage.getItem(KEY)||"null");if(saved)return Object.assign({},defaults,saved,{items:Array.isArray(saved.items)?saved.items:[],effects:Array.isArray(saved.effects)?saved.effects:[]});}catch(error){}
    return Object.assign({},defaults,{items:[],effects:[]});
  }
  function loadSettings(){
    try{var saved=JSON.parse(localStorage.getItem(SETTINGS_KEY)||"null");if(saved)return Object.assign({},settingsDefaults,saved);}catch(error){}
    return Object.assign({},settingsDefaults);
  }
  function initYandexSDK(){
    if(typeof YaGames==="undefined"){console.info("SDK not available (playing locally)");return;}
    YaGames.init().then(function(ysdkInstance){
      ysdk=ysdkInstance;api.ysdk=ysdk;window.ysdk=ysdk;
      console.info("Yandex SDK initialized");
      if(ysdk.adv&&ysdk.adv.showBannerAdv){
        var banner=ysdk.adv.showBannerAdv({sticky:true,position:"bottom"});
        if(banner&&banner.catch)banner.catch(function(error){console.info("Banner unavailable:",error);});
      }
    }).catch(function(error){console.info("SDK not available (playing locally):",error);});
  }
  api.showRewardedAd=function(onReward){
    if(!ysdk||!ysdk.adv||!ysdk.adv.showRewardedVideo){if(onReward)onReward();return;}
    ysdk.adv.showRewardedVideo({
      callbacks:{
        onOpen:function(){console.info("Video ad opened");},
        onRewarded:function(){console.info("Rewarded!");if(onReward)onReward();},
        onClose:function(){console.info("Video ad closed");},
        onError:function(error){console.info("Error while open video ad:",error);}
      }
    });
  };
  window.showRewardedAd=api.showRewardedAd;
  window.addEventListener("load",initYandexSDK);
  function initKonami(){
    var code=["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"],position=0;
    document.addEventListener("keydown",function(event){
      if(event.key===code[position]||(event.key.toLowerCase()===code[position]))position++;else position=0;
      if(position===code.length){position=0;if(!api.state.unlocked){api.state.unlocked=true;api.saveState();api.toast("СЕКРЕТ ОТКРЫТ! +5 безумных штук 🎉");api.renderEditor();}else api.toast("Секреты уже все у тебя ✦");}
    });
  }
  document.addEventListener("DOMContentLoaded",function(){
    api.initSettings();api.initScenes();api.initEditor();api.initTikTok();api.initSharing();initKonami();
    document.querySelectorAll("button").forEach(function(button){button.addEventListener("pointerdown",function(){if(!button.closest(".picker-card"))api.tap();},{passive:true});});
    if(api.initProfile)api.initProfile();
  });
})();
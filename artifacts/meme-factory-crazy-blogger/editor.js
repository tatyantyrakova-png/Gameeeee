(function(){
  "use strict";
  window.MemeFactory = window.MemeFactory || {};
  var api = window.MemeFactory;
  var canvas, ctx;
  var tabTitles = {backgrounds:"Выбери сцену",characters:"Выбери героя",items:"Навешай штук",effects:"Добавь безумия"};
  var posesHint = "ПОЗА ГЕРОЯ";

  function state(){ return api.state; }
  function save(){ if(api.saveState) api.saveState(); }
  function toast(message){ if(api.toast) api.toast(message); }
  function fitEmoji(text, size){ return size + "px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif"; }
  function roundedRect(context,x,y,w,h,r){
    context.beginPath(); context.moveTo(x+r,y); context.arcTo(x+w,y,x+w,y+h,r); context.arcTo(x+w,y+h,x,y+h,r);
    context.arcTo(x,y+h,x,y,r); context.arcTo(x,y,x+w,y,r); context.closePath();
  }

  api.initEditor = function(){
    canvas = document.getElementById("meme-canvas");
    ctx = canvas.getContext("2d");
    document.querySelectorAll(".tab").forEach(function(button){
      button.addEventListener("click",function(){
        state().activeTab = button.dataset.tab;
        document.querySelectorAll(".tab").forEach(function(tab){tab.classList.toggle("is-selected",tab===button);});
        renderPicker(); api.tap();
      });
    });
    renderPicker(); renderCanvas();
  };
  api.renderEditor = function(){ renderPicker(); renderCanvas(); };
  api.renderCanvas = renderCanvas;

  function renderPicker(){
    var s = state(), grid = document.getElementById("picker-grid");
    if(!grid) return;
    document.getElementById("picker-title").textContent = tabTitles[s.activeTab] || tabTitles.backgrounds;
    document.getElementById("picker-hint").textContent = s.activeTab === "characters" ? posesHint : "листай →";
    grid.innerHTML = "";
    var list = s.activeTab === "backgrounds" ? BACKGROUNDS : s.activeTab === "characters" ? CHARACTERS : s.activeTab === "items" ? ITEMS.concat(SECRET_ITEMS) : EFFECTS;
    list.forEach(function(item){
      var selected = s.activeTab === "backgrounds" ? s.background === item.id :
        s.activeTab === "characters" ? s.character === item.id :
        s.activeTab === "items" ? s.items.indexOf(item.id) !== -1 : s.effects.indexOf(item.id) !== -1;
      var locked = item.secret && !s.unlocked;
      var card = document.createElement("button");
      card.className = "picker-card" + (selected ? " is-selected" : "") + (locked ? " locked" : "");
      card.type = "button"; card.dataset.testid = "picker-" + item.id;
      card.innerHTML = '<span class="item-emoji">'+item.emoji+'</span><span class="item-label">'+item.label+'</span>' +
        (s.activeTab === "effects" ? '<span class="item-note">'+(selected ? "ВКЛ" : "выкл")+'</span>' : "") +
        (locked ? '<span class="lock">🔒</span>' : "");
      card.addEventListener("click",function(){
        api.tap();
        if(locked){ toast("Секрет пока спит. Введи код блогера!"); return; }
        if(s.activeTab === "backgrounds") s.background = item.id;
        if(s.activeTab === "characters") s.character = item.id;
        if(s.activeTab === "items"){
          var at = s.items.indexOf(item.id);
          if(at !== -1) s.items.splice(at,1);
          else if(s.items.length < 5) s.items.push(item.id);
          else { toast("Пять штук — потолок безумия!"); return; }
        }
        if(s.activeTab === "effects"){
          var effectAt = s.effects.indexOf(item.id);
          if(effectAt !== -1) s.effects.splice(effectAt,1); else s.effects.push(item.id);
        }
        save(); renderPicker(); renderCanvas();
      });
      grid.appendChild(card);
    });
    if(s.activeTab === "characters"){
      var poseTitle = document.createElement("div"); poseTitle.className = "pose-title"; poseTitle.textContent = "Поза героя";
      grid.appendChild(poseTitle);
      POSES.forEach(function(pose){
        var poseCard = document.createElement("button"); poseCard.type="button";
        poseCard.className = "picker-card pose-card" + (s.pose===pose.id ? " is-selected" : "");
        poseCard.dataset.testid = "pose-" + pose.id;
        poseCard.innerHTML = '<span class="item-emoji">'+pose.emoji+'</span><span class="item-label">'+pose.label+'</span>';
        poseCard.addEventListener("click",function(){s.pose=pose.id;save();renderPicker();renderCanvas();api.tap();});
        grid.appendChild(poseCard);
      });
    }
    var count = document.getElementById("layer-count");
    if(count) count.textContent = s.items.length + "/5 предметов";
  }

  function drawBackground(background){
    var w=canvas.width,h=canvas.height, colors=background.colors;
    var gradient=ctx.createLinearGradient(0,0,w,h); gradient.addColorStop(0,colors[0]); gradient.addColorStop(1,colors[1]);
    ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
    ctx.globalAlpha=.18; for(var i=0;i<18;i++){ctx.fillStyle=i%2?"#fff":"#30165c";ctx.beginPath();ctx.arc((i*97)%w,(i*151)%h,24+(i%4)*13,0,Math.PI*2);ctx.fill();} ctx.globalAlpha=1;
    ctx.fillStyle="rgba(255,255,255,.42)";ctx.font="900 22px 'Trebuchet MS',sans-serif";ctx.textAlign="left";ctx.fillText(background.label.toUpperCase(),30,h-28);
    ctx.strokeStyle="rgba(255,255,255,.65)";ctx.lineWidth=4;ctx.setLineDash([12,14]);ctx.strokeRect(20,20,w-40,h-40);ctx.setLineDash([]);
  }
  function drawCharacter(character, pose){
    var w=canvas.width,h=canvas.height;
    var transforms={chill:{x:0,y:12,r:0,s:1},dance:{x:-4,y:4,r:-.12,s:1.03},shock:{x:0,y:0,r:.08,s:1.07},sleep:{x:14,y:22,r:.16,s:.96}};
    var t=transforms[pose]||transforms.chill;
    ctx.save();ctx.translate(w/2+t.x,h/2+47+t.y);ctx.rotate(t.r);ctx.scale(t.s,t.s);
    ctx.fillStyle="rgba(38,19,63,.25)";ctx.beginPath();ctx.ellipse(0,164,128,23,0,0,Math.PI*2);ctx.fill();
    ctx.font=fitEmoji(character.emoji,250);ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(character.emoji,0,0);
    ctx.font=fitEmoji(POSES.find(function(p){return p.id===pose;}).emoji,62);ctx.fillText(POSES.find(function(p){return p.id===pose;}).emoji,98,-109);
    ctx.restore();
  }
  function drawItems(items){
    var w=canvas.width, positions=[[-104,-228],[0,-256],[105,-224],[-52,-156],[58,-165]];
    items.forEach(function(id,index){
      var item=ITEMS.concat(SECRET_ITEMS).find(function(entry){return entry.id===id;}); if(!item)return;
      var p=positions[index];ctx.save();ctx.translate(w/2+p[0],canvas.height/2+47+p[1]);ctx.rotate((index%2?.08:-.08));
      ctx.font=fitEmoji(item.emoji,78);ctx.textAlign="center";ctx.textBaseline="middle";ctx.shadowColor="rgba(38,19,63,.35)";ctx.shadowBlur=1;ctx.shadowOffsetX=4;ctx.shadowOffsetY=5;ctx.fillText(item.emoji,0,0);ctx.restore();
    });
  }
  function drawCanvasEffects(effectIds){
    var w=canvas.width,h=canvas.height;
    if(effectIds.indexOf("glitch")!==-1){ctx.globalAlpha=.5;ctx.fillStyle="#ff2f81";ctx.fillRect(0,160,w,13);ctx.fillStyle="#54e5ed";ctx.fillRect(0,176,w,7);ctx.globalAlpha=1;}
    if(effectIds.indexOf("deepfried")!==-1){ctx.fillStyle="rgba(255,37,60,.13)";ctx.fillRect(0,0,w,h);for(var n=0;n<80;n++){ctx.fillStyle=n%3?"rgba(30,0,40,.12)":"rgba(255,220,68,.14)";ctx.fillRect(Math.random()*w,Math.random()*h,2,2);}}
    if(effectIds.indexOf("sad")!==-1){var vignette=ctx.createRadialGradient(w/2,h/2,180,w/2,h/2,500);vignette.addColorStop(0,"transparent");vignette.addColorStop(1,"rgba(20,5,40,.62)");ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h);}
    if(effectIds.indexOf("rainbow")!==-1){ctx.globalAlpha=.17;["#ff4f91","#ffd83d","#54e5ed","#b7ef4e"].forEach(function(c,i){ctx.fillStyle=c;ctx.fillRect(i*w/4,0,w/4,h);});ctx.globalAlpha=1;}
  }
  function renderCanvas(){
    if(!canvas||!ctx||!api.state)return;
    var s=api.state, bg=BACKGROUNDS.find(function(item){return item.id===s.background;})||BACKGROUNDS[0], character=CHARACTERS.find(function(item){return item.id===s.character;})||CHARACTERS[0];
    ctx.clearRect(0,0,canvas.width,canvas.height);drawBackground(bg);drawCharacter(character,s.pose);drawItems(s.items);drawCanvasEffects(s.effects);
    document.getElementById("step-number").textContent = s.effects.length ? "4" : s.items.length ? "3" : s.character !== CHARACTERS[0].id ? "2" : "1";
  }
})();
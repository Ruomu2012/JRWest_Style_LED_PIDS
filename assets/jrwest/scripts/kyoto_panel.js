// JR West Kyoto LED v0.7.0 | JCM 2.2.0 Beta
// 保留 alpha2 已验收的视觉参数
var UTC_OFFSET = 8;
var ENABLE_ENGLISH = true;
var LOCAL_SECONDS = 6, ENGLISH_SECONDS = 4;
var ENABLE_SCROLL = true;
var SCROLL_INTERVAL = 350, SCROLL_PAUSE = 1000;
var DEST_CAPACITY_JP = 8, DEST_CAPACITY_EN = 12;
var NAME_CAPACITY = 18, MESSAGE_CAPACITY = 36;
var DEST_HEIGHT_JP = 74, DEST_WIDTH_JP = 288;
var DEST_HEIGHT_EN = 48, DEST_WIDTH_EN = 260;
var NAME_HEIGHT_JP = 48, NAME_HEIGHT_EN = 38;
var NUMBER_HEIGHT = 60, NUMBER_WIDTH = 36, COLON_WIDTH = 50;
var ROW_CENTER_Y = 70, NUMBER_OFFSET_Y = 10;
var LINE_CODE = "", LINE_JP = "", LINE_EN = "";
var DIRECTION_JP = "", DIRECTION_EN = "";
var SHOW_ROUTE_AS_TRAIN_NAME = false;
var FONT = "jrwest:kyoto_led";
var NUM = "jrwest:kyoto_number";
var HEADER = "jrwest:kyoto_header";
var TEX = "jrwest:textures/pids/";
var GOLD = 0xF0E49A, WHITE = 0xFFFFFF;

// 固定布局：避免每帧重新构造数组
var X = [10,235,605,815,1115];
var WIDTHS = [225,370,210,300,75];
var JP = ["種別","列車名","時刻","行先","のりば"];
var EN = ["Type","Train Name","Departure Time","Destination","Track"];
var OFFSETS = [-77,-34,0,34,77];

function create(ctx,state,pids) { state.scroll = {}; }
function dispose(ctx,state,pids) { state.scroll = {}; }

// 数据接口容错：仅包裹数据读取，不隐藏绘制错误
function read(fn,fallback) {
    try {
        var v = fn();
        return v == null ? fallback : v;
    } catch(e) { return fallback; }
}
function str(v) { return v == null ? "" : String(v); }
function lang(s,i) { return str(s).split("|")[i] || ""; }
function displayLang(s,english) {
    var a = str(s).split("|");
    return a[english?1:0] || a[0] || a[1] || "";
}
function isLatin(s) { return /^[\x20-\x7E]+$/.test(s); }
function timeText(ms) {
    var n = Number(ms);
    if (!(n>0) || !isFinite(n)) return "--:--";
    var d = new Date(n+UTC_OFFSET*3600000);
    if (!isFinite(d.getTime())) return "--:--";
    return ("0"+d.getUTCHours()).slice(-2)+":"+
        ("0"+d.getUTCMinutes()).slice(-2);
}
function kind(route,dest) {
    var s = route+" "+dest;
    if (/特急/.test(s)) return ["特急","limited"];
    if (/新快速/.test(s)) return ["新快速","special_rapid"];
    if (/関空快速|关空快速|関西空港|Kansai/.test(s)) return ["関空快速","airport_rapid"];
    if (/区間快速|区间快速/.test(s)) return ["区間快速","regional_rapid"];
    if (/快速/.test(s)) return ["快速","rapid"];
    if (/急令/.test(s)) return ["急令","urgent"];
    if (/近速/.test(s)) return ["近速","near"];
    if (/特载/.test(s)) return ["特载","special"];
    return ["普通","local"];
}

// 字符窗口：兼容代理对，缓存宽度及末尾位置
function measure(value,capacity,now) {
    var chars = [], widths = [], total = 0;
    for(var i=0;i<value.length;i++) {
        var ch=value.charAt(i), c=value.charCodeAt(i);
        if(c>=0xD800 && c<=0xDBFF && i+1<value.length) {
            var next=value.charCodeAt(i+1);
            if(next>=0xDC00 && next<=0xDFFF) ch+=value.charAt(++i);
        }
        var w=c<=127?1:2;
        chars.push(ch); widths.push(w); total+=w;
    }
    var last=0, remaining=total;
    while(last<chars.length && remaining>capacity) remaining-=widths[last++];
    return {value:value,capacity:capacity,start:now,chars:chars,
        widths:widths,total:total,last:last,offset:-1,part:""};
}
function scrollWindow(state,id,value,capacity,now) {
    capacity=Math.max(2,Math.floor(Number(capacity)||2));
    var data=state.scroll[id];
    if(!data || data.value!==value || data.capacity!==capacity) {
        data=measure(value,capacity,now); state.scroll[id]=data;
    }
    if(!ENABLE_SCROLL || data.total<=capacity) return null;
    var interval=Math.max(1,Number(SCROLL_INTERVAL)||1);
    var pause=Math.max(0,Number(SCROLL_PAUSE)||0);
    var elapsed=Math.max(0,now-data.start)%Math.max(1,2*pause+data.last*interval);
    var offset=Math.min(data.last,Math.max(0,Math.floor((elapsed-pause)/interval)));
    if(offset!==data.offset) {
        var part="", width=0;
        for(var i=offset;i<data.chars.length;i++) {
            if(width+data.widths[i]>capacity) break;
            part+=data.chars[i]; width+=data.widths[i];
        }
        data.offset=offset; data.part=part;
    }
    return data.part;
}

function render(ctx,state,pids) {
    var W=Number(pids.width), H=Number(pids.height);
    if(!(W>0 && H>0 && isFinite(W) && isFinite(H))) return;
    var sx=W/1200, sy=H/560, now=Date.now();
    if(!state.scroll) state.scroll={};
    var used={};
    var cycle=Math.max(1,(LOCAL_SECONDS+ENGLISH_SECONDS)*1000);
    var english=ENABLE_ENGLISH && now%cycle>=LOCAL_SECONDS*1000;

    function image(id,file,x,y,w,h,color) {
        var t=Texture.create(id).texture(TEX+file+".png")
            .pos(x*sx,y*sy).size(w*sx,h*sy);
        if(color!==undefined) t.color(color);
        t.draw(ctx);
    }
    function text(id,value,x,y,w,h,font,color,align) {
        if(!value) return;
        var scale=h*sy/24;
        if(!(scale>0)) return;
        var t=Text.create(id).text(String(value)).font(font).color(color)
            .scale(scale).size(w*sx/scale,h*sy/scale).scaleXY();
        if(align==="center") t.centerAlign(); else t.leftAlign();
        t.pos(x*sx,y*sy).draw(ctx);
    }
    function centeredText(id,value,x,cy,w,h,font,color,align) {
        text(id,value,x,cy-h/2,w,h,font,color,align);
    }
    function scrollingText(id,value,x,cy,w,h,font,color,capacity,align) {
        value=str(value);
        if(!value) return;
        used[id]=true;
        var part=scrollWindow(state,id,value,capacity,now);
        if(part===null) {
            centeredText(id,value,align==="center"?x+w/2:x,cy,w,h,font,color,align);
        } else {
            centeredText(id,part,x,cy,w,h,font,color,"left");
        }
    }
    function digit(id,value,cx,cy,w,h) {
        if(!value) return;
        var scale=h*sy/24;
        if(!(scale>0)) return;
        Text.create(id).text(String(value)).font(NUM).color(GOLD)
            .scale(scale).size(w*sx/scale,h*sy/scale).stretchXY()
            .centerAlign().pos(cx*sx,(cy-h/2+NUMBER_OFFSET_Y)*sy).draw(ctx);
    }
    function drawTime(id,value,cx,cy) {
        if(!/^\d\d:\d\d$/.test(value)) {
            centeredText(id,value,cx,cy,204,64,FONT,GOLD,"center"); return;
        }
        for(var j=0;j<5;j++) digit(id+"_"+j,value.charAt(j),cx+OFFSETS[j],cy,
            j===2?COLON_WIDTH:NUMBER_WIDTH,NUMBER_HEIGHT);
    }
    function drawTrack(id,track,cx,cy,w) {
        if(!track) return;
        if(/^[0-9]$/.test(track)) {
            digit(id,track,cx,cy,NUMBER_WIDTH,NUMBER_HEIGHT); return;
        }
        if(/^[0-9]+$/.test(track)) {
            var dw=Math.min(NUMBER_WIDTH,w/track.length), tw=dw*track.length;
            for(var k=0;k<track.length;k++) digit(id+"_"+k,track.charAt(k),
                cx-tw/2+dw*(k+0.5),cy,dw,NUMBER_HEIGHT);
            return;
        }
        centeredText(id,track,cx,cy,w,64,FONT,GOLD,"center");
    }

    image("panel","panel",0,0,1200,560);
    var entries=read(function(){return pids.arrivals();},null);
    function arrival(i) {
        return entries?read(function(){return entries.get(i);},null):null;
    }
    var a=arrival(0);
    var route=a?str(read(function(){return a.routeName();},"")):"";
    var dest=a?str(read(function(){return a.destination();},"")):"";
    var rawCode=a?lang(read(function(){return a.routeNumber();},""),0).trim():"";
    var code=LINE_CODE||(/^[A-Za-z0-9]{1,3}$/.test(rawCode)?rawCode:"");
    var rc=a?Number(read(function(){return a.routeColor();},0x0875BA)):0x0875BA;
    if(!isFinite(rc)) rc=0x0875BA;
    if(code) {
        image("lineBadge","white",28,29,55,55,rc);
        text("lineCode",code,55.5,35,49,44,HEADER,WHITE,"center");
    }
    var lx=code?96:28;
    text("lineJP",LINE_JP||lang(route,0),lx,23,350-lx,43,HEADER,WHITE,"left");
    text("lineEN",LINE_EN||lang(route,1),lx,72,350-lx,25,HEADER,WHITE,"left");
    var dir=DIRECTION_JP||lang(dest,0), en=DIRECTION_EN||lang(dest,1);
    text("dirJP",dir?dir+" 方面":"",380,18,790,58,HEADER,WHITE,"left");
    text("dirEN",en?"for "+en:"",380,82,790,30,HEADER,WHITE,"left");
    for(var j=0;j<5;j++) {
        var cx=X[j]+WIDTHS[j]/2;
        text("jp"+j,JP[j],cx,130,WIDTHS[j]-8,24,HEADER,0xDDDDDD,"center");
        text("en"+j,EN[j],cx,157,WIDTHS[j]-8,18,HEADER,0xCCCCCC,"center");
    }
    var rows=Math.max(0,Math.min(4,Math.floor(Number(pids.rows)||0)));
    var hideTrack=read(function(){return pids.isPlatformNumberHidden();},false);
    for(var i=0;i<rows;i++) {
        if(read(function(){return pids.isRowHidden(i);},false)) continue;
        var y=190+i*90, cy=y+ROW_CENTER_Y;
        var msg=str(read(function(){return pids.getCustomMessage(i);},""));
        if(msg) {
            var mv=displayLang(msg,english);
            scrollingText("msg"+i,mv,20,cy,1160,isLatin(mv)?48:65,
                FONT,GOLD,MESSAGE_CAPACITY,"center"); continue;
        }
        var train=i===0?a:arrival(i);
        if(!train) continue;
        var r=i===0?route:str(read(function(){return train.routeName();},""));
        var d=i===0?dest:str(read(function(){return train.destination();},""));
        var k=kind(r,d);
        image("type"+i,"type_"+k[1]+(english?"_en":""),X[0],y,222,84);
        var delay=Number(read(function(){return train.deviation();},0));
        var late=isFinite(delay)&&delay>=60000;
        var name=SHOW_ROUTE_AS_TRAIN_NAME||k[0]==="特急"?displayLang(r,english):"";
        if(late) name=english?"+"+Math.floor(delay/60000)+" min":
            "約"+Math.floor(delay/60000)+"分遅れ";
        scrollingText("name"+i,name,X[1]+9,cy,WIDTHS[1]-18,
            isLatin(name)?NAME_HEIGHT_EN:NAME_HEIGHT_JP,FONT,late?GOLD:WHITE,NAME_CAPACITY,"left");
        drawTime("time"+i,timeText(read(function(){return train.departureTime();},0)),X[2]+WIDTHS[2]/2,cy);
        var dv=displayLang(d,english), latin=isLatin(dv);
        var dw=latin?DEST_WIDTH_EN:DEST_WIDTH_JP;
        scrollingText("dest"+i,dv,X[3]+(WIDTHS[3]-dw)/2,cy,dw,
            latin?DEST_HEIGHT_EN:DEST_HEIGHT_JP,FONT,WHITE,
            latin?DEST_CAPACITY_EN:DEST_CAPACITY_JP,"center");
        if(!hideTrack) drawTrack("track"+i,str(read(function(){return train.platformName();},"")),
            X[4]+WIDTHS[4]/2,cy,WIDTHS[4]-8);
    }
    // 清理空行、隐藏行和被替换消息的缓存
    for(var id in state.scroll) if(!used[id]) delete state.scroll[id];
}

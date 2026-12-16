/* Small vector overlays for the playable prototype, not final character artwork. */
(function(root){
const svg=(body,viewBox='0 0 220 180')=>`<svg viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
const pillow=(x,y,r=0,c='#cc93ac')=>`<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-48-27Q-22-21 0-25T48-27L43-2 48 27Q18 20 0 25T-48 27L-43 0Z" fill="${c}" stroke="#67445d" stroke-width="3"/><path d="M-36-16Q0-8 36-16M-36 17Q0 8 36 17" stroke="#fff4d8" stroke-opacity=".52" fill="none" stroke-width="3"/></g>`;
const cookie=(x,y,r=22)=>`<g transform="translate(${x} ${y})"><circle r="${r}" fill="#c98d4f" stroke="#8d5730" stroke-width="3"/>${[[-.45,-.35],[.38,-.4],[.05,.05],[-.35,.45],[.45,.4]].map(([a,b])=>`<circle cx="${a*r}" cy="${b*r}" r="${r*.13}" fill="#633a2c"/>`).join('')}</g>`;
const spider=`<g class="toy-spider" transform="translate(110 63)">${[-1,1].map(s=>[0,1,2,3].map(i=>`<path d="M${s*10} ${-12+i*9}q${s*24} ${-21+i*10} ${s*(37+i*3)} ${-2+i*11}" stroke="#443544" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('')).join('')}<ellipse rx="27" ry="21" fill="#443544"/><ellipse cy="-18" rx="17" ry="15" fill="#5c465a"/><circle cx="-7" cy="-20" r="6" fill="#fff4d8"/><circle cx="7" cy="-20" r="6" fill="#fff4d8"/><circle cx="-6" cy="-18" r="2.5"/><circle cx="8" cy="-18" r="2.5"/></g>`;
const boxBase=`<path d="M45 99L105 78 175 99 118 124Z" fill="#77548a" stroke="#49345d" stroke-width="3"/><path d="M45 99V153L118 176V124Z" fill="#684378" stroke="#49345d" stroke-width="3"/><path d="M118 124V176L175 153V99Z" fill="#8b5a98" stroke="#49345d" stroke-width="3"/><path d="M73 109V162L88 167V114M142 113V166L154 161V108" fill="#d5ab60"/><path d="M118 124V176" stroke="#c49d64" stroke-width="2"/>`;
const box=`<g>${boxBase}<path d="M45 99L24 72 88 50 105 78M175 99L196 72 132 51 105 78" fill="#956ca3" stroke="#49345d" stroke-width="3"/><path d="M51 62l28 30M155 60l-25 29" stroke="#d5ab60" stroke-width="9"/></g>`;
const train=`<g><rect x="22" y="78" width="155" height="50" rx="10" fill="#a84e40" stroke="#71372d" stroke-width="4"/><rect x="35" y="37" width="55" height="65" rx="8" fill="#348675" stroke="#24574d" stroke-width="4"/><rect x="45" y="48" width="29" height="23" fill="#ebdb9e"/><rect x="90" y="65" width="66" height="28" rx="12" fill="#d49b4f" stroke="#946b37" stroke-width="4"/><path d="M143 65V40H167V65" fill="#4c4561"/><path d="M177 106l24 23h-26" fill="#d4b16a"/><circle cx="54" cy="131" r="22" fill="#2e3342" stroke="#a58d63" stroke-width="5"/><circle cx="147" cy="131" r="22" fill="#2e3342" stroke="#a58d63" stroke-width="5"/><circle cx="54" cy="131" r="8" fill="#e3bc69"/><circle cx="147" cy="131" r="8" fill="#e3bc69"/></g>`;
const shoe=`<g class="giant-shoe"><path d="M18 97Q36 73 66 77L85 37Q120 9 153 38L164 91Q205 100 205 128Q196 151 126 151H35Q6 146 12 119Z" fill="#b57b4e" stroke="#684731" stroke-width="5"/><path d="M20 130Q89 145 197 130L199 148Q112 166 20 150Z" fill="#604639"/><path d="M88 60l52 9M84 78l60 7M79 94l67 7" stroke="#f2d5a2" stroke-width="7" stroke-linecap="round"/><path d="M26 112Q44 91 69 96" fill="none" stroke="#edc799" stroke-width="5"/></g>`;
const ghost=`<g><path d="M36 143V77Q36 12 110 12T184 77V143L160 127 136 153 110 127 84 153 60 127Z" fill="#f5ebd7" stroke="#8e859a" stroke-width="4"/><ellipse cx="83" cy="66" rx="10" ry="16" fill="#54485f"/><ellipse cx="137" cy="66" rx="10" ry="16" fill="#54485f"/><circle cx="110" cy="89" r="15" fill="#cb5250"/><path d="M83 112Q111 136 138 110" stroke="#54485f" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;
const parcel=`<g><rect x="28" y="38" width="164" height="132" rx="8" fill="#9f5072" stroke="#60334c" stroke-width="5"/><rect x="92" y="37" width="35" height="134" fill="#efc477"/><path d="M28 79h164v26H28Z" fill="#efc477"/><path d="M110 40Q30 2 72 5Q99 4 110 40Q123 4 151 5Q191 7 110 40Z" fill="#f6d590" stroke="#b58c4c" stroke-width="4"/></g>`;
const mouse=`<g transform="translate(112 95)"><ellipse cx="6" cy="10" rx="37" ry="25" fill="#bcb1c8" stroke="#6e627b" stroke-width="3"/><circle cx="-23" cy="-4" r="18" fill="#c2b6ce"/><circle cx="-29" cy="-19" r="10" fill="#d998b0" stroke="#746479" stroke-width="3"/><circle cx="-11" cy="-17" r="10" fill="#d998b0" stroke="#746479" stroke-width="3"/><circle cx="-32" cy="-1" r="3"/><circle cx="-40" cy="4" r="5" fill="#a85775"/><path d="M38 10q45-9 36 25" fill="none" stroke="#a8758c" stroke-width="5"/></g>`;
const bell=`<g transform="translate(110 80)"><path d="M-46 38Q-33 23-33-2Q-33-42 0-42Q33-42 33-2Q33 23 46 38Z" fill="#dfb65e" stroke="#987435" stroke-width="4"/><circle cy="45" r="10" fill="#c6913d"/><path d="M-20 1Q-20-20 0-25" stroke="#fff2b7" stroke-width="7" fill="none" stroke-linecap="round"/></g>`;
const confetti=Array.from({length:18},(_,i)=>`<rect x="${25+(i*37)%175}" y="${12+(i*29)%150}" width="${6+i%4}" height="${10+i%6}" rx="2" transform="rotate(${i*37%160} ${25+(i*37)%175} ${12+(i*29)%150})" fill="${['#e3bc69','#d991b5','#6eae9c','#a99bd6'][i%4]}"/>`).join('');
const overlay={spider:svg(box+spider),pillows:svg(pillow(77,131,-13)+pillow(153,139,14,'#e4bc73')+pillow(111,83,8,'#a291c4')+pillow(52,68,-19,'#e2bd98')),train:svg(train),foot:svg(shoe),ghost:svg(ghost),parcel:svg(parcel),cookies:svg(cookie(44,118,30)+cookie(170,117,27)+mouse),bell:svg(bell+mouse),noise:svg(pillow(108,105,0,'#a1a0bd')+`<text x="110" y="51" text-anchor="middle" font-size="33" font-weight="bold" fill="#fff0c8" stroke="#392949" stroke-width="2" paint-order="stroke">PRRRRT!</text>`),confetti:svg(confetti+`<ellipse cx="110" cy="78" rx="34" ry="49" fill="#d98ab76b" stroke="#b06e9e" stroke-width="3"/>`),bubble:svg(`<circle cx="110" cy="90" r="79" fill="#b5effb33" stroke="#d7f9ff" stroke-width="4"/><path d="M55 64Q66 27 101 22" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity=".8"/>`)};
// Separate ready/impact layers. Ready props are static, not instructions to build traps.
const ready={
 spider:svg(`<g>${boxBase}<path d="M40 95L105 72 180 95 118 120Z" fill="#a17ab2" stroke="#49345d" stroke-width="3"/><path d="M40 95v10l78 27v-12L180 95v10l-62 27" fill="#845794" stroke="#49345d" stroke-width="3"/><path d="M68 85l72 27 14-6-73-26" fill="#e6c374"/><path d="M105 88Q58 47 76 63Q92 65 105 88Q133 58 147 69Q149 79 105 88" stroke="#efc477" stroke-width="9" fill="none"/></g>`),
 bubble:svg(`<ellipse cx="110" cy="142" rx="45" ry="10" fill="#30233744"/><rect x="84" y="59" width="53" height="87" rx="13" fill="#69a9b5" stroke="#41697e" stroke-width="3"/><rect x="92" y="43" width="37" height="20" rx="4" fill="#e7b66a"/><circle cx="110" cy="107" r="19" fill="#c9f5ff" stroke="#f6f7e4" stroke-width="4"/><circle cx="143" cy="39" r="10" fill="#a7eaff44" stroke="#d8f6ff" stroke-width="3"/>`),
 pillows:svg(pillow(110,119,5,'#c594ad')+pillow(110,78,-10,'#e1bd73')),
 train:svg(train),foot:svg(`<g transform="translate(59 40) scale(.5)">${shoe}</g>`),
 parcel:svg(parcel),noise:svg(pillow(110,128,0,'#a1a0bd')),ghost:svg(`<path d="M40 43H180V155Q110 135 40 155Z" fill="#795b9d" stroke="#49375d" stroke-width="4"/><path d="M40 45H180" stroke="#d7b678" stroke-width="9"/><path d="M67 49v95M98 49v92M131 49v93M158 49v96" stroke="#a58ac2" stroke-width="6"/>`),
 cookies:svg(cookie(85,125,32)+cookie(150,115,26)),bell:svg(bell),confetti:svg(`<ellipse cx="110" cy="72" rx="44" ry="60" fill="#d98ab7" stroke="#f1c7d9" stroke-width="4"/><path d="M110 130q-20 18 2 43" stroke="#e9d8bd" stroke-width="3" fill="none"/>`)
};
root.TrapArt=overlay;root.TrapStages={ready,contact:{pillows:overlay.pillows,train:overlay.train,parcel:overlay.parcel,foot:overlay.foot,confetti:svg(confetti),noise:overlay.noise}};

// 10G1: illustrated toy assets shared by the workshop and encounter layers.
root.installIllustratedProps=function(art){
 const pic=(id,x=10,y=0,w=200,h=180)=>`<image href="${art('obj-'+id)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;
 const stars=Array.from({length:5},(_,i)=>`<text x="${25+i*42}" y="${30+(i%2)*18}" font-size="24" fill="#ffdf8a">✦</text>`).join('');
 const balloon=`<ellipse cx="165" cy="37" rx="25" ry="31" fill="#ef9eae" stroke="#fff0c8" stroke-width="3"/><path d="M165 68Q145 87 169 111" fill="none" stroke="#f7e1b5" stroke-width="2"/>`;
 const frosting=`<g fill="#fbe3d3" stroke="#dc9d9b" stroke-width="2"><path d="M36 64Q20 45 45 44Q56 24 74 40Q105 18 121 41Q149 24 156 49Q194 39 185 63Q207 87 180 91Q189 119 159 108Q141 131 121 111Q90 135 80 114Q45 125 48 104Q18 98 36 64Z"/><circle cx="46" cy="23" r="9"/><circle cx="191" cy="108" r="8"/><circle cx="16" cy="91" r="7"/></g><g fill="#b64550"><circle cx="72" cy="61" r="5"/><circle cx="144" cy="83" r="5"/><circle cx="109" cy="49" r="4"/></g>`;
 Object.assign(overlay,{
  hat:svg(pic('hat')+stars),snowman:svg(pic('snowman',16,0,188,180)+stars),
  duck:svg(pic('duck',3,63,90,105)+pic('duck',64,29,100,120)+pic('duck',137,63,80,100)+`<text x="98" y="29" fill="#ffedb9" font-size="25">♪</text>`),
  cake:svg(pic('plate',18,103,184,68)+pic('cakeToy',37,12,146,136)),
  hatspider:svg(pic('hat',20,48,180,132)+`<g transform="translate(50 5) scale(.55)">${spider}</g>`),
  duckflight:svg(balloon+pic('duck',38,35,130,130))
 });
 Object.assign(ready,{hat:svg(pic('hat')),snowman:svg(pic('snowman',58,42,104,126)),duck:svg(pic('duck',34,42,150,133)+`<g transform="translate(132 12) scale(.45)">${bell}</g>`),cake:overlay.cake,hatspider:svg(pic('hat')),duckflight:overlay.duckflight});
 Object.assign(root.TrapStages.contact,{hat:overlay.hat,cake:svg(frosting),hatspider:overlay.hatspider});
 // FINAL-R1: painted trap sprites, the original characters and approved scenes remain unchanged.
 const painted=(id,x=6,y=3,w=208,h=174,cls='')=>`<image ${cls?'class="'+cls+'"':''} href="${art('trampa-'+id)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;
 const gift=(id,x=15,y=10,w=190,h=165)=>`<image href="${art('regal-'+id)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;
 Object.assign(overlay,{
  spider:svg(painted('spider',5,0,210,180,'painted-spider')),
  pillows:svg(painted('pillows')),
  ghost:svg(painted('ghost')),
  cookies:svg(painted('cookies')),
  noise:svg(painted('noise')),
  foot:svg(painted('foot')),
  hatspider:svg(pic('hat',20,48,180,132)+painted('aranya',62,3,111,85)),
  duckflight:svg(pic('balloon',111,0,94,105)+pic('duck',26,55,153,120))
 });
 Object.assign(ready,{spider:svg(gift('violet',31,46,158,132)),pillows:overlay.pillows,noise:overlay.noise,foot:overlay.foot,cookies:svg(pic('cookies')),bubble:svg(pic('bubbler',21,9,178,169)),duckflight:overlay.duckflight});
 Object.assign(root.TrapStages.contact,{pillows:overlay.pillows,noise:overlay.noise,foot:overlay.foot,hatspider:overlay.hatspider,cake:svg(painted('cake',8,3,204,174))});
 // TREN BOIG: reutilitza una locomotora il·lustrada sense modificar els personatges.
 overlay.train=svg(pic('train',4,7,212,166));
 ready.train=overlay.train;
 root.TrapStages.contact.train=svg(pic('train',2,14,216,165)+
 '<g class="train-steam" fill="#fff3db" opacity=".8"><circle cx="158" cy="18" r="10"/><circle cx="173" cy="8" r="8"/><circle cx="184" cy="1" r="6"/></g>');

};
})(window);

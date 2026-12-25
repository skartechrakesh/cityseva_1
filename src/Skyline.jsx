import {memo} from 'react';

const series = (n,draw) => Array.from({length:n},(_,i)=>draw(i));
function Tower({x,y,w,shade}) {
  return <g transform={'translate('+x+' '+y+')'}>
    <rect width={w} height={340-y} fill="#ffedd2"/>
    <path fill={shade} d={'M0 0h'+w+'v'+(340-y)+'H0z'} opacity=".25"/>
    <rect x={w*.68} width={w*.32} height={340-y} fill={shade}/>
    {series(Math.floor((330-y)/10),i=><path key={i} d={'M3 '+(6+10*i)+'h'+(w*.68-5)} stroke={shade} strokeWidth="5" strokeDasharray={w>46?'4 2':'100'}/>)}
    <rect x={w*.16} y="-6" width={w*.6} height="6" fill={shade}/>
  </g>;
}

function Landmark(){
  return <g transform="translate(468 77)">
    <path fill="#bb7548" d="M-72 76H72V249H49V185Q49 151 0 127Q-49 151-49 185V249H-72Z"/>
    <path fill="#ffda9d" d="M-72 74H58V249H43V184Q43 145-7 119Q-57 145-57 184V249H-72Z"/>
    <path d="M-62 230V184Q-62 142-7 113Q48 142 48 184V230" fill="none" stroke="#d79158" strokeWidth="3"/>
    <path d="M-73 74H70V104H-73Z" fill="#ffeabd"/>
    {series(13,i=><use key={i} href="#window" x={i*10-65} y="84"/>)}
    {series(23,i=><path key={i} fill="#ffc679" d={'M'+(i*6-69)+' 74v-5l2-3 2 3v5Z'}/>)}
    <path d="M-70 78H70M-70 104H70" stroke="#b27244" strokeWidth="4"/>
    <circle cx="-6" cy="102" r="10" fill="#fff4ce" stroke="#ae6536" strokeWidth="3"/>
    <path d="M-6 96v6l5 3" fill="none" stroke="#754a35" strokeWidth="2"/>
    {[-74,60].map(x=><use key={x} href="#minar" x={x}/>)}
    {[-48,36].map(x=><use key={x} href="#minar" transform={'translate('+x+' 39) scale(.42)'}/>)}
  </g>;
}

export default memo(function Skyline(){
  return <svg aria-hidden="true" className="skyline" viewBox="0 0 820 440" focusable="false">
    <defs>
      <linearGradient id="lake" x2="0" y2="1"><stop stopColor="#93c4a9"/><stop offset="1" stopColor="#d9e8cf"/></linearGradient>
      <linearGradient id="stone"><stop stopColor="#ffebbe"/><stop offset=".55" stopColor="#ffd38d"/><stop offset=".56" stopColor="#e7a461"/><stop offset="1" stopColor="#ba7448"/></linearGradient>
      <path id="window" d="M0 13V4Q0 1 3 0Q6 1 6 4V13Z" fill="#88533b"/>
      <g id="minar">
        <path d="M-11 245L-8 29H8L13 245Z" fill="url(#stone)"/>
        <path d="M-11 29Q-18 17 0 7Q18 17 11 29Z" fill="url(#stone)"/>
        <path d="M0 10V-4" stroke="#a56131" strokeWidth="2"/><circle cy="2" r="3" fill="#c77c31"/>
        {[29,51,74,103,205].map((y,i)=><g key={y} transform={'translate(0 '+y+')'}>
          <path d="M-14 0H14L11 6H-11Z" fill="#b0683e"/><path d="M-14 0H14" stroke="#ffebb6" strokeWidth="4"/>
          {i<3 && <path d="M-5 9v9M0 9v9M5 9v9" stroke="#975633" strokeWidth="2.5"/>}
        </g>)}
        <path d="M-6 117v78M-1 117v78" stroke="#f8bd75" strokeWidth="2"/>
      </g>
      <path id="cloud" d="M0 0Q4-9 21-8Q27-24 48-18C58-52 102-41 104-17Q126-23 132-7Q154-7 157 0Z" fill="white"/>
      <g id="tree">
        <path d="M0 0v-43" stroke="#103929" strokeWidth="5"/>
        <path fill="currentColor" d="M0-18C-36-14-42-49-23-54C-20-81 14-86 20-62C45-56 39-20 12-21Z"/>
        <path d="M-28-34Q-40-43-24-54Q-21-80 5-74Q-8-67-7-54Q-24-55-28-34" fill="white" opacity=".23"/>
        <path d="M0-6V-54M0-30L-16-47M0-23L17-42" stroke="#21422e" strokeWidth="2.5" fill="none"/>
      </g>
      <g id="palm"><path d="M0 0Q-6-51 5-99" fill="none" stroke="#143d2b" strokeWidth="5"/>
        {[-1,1].map(d=><g key={d} transform={'translate(5 -97) scale('+d+' 1)'} fill="#32583a">
          <path d="M0 0Q12-35 45-21Q24-20 0 0Q35-21 50 10Q19-3 0 0Q29 4 24 36Q15 12 0 0Q-6-26 12-38Q1-15 0 0"/>
        </g>)}</g>
    </defs>
    <circle cx="578" cy="154" r="83" fill="#f7ae5c"/>
    <g opacity=".84">
      <use href="#cloud" transform="translate(92 158) scale(.7)"/><use href="#cloud" x="235" y="117"/>
      <use href="#cloud" transform="translate(565 142) scale(1.12)"/><use href="#cloud" transform="translate(685 68) scale(.63)"/>
    </g>
    {[[195,90],[222,66],[266,74],[540,48],[589,59],[562,78]].map(([x,y],i)=><path key={x} d="M0 0q8 0 11 6Q13 0 22-3Q15 1 11 10Q7 3 0 0" fill="#28593e" transform={'translate('+x+' '+y+') scale('+(i%2?.62:.87)+')'}/>)}
    {series(34,i=><rect key={i} x={i*24+6} y={202+(i*83%85)} width="29" height="120" fill={i%2?'#d5e5c7':'#cadfc0'}/>)}
    {[[95,239,35],[135,216,40],[187,246,35],[235,203,40],[274,158,49],[321,198,42],[356,236,37],[539,205,46],[579,176,42],[624,132,50],[678,172,38],[709,105,56],[764,166,55]].map(([x,y,w],i)=><Tower key={x} x={x} y={y} w={w} shade={['#9dbca3','#638e79','#83ad94'][i%3]}/>)}
    <Landmark/>
    {series(39,i=><use key={i} href="#tree" transform={'translate('+i*22+' 344) scale('+(.46+i*7%11/22)+')'} color={['#78a35d','#508257','#326443','#96b468'][i%4]}/>)}
    <path d="M0 325H820V440H0Z" fill="url(#lake)"/>
    {series(53,i=><rect key={i} x={i*137%780} y={330+i*17%94} width={12+i*53%65} height={i%3+1} rx="2" fill={i%3?'#fff':'#669b85'} opacity=".54"/>)}
    <g fill="#295943">
      <path d="M0 318L371 313L674 292V308L371 327L0 330Z"/>
      {[60,165,278,385,493,588].map((x,i)=><path key={x} transform={'translate('+x+' '+(324-Math.max(0,i-3)*8)+')'} d="M-21 0H21L9 11V31H-8V11Z"/>)}
    </g>
    <g stroke="#54856e" strokeWidth="1.5">
      {series(8,i=><path key={i} d={'M'+(46+16*i)+' 316L207 '+(185+i*12)+'L'+(376-i*17)+' 310'} fill="none"/>)}
    </g>
    <path d="M188 320L204 175H213L229 318H218L208 216L198 320Z" fill="#fff1cf" stroke="#699778" strokeWidth="2"/>
    <path d="M0 317L371 312L674 291" fill="none" stroke="#fff" strokeWidth="5"/>
    <g transform="translate(286 292) rotate(-1)">
      <rect width="63" height="20" rx="4" fill="#f6a42a"/><path d="M4 5H60V14H4Z" fill="#224d39" strokeDasharray="2 9"/>
      <path d="M12 5V14M24 5V14M36 5V14M48 5V14" stroke="#f6a42a" strokeWidth="2"/>
      <circle cx="11" cy="19" r="4"/><circle cx="52" cy="19" r="4"/>
    </g>
    <path d="M820 309Q564 318 451 404L429 440H820Z" fill="#cca061"/>
    <path d="M820 321Q568 330 461 440H557Q570 378 820 351Z" fill="#ffe5b2"/>
    {[607,673,742,799].map((x,i)=><use key={x} href="#tree" transform={'translate('+x+' '+(340-i*5)+') scale('+(1.1+i*.19)+')'} color={['#60945c','#cd9455','#397c57','#205a40'][i]}/>)}
    <use href="#palm" transform="translate(755 333) scale(1.55)"/><use href="#palm" transform="translate(570 347) scale(.91)"/>
    {series(12,i=><use key={i} href="#tree" transform={'translate('+(551+i*26)+' '+(478-i*6)+') scale('+(1+i%4*.27)+')'} color={['#154331','#377756','#246144'][i%3]}/>)}
  </svg>
});

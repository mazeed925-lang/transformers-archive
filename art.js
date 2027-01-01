let artSerial=0;
function emblem(faction='Autobots'){
  const col=FACTIONS[faction]?.color||'#7ed8ff';
  const marks={
    Autobots:'M14 18 31 8 49 8 66 18 60 48 49 62 40 67 31 62 20 48Z M23 23 34 28 36 40 26 36Z M57 23 46 28 44 40 54 36Z M33 48 40 52 47 48 44 58 36 58Z',
    Decepticons:'M9 9 30 17 40 10 50 17 71 9 63 48 48 62 40 69 32 62 17 48Z M19 25 34 31 37 41 25 38Z M61 25 46 31 43 41 55 38Z M33 50 40 45 47 50 40 59Z',
    Maximals:'M12 20 26 10 40 16 54 10 68 20 61 48 45 64 35 64 19 48Z M21 26 34 30 35 39 25 37Z M59 26 46 30 45 39 55 37Z M31 48 40 43 49 48 43 56 37 56Z',
    Predacons:'M8 15 28 20 40 8 52 20 72 15 59 48 40 68 21 48Z M18 26 33 31 35 41 24 37Z M62 26 47 31 45 41 56 37Z M31 49 40 44 49 49 40 60Z'
  };
  return `<svg viewBox="0 0 80 80" aria-hidden="true" class="emblem"><path d="${marks[faction]||marks.Autobots}" fill="${col}" fill-rule="evenodd" stroke="${col}" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
}
function botArt(c,hero=false){
  const n='bot'+(++artSerial),[main,sec,metal,light]=c.palette;
  const dark='#182330',form=c.form,wing=form==='wing'||form==='beast',heavy=form==='heavy'||form==='tyrant'||form==='dino',visor=form==='visor'||form==='bee',single=form==='cyclops';
  const fin=['prime','command','fins','crest','tyrant','dino'].includes(form);
  const bg=hero?'0 0 380 306':'0 0 380 340';
  const plates=(d,fill,stroke='#15212e',width=2)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`;
  const line=(d,color=metal,op=.6)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="1.4" opacity="${op}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const mat='url(#'+n+'m)',pri='url(#'+n+'p)',secMat='url(#'+n+'s)',lit='url(#'+n+'l)';
  const bolts=(pts)=>pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.4" fill="#1b2835" stroke="${metal}" stroke-width=".9"/><path d="M${x-1.1} ${y+1.1}l2.2-2.2" stroke="${metal}" stroke-width=".7"/>`).join('');
  const vents=(x,y,w,h,count=4)=>Array.from({length:count},(_,i)=>`<path d="M${x+i*w/count} ${y}l${w/count*.48} 0 -3 ${h}h-${w/count*.48}Z" fill="#172332" stroke="${metal}" stroke-width=".7"/>`).join('');
  const wingShape=wing?`<g opacity=".96">
    ${plates('M116 115 66 78 23 53 34 104 82 160 122 159Z',secMat)}
    ${plates('M264 115 314 78 357 53 346 104 298 160 258 159Z',secMat)}
    ${line('M32 67 71 91 108 123 M348 67 309 91 272 123 M44 104 78 138 M336 104 302 138')}
  </g>`:'';
  const fins=fin?`<g>
    ${plates('M151 70 134 43 137 18 151 37 163 65Z',secMat)}
    ${plates('M229 70 246 43 243 18 229 37 217 65Z',secMat)}
    ${line('M139 26 144 44 155 61 M241 26 236 44 225 61')}
  </g>`:'';
  const eyes=single?
    `<circle cx="190" cy="74" r="12" fill="${light}" opacity=".2"/><circle cx="190" cy="74" r="7" fill="${lit}" stroke="#f4e6c8" stroke-width="1.5"/>`:
    `<path d="M159 69 181 75 177 81 160 76Z M221 69 199 75 203 81 220 76Z" fill="${lit}" stroke="${light}" stroke-width="1"/><path d="M164 72 177 77 M216 72 203 77" stroke="#fff" opacity=".7" stroke-width="1.2"/>`;
  const face=visor?
    `<path d="M153 67 174 71 190 68 206 71 227 67 222 80 204 85 190 82 176 85 158 80Z" fill="${lit}" stroke="#142330" stroke-width="3"/>`:
    `${eyes}`;
  const mouth=['prime','command','tyrant','medic','heavy'].includes(form)?
    `${plates('M165 83 178 86 190 82 202 86 215 83 211 104 190 113 169 104Z',mat)}${line('M173 90 190 94 207 90 M190 94 190 108 M177 97 181 103 M203 97 199 103')}`:
    `${plates('M168 84 182 86 190 82 198 86 212 84 207 103 190 110 173 103Z',mat)}${line('M181 96 199 96 M185 101 195 101')}`;
  const chest=['prime','bee','command','medic'].includes(form)?
    `<g>
      ${plates('M120 122 180 115 187 127 184 173 124 169 116 153Z',pri)}
      ${plates('M260 122 200 115 193 127 196 173 256 169 264 153Z',pri)}
      ${plates('M129 127 176 123 180 132 177 156 129 154 124 145Z',secMat)}
      ${plates('M251 127 204 123 200 132 203 156 251 154 256 145Z',secMat)}
      <path d="M132 130 172 127 175 133 172 150 131 149 128 143Z M248 130 208 127 205 133 208 150 249 149 252 143Z" fill="${lit}" opacity=".74"/>
      <path d="M136 130 149 129 132 147 129 142Z M217 128 228 129 210 149 207 146Z" fill="#dcf8ff" opacity=".33"/>
      ${line('M124 161 180 165 M200 165 256 161 M190 121 190 171',metal)}
    </g>`:
    `<g>
      ${plates('M120 124 169 115 187 130 182 174 143 177 117 156Z',pri)}
      ${plates('M260 124 211 115 193 130 198 174 237 177 263 156Z',pri)}
      ${plates('M138 130 167 124 179 134 174 158 147 164 130 152Z',secMat)}
      ${plates('M242 130 213 124 201 134 206 158 233 164 250 152Z',secMat)}
      ${line('M142 139 167 134 173 140 M238 139 213 134 207 140 M149 154 170 150 M231 154 210 150')}
    </g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="bot-art ${hero?'hero-bot':''}" viewBox="${bg}" role="img" aria-label="Original stylized illustration of ${c.name}">
    <defs>
      <linearGradient id="${n}p" x1="0" y1="0" x2=".85" y2="1"><stop stop-color="#fff" stop-opacity=".34"/><stop offset=".15" stop-color="${main}"/><stop offset=".52" stop-color="${main}"/><stop offset="1" stop-color="#263140"/></linearGradient>
      <linearGradient id="${n}s" x1="0" y1="0" x2=".9" y2="1"><stop stop-color="${metal}"/><stop offset=".14" stop-color="${sec}"/><stop offset=".58" stop-color="${sec}"/><stop offset="1" stop-color="#172331"/></linearGradient>
      <linearGradient id="${n}m" x1="0" y1="0" x2="1" y2=".8"><stop stop-color="#e1eaf2"/><stop offset=".22" stop-color="${metal}"/><stop offset=".48" stop-color="#647587"/><stop offset=".72" stop-color="${metal}"/><stop offset="1" stop-color="#293748"/></linearGradient>
      <linearGradient id="${n}l" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#fff"/><stop offset=".25" stop-color="${light}"/><stop offset="1" stop-color="${light}" stop-opacity=".55"/></linearGradient>
      <radialGradient id="${n}halo"><stop stop-color="${main}" stop-opacity=".26"/><stop offset="1" stop-color="${main}" stop-opacity="0"/></radialGradient>
      <pattern id="${n}grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#96bddb" stroke-opacity=".085" stroke-width="1"/></pattern>
    </defs>
    ${hero?'':`<rect width="380" height="340" fill="#101a27"/><rect width="380" height="340" fill="url(#${n}grid)"/><circle cx="190" cy="157" r="162" fill="url(#${n}halo)"/><g fill="none" stroke="${main}" opacity=".2"><circle cx="190" cy="159" r="125"/><circle cx="190" cy="159" r="108" stroke-dasharray="3 6"/><path d="M23 159h35m264 0h35M190 13v20m0 250v25"/></g>`}
    <g stroke="#15212e" stroke-width="2" stroke-linejoin="round">
      ${wingShape}
      <!-- Structural frame and lower armor -->
      ${plates('M130 213 250 213 263 251 244 278 218 290 162 290 136 278 117 251Z',mat)}
      ${plates('M140 254 179 260 183 290 169 329 124 329 127 294Z',secMat)}
      ${plates('M240 254 201 260 197 290 211 329 256 329 253 294Z',secMat)}
      ${plates('M133 279 169 285 166 309 127 305Z',pri)}
      ${plates('M247 279 211 285 214 309 253 305Z',pri)}
      ${line('M137 284 163 290 159 303 M243 284 217 290 221 303')}
      ${plates('M168 239 212 239 224 259 212 278 168 278 156 259Z',secMat)}
      ${plates('M176 249 204 249 210 261 199 271 181 271 170 261Z',mat)}
      <!-- Shoulder joints -->
      ${[105,275].map(x=>`<circle cx="${x}" cy="140" r="25" fill="${mat}"/><circle cx="${x}" cy="140" r="16" fill="#263646" stroke="${metal}"/><circle cx="${x}" cy="140" r="8" fill="${mat}"/>`).join('')}
      <!-- Upper arms and forearm panels -->
      ${plates('M67 120 104 124 114 151 103 190 75 201 57 171Z',secMat)}
      ${plates('M313 120 276 124 266 151 277 190 305 201 323 171Z',secMat)}
      ${plates('M57 174 99 180 104 210 91 247 48 239 40 210Z',pri)}
      ${plates('M323 174 281 180 276 210 289 247 332 239 340 210Z',pri)}
      ${plates('M49 190 88 196 89 224 50 220 43 208Z',secMat)}
      ${plates('M331 190 292 196 291 224 330 220 337 208Z',secMat)}
      ${plates('M52 240 88 247 84 264 56 263 49 254Z',mat)}
      ${plates('M328 240 292 247 296 264 324 263 331 254Z',mat)}
      ${line('M60 245 60 258 M68 246 68 260 M77 248 77 260 M320 245 320 258 M312 246 312 260 M303 248 303 260')}
      <!-- Torso core -->
      ${plates('M117 114 154 103 226 103 263 114 274 164 258 207 227 239 153 239 122 207 106 164Z',mat)}
      ${plates('M127 177 253 177 244 207 222 231 158 231 136 207Z',secMat)}
      ${plates('M144 179 179 183 179 219 155 210 139 193Z',pri)}
      ${plates('M236 179 201 183 201 219 225 210 241 193Z',pri)}
      ${plates('M180 177 200 177 209 204 201 225 179 225 171 204Z',mat)}
      ${vents(181,187,19,20,3)}
      ${line('M145 195 174 204 M235 195 206 204 M157 214 178 220 M223 214 202 220')}
      ${chest}
      <!-- Broad shoulder armor -->
      ${plates(heavy?'M49 91 100 85 122 107 114 140 70 151 48 128Z':'M54 103 97 94 120 111 114 139 70 149 51 130Z',pri)}
      ${plates(heavy?'M331 91 280 85 258 107 266 140 310 151 332 128Z':'M326 103 283 94 260 111 266 139 310 149 329 130Z',pri)}
      ${plates('M55 104 96 98 108 107 66 115 52 124Z',secMat)}
      ${plates('M325 104 284 98 272 107 314 115 328 124Z',secMat)}
      ${line('M64 120 102 112 109 121 103 133 71 140 M316 120 278 112 271 121 277 133 309 140')}
      ${vents(72,120,27,10,4)}${vents(280,120,27,10,4)}
      <!-- Neck, helmet and face -->
      ${plates('M170 99 210 99 215 115 190 122 165 115Z',mat)}
      ${fins}
      ${plates('M151 62 157 39 176 26 204 26 223 39 229 62 224 88 211 105 169 105 156 88Z',secMat)}
      ${plates('M157 55 161 40 177 30 190 37 203 30 219 40 223 55 210 65 190 59 170 65Z',pri)}
      ${plates('M181 34 190 24 199 34 202 54 190 62 178 54Z',secMat)}
      ${plates('M185 35 190 30 195 35 195 51 190 55 185 51Z',mat)}
      ${plates('M152 59 162 62 166 85 160 94 151 82Z M228 59 218 62 214 85 220 94 229 82Z',pri)}
      <path d="M160 65 177 68 190 64 203 68 220 65 216 85 204 89 190 84 176 89 164 85Z" fill="#111d2a" stroke="${metal}" stroke-width="1.4"/>
      ${face}${mouth}
      ${line('M161 48 170 43 176 48 M219 48 210 43 204 48 M165 56 174 57 M215 56 206 57',metal,.75)}
      ${bolts([[59,128],[107,126],[321,128],[273,126],[127,164],[253,164],[146,198],[234,198],[157,80],[223,80],[54,213],[326,213]])}
    </g>
    <g opacity=".35" fill="none" stroke="#e5f4ff" stroke-width="1.2">
      <path d="M58 102 92 96 M288 96 321 102 M123 121 173 116 M207 116 255 121 M162 39 177 29 M203 29 219 39 M47 193 80 197"/>
    </g>
    ${hero?'':`<g fill="none" stroke="#89afcb" opacity=".45"><path d="M10 26V10h20 M350 10h20v16 M10 314v16h20 M350 330h20v-16"/></g>`}
  </svg>`;
}
function cityScene(){
  const buildings=Array.from({length:31},(_,i)=>{
    const x=i*29-10,w=19+(i*17%32),h=46+(i*47%137),y=367-h;
    const windows=Array.from({length:Math.floor(h/14)},(_,j)=>`<path d="M${x+5} ${y+10+j*13}h${w-10}" stroke="#79b7d7" stroke-width="1" opacity=".25"/>`).join('');
    return `<g><path d="M${x} 370V${y}l${w*.3} -${12+i%4*3}h${w*.7}V370Z" fill="${i%3===0?'#263748':'#1d2d3e'}" stroke="#39546a" stroke-width="1"/>${windows}</g>`;
  }).join('');
  return `<svg class="city-scene" viewBox="0 0 900 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#101928"/><stop offset=".55" stop-color="#334a60"/><stop offset=".77" stop-color="#a7574c"/><stop offset="1" stop-color="#101b28"/></linearGradient>
    <radialGradient id="sun"><stop stop-color="#ffd2a4" stop-opacity=".9"/><stop offset=".2" stop-color="#f7986d" stop-opacity=".55"/><stop offset="1" stop-color="#ed6b52" stop-opacity="0"/></radialGradient>
    <linearGradient id="ground" x2="0" y2="1"><stop stop-color="#283444"/><stop offset="1" stop-color="#101722"/></linearGradient></defs>
    <rect width="900" height="480" fill="url(#sky)"/><circle cx="650" cy="274" r="210" fill="url(#sun)"/>
    <g fill="none" stroke="#abc2d7" opacity=".15"><path d="M0 76 255 65 420 80 680 53 900 68 M0 120 210 104 410 120 720 94 900 102 M0 174 230 151 455 164 900 139"/></g>
    ${buildings}
    <path d="M0 365H900V480H0Z" fill="url(#ground)"/>
    <g fill="none" stroke="#7798af" opacity=".2"><path d="M0 389h900 M0 420h900 M0 460h900 M450 365 90 480 M450 365 245 480 M450 365 380 480 M450 365 540 480 M450 365 700 480 M450 365 885 480"/></g>
  </svg>`;
}

// Small line illustrations, drawn on a 32-unit grid.
const lines={
  cut:'M6 21l5 5M8 24l-4 4M7 17l8 8M10 19 23 5l5-1-1 6-14 12M14 18l9-10',
  wash:'M3 23C11 16 18 23 26 4q5 16-14 18M3 28q4-4 8-2t8 0q4-2 8 0M4 14q5-3 7-11 3 7 7 8-3 1-7 6M11 7v6',
  break:'M15 4 5 7v9l5 9 5 3 2-6-5-4 6-7Zm6-1-2 11-3 2 7 4-2 6 5-7 2-12ZM4 3l3 2M2 22l3-1M26 2l-1 2',
  guard:'M16 3 4 8l1 8q1 8 11 13 10-5 11-13l1-8ZM16 8v15M10 12l6-4 6 4M9 17l7 6 7-6',
  arc:'M19 2 5 19h10l-3 11 15-17H16ZM5 6l4 3M3 12h3m21 9-3-2m-2 5 2 4',
  seal:'M16 3 3 16l13 13 13-13ZM16 8l-5 9h5v6l6-9h-6ZM6 5l-2 2m22 18 2 2',
  heal:'M6 17Q11 28 26 25 27 12 15 9T5 5Q3 10 6 17M10 12l18 16M17 19v-6m2 9-7-1M23 3v7m-3-3h7',
  revive:'M10 5h12M16 2v4M7 12l4-3h10l4 3-2 12H9ZM10 28h12M16 12l4 5-4 4-4-4ZM3 16h1m24 0h1',
  swap:'M4 10h23l-6-6m7 18H5l6 6M4 10v4m24 8v-4',
  spark:'M18 3 6 19h9l-2 10 13-16h-9Z',
  wave:'M3 10q3-4 7 0t7 0q4-4 7 0t5 1M3 18q3-4 7 0t7 0q4-4 7 0t5 1M3 25q3-4 7 0t7 0q4-4 7 0t5 1',
  flame:'M16 3c0 6-10 11-10 17a10 10 0 0 0 20 0C26 13 20 12 16 3Zm-5 16q-1 5 5 6',
  compass:'M16 1v5m0 20v5M1 16h5m20 0h5M28 16a12 12 0 1 1-24 0 12 12 0 1 1 24 0ZM21 10l-3 8-8 4 4-9Z',
  cog:'M4 8h24M4 16h24M4 24h24M10 5v6m12 2v6m-8 2v6',
  book:'M16 9Q11 4 3 6v19q6-3 13 2 6-5 13-2V6q-7-2-13 3Zm0 0v17M7 12h4m-4 5h4m10-5h4m-4 5h4',
  scroll:'M8 5h17q4 0 4 5h-6m0 12V10q0-5 3-5M9 5q-3 0-3 5v12m13 5H6q-4 0-4-5h17q0 6 4 5 4-1 4-5h-4M10 11h8m-8 5h7',
  flag:'M6 29V4l9 2L26 3l-3 8 4 7-12 2-9-2',
  glass:'M6 4h20M6 28h20M9 4v5l6 7-6 7v5m14 0v-5l-6-7 6-7V4M11 9h10m-8 15h6',
  back:'M12 7 4 15l8 8M5 15h14q8 0 9 10',
  close:'M7 7l18 18M25 7 7 25',
  confirm:'M5 16l7 7L27 8',
  step:'M4 16h23L17 6m0 20 10-10',
  shield:'M16 3 5 7v9q0 6 11 13 11-7 11-13V7Z',
  prism:'M3 13l6-8h14l6 8-13 15ZM3 13h26M9 5l7 23 7-23',
  sail:'M5 23h23l-5 5H9Zm10-3V4L4 20Zm4 0V9l8 11Z',
  dew:'M7 18q0-4 9-15 9 11 9 15a9 9 0 0 1-18 0ZM12 19q0 3 3 3',
  fuse:'M7 9h18v17H7ZM12 5h8M17 12l-4 6h6l-4 5',
  aim:'M4 16h6m12 0h6M16 4v6m0 12v6m0-22a10 10 0 1 1-.01 0M16 15v2'
}
export const icon=(key,size=20)=>`<svg class="sig" viewBox="0 0 32 32" width="${size}" height="${size}" aria-hidden="true"><path d="${lines[key]||lines.compass}" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round" stroke="currentColor" fill="${key==='spark'||key==='shield'?'currentColor':'none'}"/></svg>`
const faces={
  fox:`<path fill="#d44f32" d="M10 33 9 7 24 18h14L54 6 55 33Z"/><path fill="#622d35" d="M15 24 13 14l9 9m18 0 11-10-3 15Z"/><ellipse fill="#f67838" cx="32" cy="35" rx="23" ry="19"/><path fill="#fff0d7" d="M9 33q12 14 23 6 11 8 23-6-5 21-23 21T9 33Z"/><path d="M17 27l9 3m12 0 9-3" stroke="#66394a" stroke-width="3"/>`,
  hare:`<path fill="#fff3ed" d="M20 32Q5 0 17 2q9 1 12 29m5 0Q40-2 48 3q9 4-5 29Z"/><path fill="#f299a1" d="M23 23Q13 2 18 8l9 17m9 0Q46 1 46 9l-5 17Z"/><ellipse fill="#fff3d6" cx="32" cy="38" rx="22" ry="17"/><path d="M8 36q2-25 24-21 23-3 24 21l-6-6-3-5q-17 11-32 1Z" fill="#55458e"/><circle cx="32" cy="23" r="7" fill="#8cf7f7" stroke="#dc9657" stroke-width="3"/>`,
  owl:`<ellipse fill="#995239" cx="32" cy="36" rx="23" ry="20"/><g fill="#fff2d3" stroke="#f4b449" stroke-width="2"><circle cx="21" cy="36" r="11"/><circle cx="43" cy="36" r="11"/></g><ellipse fill="#136364" cx="32" cy="20" rx="30" ry="6"/><path fill="#55b59c" d="M12 19q18-29 39 0Z"/><path fill="#feca72" d="M30 10Q15 9 15 2q13-2 15 8Z"/>`
}
export function portrait(id){
  return `<svg viewBox="0 0 64 64" class="portrait" aria-hidden="true">${faces[id]}<g fill="#23213c"><ellipse cx="22" cy="36" rx="3.4" ry="4.3"/><ellipse cx="42" cy="36" rx="3.4" ry="4.3"/></g><path fill="${id==='owl'?'#f09c3c':'#633238'}" d="M27 41q5-3 10 0l-5 5Z"/></svg>`
}

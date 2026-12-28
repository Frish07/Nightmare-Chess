// Original vector silhouettes, shared geometry for consistent white/black sets.
export const shapes = {
p: '<circle cx="50" cy="25" r="11"/><path d="M43 37h14c-1 16 1 24 11 32H32c10-8 12-16 11-32Z"/><path d="M31 71h38l4 10H27Z"/>',
r: '<path d="M27 18h11v12h7V18h10v12h7V18h11v24l-9 7 3 23H33l3-23-9-7Z"/><path d="M31 72h38l5 10H26Z"/><path d="M36 43h28"/>',
n: '<path d="m30 69 5-15 17-11-17 1-10-9 15-17 1-9 12 7c24 3 24 26 20 53Z"/><path d="m40 29 7-5"/><path d="M31 71h40l4 11H26Z"/><path d="M58 32c8 12-5 17-7 29"/>',
b: '<path d="M50 14c-6 10-17 16-17 27 0 8 8 14 17 14s17-6 17-14c0-11-11-17-17-27Z"/><path d="m54 28-8 15"/><path d="M42 55h16l8 15H34Z"/><path d="M30 72h40l5 10H25Z"/><circle cx="50" cy="11" r="4"/>',
q: '<path d="m27 31 11 11 12-18 12 18 11-11-9 35H36Z"/><circle cx="25" cy="26" r="5"/><circle cx="50" cy="19" r="5"/><circle cx="75" cy="26" r="5"/><path d="M35 67h30l5 7H30Z"/><path d="M29 76h42l4 7H25Z"/>',
k: '<path d="M46 10h8v9h9v8h-9v9h-8v-9h-9v-8h9Z"/><path d="M50 43c-21-19-33 1-20 15l8 10h24l8-10c13-14 1-34-20-15Z"/><path d="M35 68h30l5 7H30Z"/><path d="M29 77h42l4 7H25Z"/>'
};
export function pieceSvg(type,color){const fill=color==='w'?'#f8f5e9':'#45433f';const stroke=color==='w'?'#56534b':'#191918';return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${shapes[type]}</g></svg>`;}

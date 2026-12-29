// Both expressions use the same eye anchors for the beam effects.
export function portrait(angry = false, possessed = false) {
  const skin = angry ? "#ffaf86" : "#efb18f",
    hair = angry ? "#180e0f" : "#433432";
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path fill="#660f17" d="M1 200Q4 173 51 155L72 137H128L149 155Q196 173 199 200Z"/>
  <path fill="#ac1b24" d="M72 131Q37 140 38 169L89 199H111L162 169Q163 140 128 131Z"/>
  <path fill="#ca8064" d="M75 110H125V155L100 180L75 155Z"/>
  <path fill="#96141d" d="M50 145L100 180L150 145L157 170L109 200H91L43 170Z"/>
  <path stroke="#510b10" stroke-width="4" d="M83 183V200M117 183V200"/>
  <g fill="${skin}"><path d="M62 80Q43 68 61 108L69 110H131L139 108Q157 68 138 80Z"/>
  <path d="M60 49Q100 4 140 49L136 103Q130 138 100 149Q70 138 64 103Z"/></g>
  <g fill="${hair}"><path d="M60 86L55 52Q55 36 62 32Q59 21 78 19Q120 3 127 21Q145 21 144 54L139 86L130 49Q128 36 116 38L82 39Q68 39 67 55Z"/>
  <path d="M65 100Q70 118 79 120L81 109Q100 101 119 109L121 120Q130 118 135 100L129 133Q106 158 100 155Q94 158 71 133ZM84 116L86 129L96 135L96 128H104V135L114 129L116 116Z" fill-rule="evenodd"/></g>
  <path d="M65 30L101 18L120 21L100 28L109 33H72L63 43Z" fill="#fff" opacity=".09"/>
  <path d="M99 81L94 101L104 102" fill="none" stroke="#be7358" stroke-width="2.5"/>
  ${[80, 120]
    .map(
      (x) => `<g transform="translate(${x} 83)">
  <path d="M-13 -11Q-2 ${angry ? -22 : -16} 12 -11" fill="none" stroke="${hair}" stroke-width="5" stroke-linecap="round"/>
  <ellipse rx="12" ry="${angry ? 12 : 5}" fill="white" stroke="${angry ? "#5c2019" : "#dc9279"}" stroke-width="${angry ? 5 : 1}"/>
  <circle r="${angry ? 5 : 4}" fill="${hair}"/><circle cx="-1" cy="-1" r="1.5" fill="#fff"/>
  </g>`,
    )
    .join("")}
  ${angry ? '<path d="M81 117Q100 105 119 117Q100 152 81 117" fill="#240608"/><path d="M84 117Q100 111 116 117L113 121H87Z" fill="white"/>' : '<g stroke="#fff" stroke-width="3" fill="#ffffff30"><rect x="61" y="75" width="35" height="22" rx="10"/><rect x="104" y="75" width="35" height="22" rx="10"/><path d="M96 80H104"/></g><path fill="white" d="M86 116Q100 120 114 116Q100 130 86 116"/>'}
  ${possessed ? '<g fill="black"><circle cx="80" cy="83" r="16"/><circle cx="120" cy="83" r="16"/></g>' : ""}</svg>`;
}

export const kitten = `<svg viewBox="0 0 200 200" role="img" aria-label="Рыжий котёнок">
<path fill="#dda16d" d="M37 200Q27 130 69 113H144Q188 132 193 200Z"/>
<ellipse cx="109" cy="184" rx="43" ry="53" fill="#fff1df"/>
<path fill="#f3cfaa" d="M40 77Q24 -22 60 15L86 39Q108 30 134 39L161 12Q193 -17 175 82C195 169 19 170 40 77"/>
<path fill="#d69286" d="M45 63L41 17L74 43ZM146 43L175 16L170 64Z"/>
<path fill="#cc8953" d="M79 39L97 36L99 58ZM107 33L121 34L111 64ZM129 37L145 35L124 55ZM36 87L53 97L37 96ZM179 85L162 97L181 94ZM165 152L190 148L170 161Z"/>
<path fill="#fff3e3" d="M51 111Q51 56 85 65L109 96Q133 43 161 78Q183 120 135 137Q73 153 51 111"/>
${[79, 139].map((x) => `<g transform="translate(${x},91)"><ellipse rx="17" ry="19" fill="#84904d"/><ellipse rx="13" ry="16" fill="#252412"/><circle cx="-5" cy="-7" r="6" fill="white"/><circle cx="7" cy="5" r="3" fill="white"/></g>`).join("")}
<path fill="#ef8e88" d="M99 112Q109 104 119 112L109 120Z"/>
<path stroke="#b8776a" stroke-width="2" fill="none" d="M109 118Q110 130 95 125M109 119Q108 130 124 125M85 114L43 106M85 120L42 125M132 114L175 105M132 120L175 125"/>
<path fill="#f5c99d" stroke="#ba825c" stroke-width="2" d="M62 197Q19 204 18 153C-7 121 18 96 24 113Q37 90 44 112Q67 100 59 138L73 172Z"/>
<g fill="#e89993"><ellipse cx="35" cy="139" rx="14" ry="11"/><ellipse cx="18" cy="123" rx="5" ry="8"/><ellipse cx="34" cy="117" rx="6" ry="8"/><ellipse cx="50" cy="122" rx="5" ry="8"/></g></svg>`;

export const hollow = `<svg viewBox="0 0 200 200" role="img" aria-label="Пустоглазый кот">
<defs><radialGradient id="fur"><stop stop-color="#fff"/><stop offset=".48" stop-color="#bdbdbd"/><stop offset="1" stop-color="#181818"/></radialGradient>
<filter id="grain"><feTurbulence baseFrequency=".48" numOctaves="3" result="noise"/><feComposite in="noise" in2="SourceGraphic" operator="in" result="texture"/><feColorMatrix in="texture" type="saturate" values="0"/><feBlend in2="SourceGraphic" mode="multiply"/></filter></defs>
<path filter="url(#grain)" fill="url(#fur)" d="M45 200L69 116L52 76L47 4L78 30L123 28L154 3L146 77L130 116L156 200Z"/>
${[76, 124].map((x) => `<g transform="translate(${x},71)"><circle r="17" fill="#242424"/><circle r="13" fill="#dedede"/><ellipse rx="7" ry="9" fill="black"/></g>`).join("")}
<path d="M91 94L100 99L109 94M100 99V107M79 111Q100 105 121 111Q102 128 79 111" fill="none" stroke="#292929" stroke-width="3"/></svg>`;

export const tendrils = `<svg class="tendrils" viewBox="0 0 200 200" aria-hidden="true">
${["M72 172C-50 150 66 64 5 38Q55 48 32 107T72 172", "M83 171C-17 108 122 22 22 5Q91 32 38 86T83 171", "M109 170C236 135 137 22 195 7Q148 11 158 86T109 170", "M135 160C217 175 197 86 178 63Q218 109 135 160"].map((d) => `<path d="${d}" stroke="#a33946" stroke-width="2" fill="#1e0615"/>`).join("")}</svg>`;

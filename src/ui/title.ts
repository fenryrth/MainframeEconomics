export function showTitle(root: HTMLElement, enter: () => void) {
  root.className = 'splash'
  root.innerHTML = `
    <div class="corners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="online">SYSTEM ONLINE</div>
    <svg aria-hidden="true" viewBox="0 0 316 260" fill="currentColor">
      <path d="M0 206V0H63L158 122 253 0H316V206H296V20H263L158 155 53 20H20V206Z"/>
      <path d="M44 206V59L158 191 272 59V206H252V113L158 221 64 113V206Z"/>
      <path d="M10 240H306V260H10Z"/>
    </svg>
    <h1>MAINFRAME<span>ECONOMICS</span></h1>
    <p class="tagline">GLOBAL ECONOMIC SIMULATION</p>
    <p class="command">THE MARKET AWAITS YOUR COMMAND.</p>
    <button aria-label="Enter Mainframe Economics" title="Enter main menu"></button>`
  const button = root.querySelector('button')!
  button.onclick = enter
  root.onkeydown = event => {
    if (event.key === 'Escape' || event.key === 'Enter') {
      event.preventDefault()
      enter()
    }
  }
  button.focus()
}

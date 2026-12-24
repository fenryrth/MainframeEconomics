import '../ui/terminal.css'
import { showMenu } from '../ui/menu'

const root = document.querySelector('main')!

function start() {
  root.className = 'workspace'
  root.innerHTML = '<button>[ESC] MAIN MENU</button>'
  const back = root.querySelector('button')!
  back.onclick = () => showMenu(root, start)
  back.focus()
  root.onkeydown = event => {
    if (event.key === 'Escape') back.click()
  }
}

showMenu(root, start)

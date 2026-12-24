import { release } from './version'

document.querySelector('main')!.textContent = `${document.title} ${release}`

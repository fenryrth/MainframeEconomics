export const speeds = [1, 4, 16]

export class Clock {
  paused = true
  speed = 1
  private hidden = false
  private previous = 0
  private elapsed = 0

  constructor(private advance: () => boolean, private now = () => performance.now()) {}

  tick() {
    const time = this.now()
    if (!this.paused && !this.hidden) {
      this.elapsed += (time - this.previous) * this.speed
      while (this.elapsed >= 2000) {
        this.elapsed -= 2000
        if (!this.advance()) {
          this.paused = true
          this.elapsed = 0
          break
        }
      }
    }
    this.previous = time
  }

  update(paused: boolean, speed = this.speed, hidden = this.hidden) {
    this.tick()
    this.paused = paused
    this.speed = speed
    this.hidden = hidden
  }
}

import { YEAR_START, YEAR_END } from "./constants";

export class PhysicsEngine {
  public position = { x: 0, y: 0 };
  public velocity = { x: 0, y: 0 };
  
  get emojiRadius() {
    const progress = Math.min(1, Math.max(0, (this.year - YEAR_START) / (YEAR_END - YEAR_START)));
    const maxSize = 24 * 1.2; // 28.8
    const minSize = 12;
    return maxSize - progress * (maxSize - minSize);
  }

  private trail: { x: number, y: number }[] = [];
  private boundary = { cx: 0, cy: 0, radius: 0 };
  private width = 0;
  private height = 0;
  public year = YEAR_START;
  private speed = 400; // pixels per second
  
  public circleRotation = 0;
  public holeSize = Math.PI * 0.2; // 10% of 2PI is 36 degrees
  public hasEscaped = false;
  
  public onCollision?: (angle: number, year: number, x: number, y: number) => void;

  initialize(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.boundary.cx = width / 2;
    this.boundary.cy = height / 2;
    this.boundary.radius = Math.min(width, height) * 0.45;
    
    this.position.x = this.boundary.cx;
    this.position.y = this.boundary.cy;
    
    const angle = Math.random() * Math.PI * 2;
    this.velocity.x = Math.cos(angle) * this.speed;
    this.velocity.y = Math.sin(angle) * this.speed;
    
    this.trail = [];
    this.year = YEAR_START;
    this.circleRotation = 0;
    this.hasEscaped = false;
  }

  update(delta: number) {
    // Add some gravity
    const gravity = 800;
    this.velocity.y += gravity * delta;

    this.position.x += this.velocity.x * delta;
    this.position.y += this.velocity.y * delta;

    // Record trail (kept for structure, canvas might not use it)
    this.trail.push({ x: this.position.x, y: this.position.y });
    if (this.trail.length > 25) {
      this.trail.shift();
    }

    if (this.hasEscaped) return;

    // Collision with circular boundary
    const dx = this.position.x - this.boundary.cx;
    const dy = this.position.y - this.boundary.cy;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const ballAngle = Math.atan2(dy, dx);

    let angleDiff = (ballAngle - this.circleRotation) % (Math.PI * 2);
    if (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
    if (angleDiff > Math.PI) angleDiff -= Math.PI * 2;

    if (this.year >= YEAR_END) {
      // Pull hole to ball to guarantee escape
      const trackSpeed = 10.0;
      this.circleRotation += angleDiff * trackSpeed * delta;
    } else {
      // Normal rotation + dodge ball
      let targetSpeed = 1.0;
      const dodgeForce = Math.exp(-Math.abs(angleDiff) * 3.0);
      targetSpeed -= (angleDiff >= 0 ? 1 : -1) * dodgeForce * 10.0;
      this.circleRotation += targetSpeed * delta;
    }

    // Normalize rotation
    this.circleRotation = this.circleRotation % (Math.PI * 2);
    if (this.circleRotation < 0) this.circleRotation += Math.PI * 2;

    if (distance + this.emojiRadius >= this.boundary.radius) {
      let collisionAngle = Math.atan2(dy, dx);
      
      if (this.year >= YEAR_END) {
        // Guarantee the hole is exactly at the collision point
        this.circleRotation = collisionAngle;
      }

      let relativeAngle = (collisionAngle - this.circleRotation) % (Math.PI * 2);
      if (relativeAngle < -Math.PI) relativeAngle += Math.PI * 2;
      if (relativeAngle > Math.PI) relativeAngle -= Math.PI * 2;
      
      const isInsideHole = Math.abs(relativeAngle) < (this.holeSize / 2);
      const dotVelocity = this.velocity.x * dx + this.velocity.y * dy;
      
      // If moving outwards
      if (dotVelocity > 0) {
        if (this.year >= YEAR_END && isInsideHole) {
          // Check if completely outside to mark escaped
          if (distance - this.emojiRadius > this.boundary.radius) {
             this.hasEscaped = true;
          }
        } else {
          // Only bounce if not in hole or year < YEAR_END
          // Actually, if year < YEAR_END and it hits the hole, it bounces anyway (hole is closed)
          
          // Reposition to boundary to prevent getting stuck
          const overlap = (distance + this.emojiRadius) - this.boundary.radius;
          const nx = dx / distance;
          const ny = dy / distance;
          this.position.x -= nx * overlap;
          this.position.y -= ny * overlap;

          // Reflect velocity
          const dot = this.velocity.x * nx + this.velocity.y * ny;
          this.velocity.x = this.velocity.x - 2 * dot * nx;
          this.velocity.y = this.velocity.y - 2 * dot * ny;

          // Add restitution/speed
          const currentSpeed = Math.sqrt(this.velocity.x * this.velocity.x + this.velocity.y * this.velocity.y);
          if (currentSpeed < this.speed) {
            const factor = this.speed / currentSpeed;
            this.velocity.x *= factor;
            this.velocity.y *= factor;
          }
          
          if (this.year < YEAR_END) {
             this.year += 1;
          }
          
          if (this.onCollision) {
            this.onCollision(collisionAngle, this.year, this.position.x, this.position.y);
          }
        }
      }
    }
  }

  getCircle() {
    return this.boundary;
  }

  getTrail() {
    return this.trail;
  }
}

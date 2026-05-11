---
name: canvas-physics-sim
description: Bootstraps a Next.js React physics simulation environment using the HTML5 Canvas. Use this skill when asked to create 2D bouncing physics simulations, geometric shape animations, interactive canvas loops, or particle effects.
---

# Canvas Physics Simulation

This skill provides the boilerplate and architecture to quickly spin up high-performance, object-oriented 2D physics simulations in a React/Next.js environment using the HTML5 Canvas API.

## Core Concepts

The architecture relies on decoupling the mathematical state (PhysicsEngine) from the React rendering loop (SimulationCanvas).

1.  **State Management**: Instead of using React state (`useState`) which causes cascading re-renders, the simulation stores complex mutating class instances inside a `useRef`.
2.  **Animation Loop**: `useAnimationLoop` hooks into the browser's `requestAnimationFrame` and provides a calculated `delta` (time since last frame) to the engine to ensure framerate-independent movement.
3.  **Drawing**: The canvas is cleared and completely redrawn every frame based on the coordinates provided by the `PhysicsEngine`.

## Implementation Strategy

When tasked with building a physics simulation:

1.  **Scaffold**: Use the boilerplate found in `assets/template-code` as your starting point. You can read these files to see how the architecture is established.
    *   `assets/template-code/src/lib/PhysicsEngine.ts`: Mathematical logic, boundaries, collision detection.
    *   `assets/template-code/src/hooks/useAnimationLoop.ts`: Frame synchronizer.
    *   `assets/template-code/src/hooks/useResizeAspect.ts`: Viewport resizing math.
    *   `assets/template-code/src/components/SimulationCanvas.tsx`: Canvas drawing logic and particle systems.
2.  **Modify Engine**: Adjust `PhysicsEngine.ts` to support the required physics (e.g., adding box collisions instead of circle boundaries, applying gravity vectors, tweaking restitution/bounciness).
3.  **Modify Canvas**: Adjust `SimulationCanvas.tsx` to handle visual effects like bloom (`globalCompositeOperation = "lighter"`), particle dust off collisions, and trails.
4.  **Dependencies**: The canvas uses standard HTML5 Context 2D. No external physics engine (like Matter.js) is required for these tasks unless specifically requested.

## Particle Systems

To implement collision impact dust or trails:
*   Pass exact `x,y` coordinates from the engine's boundary check to the canvas via an `onCollision` callback.
*   In the canvas, maintain a `particlesRef` array. Push new objects into it upon collision.
*   In the animation loop, iterate backward through the `particlesRef`, applying velocity and decaying `life`, removing the particle when `life <= 0`. Draw them using their `life` value as an opacity or scale modifier.

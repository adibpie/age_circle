import * as Tone from "tone";

export class AudioEngine {
  private synth: Tone.PolySynth | null = null;
  private initialized = false;

  initialize() {
    if (this.initialized) return;
    this.synth = new Tone.PolySynth(Tone.Synth).toDestination();
    this.initialized = true;
  }

  playNote(angle: number, year: number) {
    if (!this.synth) return;
    
    // Attempt to start Tone.js context if not running
    if (Tone.context.state !== "running") {
      Tone.start().catch(console.error);
    }
    
    const notes = ["C", "D", "E", "F", "G", "A", "B"];
    // Normalize angle to 0 - 2PI
    let normalizedAngle = angle;
    if (normalizedAngle < 0) normalizedAngle += Math.PI * 2;
    
    const index = Math.floor((normalizedAngle / (Math.PI * 2)) * notes.length) % notes.length;
    const note = notes[index >= 0 ? index : 0];
    
    // Map year to octave (e.g., octaves 3 to 6)
    const octave = Math.min(6, 3 + Math.floor(year / 5));
    const noteName = `${note}${octave}`;
    
    this.synth.triggerAttackRelease(noteName, "8n");
  }
}

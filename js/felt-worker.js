// Synthesises felt-piano notes off the main thread, so preparing the music never stalls the page.
import { synthFeltPiano } from '../lib/paper-music.js';
onmessage = (e) => { const { midi, seed, sr } = e.data; const pcm = synthFeltPiano(midi, seed, sr); postMessage({ midi, pcm }, [pcm.buffer]); };

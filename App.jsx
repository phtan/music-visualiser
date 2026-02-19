{/*

## Welcome

### begin Preamble

I want a program.

Input of program: music from a microphone
Output of program: text and graphics on a screen, that responds according to the input-ed music.

Details of text output:
- When the music is a certain frequency, the text should change its font-face and word.
- The words should be obtained from Grimm's Fairy Tales, which is in the public domain, as far as I understand.
- The words should be sorted by emotional weight. For example, "blood" should have a high weight, while "porridge" should have a low weight.
- when the quality of the input-ed music is more treble, the word should change to a low-emotional-weight word. (eg. "wedding", "bed", "cottage")
- when the quality of the input-ed music is more bass, the word should change to a high-emotional-weight word. (eg. "bear, wolf, axe").

### end Preamble

tools:

React JS
Github Codespace

note:

the below code is a work-in-progress and is not intended to work "out of the box". i.e. some assembly required.

### end Welcome

import './App.css';



function App() {


  return (





    
  
    <div className="App">
      <header className="App-header">
        <img src="Octocat.png" className="App-logo" alt="logo" />
        <p>
          GitHub Codespaces <span className="heart">♥️</span> React
        </p>
        <p className="small">
          Edit <code>src/App.jsx</code> and save to reload.
        </p>
        <p>
          <a
            className="App-link"
            href="https://reactjs.org"
            target="_blank"
            rel="noopener noreferrer"
          >
            Learn React
          </a>
        </p>
      </header>
    </div>
    
  );
}

export default App;
*/}
import React, { useState, useEffect, useRef } from 'react';

// Curated word list from Grimm's Fairy Tales with emotional weight scores
const GRIMM_WORDS = [
  { word: 'blood', weight: 0.95 },
  { word: 'death', weight: 0.98 },
  { word: 'witch', weight: 0.85 },
  { word: 'forest', weight: 0.45 },
  { word: 'princess', weight: 0.30 },
  { word: 'castle', weight: 0.35 },
  { word: 'gold', weight: 0.50 },
  { word: 'curse', weight: 0.90 },
  { word: 'porridge', weight: 0.10 },
  { word: 'bread', weight: 0.15 },
  { word: 'mirror', weight: 0.40 },
  { word: 'poison', weight: 0.92 },
  { word: 'sleep', weight: 0.25 },
  { word: 'kiss', weight: 0.55 },
  { word: 'dragon', weight: 0.80 },
  { word: 'sword', weight: 0.75 },
  { word: 'tears', weight: 0.70 },
  { word: 'kingdom', weight: 0.35 },
  { word: 'magic', weight: 0.60 },
  { word: 'rose', weight: 0.35 },
  { word: 'thorn', weight: 0.65 },
  { word: 'heart', weight: 0.60 },
  { word: 'beast', weight: 0.75 },
  { word: 'tower', weight: 0.40 },
  { word: 'spinning', weight: 0.20 },
  { word: 'needle', weight: 0.50 },
  { word: 'glass', weight: 0.30 },
  { word: 'slipper', weight: 0.25 },
  { word: 'midnight', weight: 0.55 },
  { word: 'stepmother', weight: 0.80 },
  { word: 'huntsman', weight: 0.65 },
  { word: 'apple', weight: 0.45 },
  { word: 'dwarf', weight: 0.35 },
  { word: 'fire', weight: 0.70 },
  { word: 'bones', weight: 0.85 },
  { word: 'grave', weight: 0.88 },
  { word: 'wedding', weight: 0.40 },
  { word: 'child', weight: 0.50 },
  { word: 'mother', weight: 0.45 },
  { word: 'father', weight: 0.40 },
  { word: 'darkness', weight: 0.75 },
  { word: 'light', weight: 0.30 },
  { word: 'wish', weight: 0.35 },
  { word: 'fear', weight: 0.80 },
  { word: 'joy', weight: 0.25 },
  { word: 'hunger', weight: 0.70 },
  { word: 'crumb', weight: 0.20 },
  { word: 'path', weight: 0.40 },
  { word: 'wolf', weight: 0.85 },
  { word: 'grandmother', weight: 0.35 }
];

export default function MusicVisualizer() {
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState(null);
  const [currentWord, setCurrentWord] = useState(GRIMM_WORDS[0]);
  const [customText, setCustomText] = useState('');
  const [useCustomText, setUseCustomText] = useState(false);
  const [customWords, setCustomWords] = useState([]);
  const canvasRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const dataArrayRef = useRef(null);
  const animationFrameRef = useRef(null);
  const wordTimerRef = useRef(null);
  const wordIntervalRef2 = useRef(null);

  // Analyze emotional weight of a word
  const analyzeEmotionalWeight = (word) => {
    const lowerWord = word.toLowerCase();
    
    // High emotional weight words (negative/intense)
    const highWeight = [
      'death', 'blood', 'murder', 'kill', 'pain', 'suffer', 'torture', 'evil',
      'hate', 'rage', 'terror', 'horror', 'scream', 'wound', 'poison', 'curse',
      'damn', 'hell', 'devil', 'demon', 'witch', 'grave', 'corpse', 'bones',
      'war', 'battle', 'fight', 'attack', 'violent', 'cruel', 'savage', 'brutal',
      'destroy', 'ruin', 'catastrophe', 'disaster', 'tragedy', 'agony', 'despair',
      'nightmare', 'fear', 'dread', 'panic', 'anxiety', 'grief', 'sorrow', 'loss'
    ];
    
    // Medium-high emotional weight
    const mediumHighWeight = [
      'danger', 'threat', 'risk', 'peril', 'hazard', 'wound', 'injury', 'harm',
      'wolf', 'beast', 'dragon', 'monster', 'ghost', 'spirit', 'shadow', 'darkness',
      'storm', 'thunder', 'lightning', 'fire', 'flame', 'burn', 'freeze', 'cold',
      'angry', 'fury', 'wrath', 'vengeance', 'revenge', 'betray', 'lie', 'deceive',
      'alone', 'lonely', 'abandon', 'lost', 'forget', 'regret', 'shame', 'guilt',
      'cry', 'weep', 'tears', 'sad', 'melancholy', 'bitter', 'harsh', 'sharp'
    ];
    
    // Medium emotional weight
    const mediumWeight = [
      'magic', 'spell', 'enchant', 'transform', 'change', 'shift', 'turn',
      'quest', 'journey', 'adventure', 'search', 'seek', 'find', 'discover',
      'secret', 'mystery', 'hidden', 'unknown', 'strange', 'curious', 'wonder',
      'heart', 'soul', 'spirit', 'mind', 'body', 'flesh', 'bone',
      'kiss', 'embrace', 'touch', 'hold', 'grasp', 'reach', 'pull', 'push',
      'night', 'midnight', 'dusk', 'dawn', 'twilight', 'moon', 'star',
      'king', 'queen', 'prince', 'princess', 'lord', 'lady', 'knight'
    ];
    
    // Low-medium emotional weight
    const lowMediumWeight = [
      'house', 'home', 'cottage', 'castle', 'tower', 'room', 'door', 'window',
      'forest', 'wood', 'tree', 'leaf', 'branch', 'root', 'trunk',
      'path', 'road', 'way', 'bridge', 'gate', 'wall', 'fence',
      'garden', 'flower', 'rose', 'bloom', 'petal', 'thorn', 'seed',
      'bird', 'dove', 'raven', 'crow', 'sparrow', 'swan', 'eagle',
      'light', 'bright', 'shine', 'glow', 'gleam', 'shimmer', 'sparkle',
      'gold', 'silver', 'jewel', 'treasure', 'crown', 'ring', 'gem'
    ];
    
    // Low emotional weight (mundane/everyday)
    const lowWeight = [
      'bread', 'cake', 'food', 'eat', 'drink', 'water', 'milk', 'soup',
      'porridge', 'grain', 'wheat', 'flour', 'salt', 'sugar', 'butter',
      'table', 'chair', 'bed', 'pillow', 'blanket', 'cloth', 'thread',
      'needle', 'scissors', 'knife', 'spoon', 'fork', 'plate', 'cup',
      'walk', 'run', 'sit', 'stand', 'sleep', 'wake', 'rest', 'work',
      'day', 'week', 'month', 'year', 'time', 'hour', 'minute',
      'number', 'count', 'measure', 'size', 'shape', 'form', 'pattern'
    ];
    
    if (highWeight.includes(lowerWord)) return 0.85 + Math.random() * 0.15;
    if (mediumHighWeight.includes(lowerWord)) return 0.65 + Math.random() * 0.20;
    if (mediumWeight.includes(lowerWord)) return 0.45 + Math.random() * 0.20;
    if (lowMediumWeight.includes(lowerWord)) return 0.25 + Math.random() * 0.20;
    if (lowWeight.includes(lowerWord)) return 0.05 + Math.random() * 0.20;
    
    // Default weight for unknown words - analyze based on word characteristics
    let weight = 0.35; // neutral baseline
    
    // Longer words tend to be more formal/serious
    if (lowerWord.length > 8) weight += 0.1;
    
    // Words with harsh consonants
    if (/[kgxz]/.test(lowerWord)) weight += 0.05;
    
    // Words with soft sounds
    if (/[lmn]/.test(lowerWord)) weight -= 0.05;
    
    return Math.max(0, Math.min(1, weight + Math.random() * 0.1));
  };

  // Process custom text into words with weights
  const processCustomText = (text) => {
    const words = text
      .toLowerCase()
      .replace(/[^a-z\s]/g, ' ') // Remove punctuation
      .split(/\s+/)
      .filter(word => word.length > 2); // Filter out very short words
    
    const uniqueWords = [...new Set(words)]; // Remove duplicates
    
    return uniqueWords.map(word => ({
      word: word,
      weight: analyzeEmotionalWeight(word)
    }));
  };

  const handleCustomTextSubmit = () => {
    if (customText.trim()) {
      const processed = processCustomText(customText);
      if (processed.length > 0) {
        setCustomWords(processed);
        setUseCustomText(true);
        setCurrentWord(processed[0]);
      }
    }
  };

  const handleUseGrimm = () => {
    setUseCustomText(false);
    setCurrentWord(GRIMM_WORDS[0]);
  };
  {/* const wordIntervalRef2 = useRef(null); */}

  const startListening = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(stream);
      
      analyser.fftSize = 2048;
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      
      source.connect(analyser);
      
      audioContextRef.current = audioContext;
      analyserRef.current = analyser;
      dataArrayRef.current = dataArray;
      
      setIsListening(true);
      setError(null);
      
      // Start word rotation
      startWordRotation();
      setInterval(rotateWord, 1000);
    } catch (err) {
      setError('Microphone access denied. Please allow microphone access to use the visualizer.');
      console.error('Error accessing microphone:', err);
    }
  };

  const rotateWord = () => {
      const wordList = useCustomText ? customWords : GRIMM_WORDS;
      if (wordList.length > 0) {
        const randomIndex = Math.floor(Math.random() * wordList.length);
        setCurrentWord(wordList[randomIndex]);
        console.log("hello my word is: " + currentWord.word);
      }
    };
    
  const startWordRotation = () => {
   
   
   // Clear any existing interval
   if (wordIntervalRef2.current) {
      clearInterval(wordIntervalRef2.current);
    }
    console.log("starting word program. hellow world");
    
    
    // Change word every 4 seconds consistently
    rotateWord(); // Set initial word
    // const ran = Math.random(); // between 0 and 1 
   // wordIntervalRef2.current = setInterval(rotateWord, 1000);
  };

  const stopListening = () => {
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (wordTimerRef.current) {
      clearTimeout(wordTimerRef.current);
    }
    if (wordIntervalRef2.current) {
      clearInterval(wordIntervalRef2.current);
    }
    setIsListening(false);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isListening) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    let time = 0;

    const draw = () => {
      if (!analyserRef.current || !dataArrayRef.current) return;

      analyserRef.current.getByteFrequencyData(dataArrayRef.current);
      
      // Calculate average volume and frequency distribution
      const dataArray = dataArrayRef.current;
      let sum = 0;
      let bassSum = 0;
      let midSum = 0;
      let trebleSum = 0;
      
      const bassEnd = Math.floor(dataArray.length * 0.1);
      const midEnd = Math.floor(dataArray.length * 0.4);
      
      for (let i = 0; i < dataArray.length; i++) {
        sum += dataArray[i];
        if (i < bassEnd) bassSum += dataArray[i];
        else if (i < midEnd) midSum += dataArray[i];
        else trebleSum += dataArray[i];
      }
      
      const avgVolume = sum / dataArray.length / 255;
      const bass = bassSum / bassEnd / 255;
      const mid = midSum / (midEnd - bassEnd) / 255;
      const treble = trebleSum / (dataArray.length - midEnd) / 255;

      // Calming color palette based on color theory (analogous blues, greens, earth tones)
      const baseHue = 150 + bass * 60; // Green to blue range
      const saturation = 20 + mid * 30; // Low saturation for calm
      const lightness = 40 + treble * 20; // Medium lightness
      
      // Create gradient background
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, `hsl(${baseHue + 20}, ${saturation}%, ${lightness + 20}%)`);
      gradient.addColorStop(1, `hsl(${baseHue - 20}, ${saturation + 10}%, ${lightness - 10}%)`);
      
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // Draw engraving-style pastoral scene
      ctx.strokeStyle = `rgba(40, 30, 20, ${0.6 + avgVolume * 0.4})`;
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';

      // Horizon line
      const horizonY = height * 0.6;
      
      // Draw rolling hills with hatching (engraving style)
      for (let layer = 0; layer < 3; layer++) {
        const layerY = horizonY + layer * 40;
        const hillIntensity = bass * (3 - layer) * 0.3;
        
        ctx.beginPath();
        for (let x = 0; x < width; x += 10) {
          const hillHeight = Math.sin(x * 0.01 + time * 0.5 + layer) * 30 * (1 + hillIntensity);
          const y = layerY + hillHeight;
          
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        
        // Hatching for depth (engraving technique)
        ctx.globalAlpha = 0.3 - layer * 0.1;
        for (let x = 0; x < width; x += 5) {
          const hillHeight = Math.sin(x * 0.01 + time * 0.5 + layer) * 30 * (1 + hillIntensity);
          const y = layerY + hillHeight;
          
          // console.log("hillHeight " + hillHeight);
          // console.log("y: " + y);
         
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + 3, y + 15);
          ctx.stroke();

          
        // tony here
        // hello world
           if (hillHeight < 50) { 
          const myWord = GRIMM_WORDS.find((element) => element.weight < 0.5);
          // ctx.fillText(myWord.word.toUpperCase(), 500, 500);
          setCurrentWord(myWord.word);
          console.log("below 50. myWord: " + myWord.word);
        }

         if (hillHeight > 50) { 
          const myWord = GRIMM_WORDS.find((element) => element.weight > 0.5);
          ctx.fillText(myWord.word.toUpperCase(), 500, 500);
          console.log("above 50. myWord: " + myWord.word);
        }
        }
        ctx.globalAlpha = 1;


       
      }

      // Draw trees with cross-hatching
      const treeCount = 5 + Math.floor(mid * 3);
      for (let i = 0; i < treeCount; i++) {
        const treeX = (i / treeCount) * width + Math.sin(time * 0.3 + i) * 20;
        const treeY = horizonY - 20 + Math.sin(i * 2) * 30;
        const treeHeight = 60 + Math.sin(i) * 30 + bass * 40;
        const treeWidth = 15 + mid * 10;
        
        // Trunk
        ctx.beginPath();
        ctx.moveTo(treeX, treeY);
        ctx.lineTo(treeX, treeY - treeHeight);
        ctx.stroke();
        
        // Foliage with hatching
        ctx.globalAlpha = 0.4;
        for (let h = 0; h < 8; h++) {
          const foliageY = treeY - treeHeight + h * 5;
          const foliageWidth = treeWidth * (1 - h / 8);
          ctx.beginPath();
          ctx.moveTo(treeX - foliageWidth, foliageY);
          ctx.lineTo(treeX + foliageWidth, foliageY);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // Draw clouds with delicate lines
      ctx.globalAlpha = 0.5;
      const cloudCount = 3 + Math.floor(treble * 2);
      for (let i = 0; i < cloudCount; i++) {
        const cloudX = ((i / cloudCount) * width + time * 10) % width;
        const cloudY = 80 + Math.sin(i) * 40;
        const cloudSize = 40 + treble * 30;
        
        for (let j = 0; j < 5; j++) {
          ctx.beginPath();
          ctx.arc(
            cloudX + j * 15 - 30,
            cloudY + Math.sin(j) * 8,
            cloudSize / 3,
            0,
            Math.PI * 2
          );
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;

      // Birds in the sky (simple V shapes)
      ctx.globalAlpha = 0.6;
      const birdCount = 3 + Math.floor(mid * 4);
      for (let i = 0; i < birdCount; i++) {
        const birdX = ((i / birdCount) * width + time * 15 + i * 50) % width;
        const birdY = 100 + Math.sin(time + i) * 50;
        
        ctx.beginPath();
        ctx.moveTo(birdX - 5, birdY);
        ctx.lineTo(birdX, birdY - 5);
        ctx.lineTo(birdX + 5, birdY);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Foreground grass with fine hatching
      ctx.globalAlpha = 0.4;
      for (let x = 0; x < width; x += 8) {
        const grassHeight = 15 + Math.sin(x * 0.1 + time) * 5 + bass * 10;
        ctx.beginPath();
        ctx.moveTo(x, height);
        ctx.lineTo(x + 2, height - grassHeight);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Draw the word overlay
      drawWordOverlay(ctx, width, height, bass, treble);

      time += 0.01;
      animationFrameRef.current = requestAnimationFrame(draw);
    };

    const drawWordOverlay = (ctx, width, height, bass, treble) => {
      // Calculate emotional weight influenced by bass
      // More bass = heightened emotional weight
      const baseWeight = currentWord.weight;
      const bassInfluence = bass * 0.5; // Bass can add up to 0.5 to weight
      const finalWeight = Math.min(1, baseWeight + bassInfluence);
      
      // Typography influenced by treble
      // More treble = more serifs and decorative elements
      const serifAmount = treble;
      
      // Font selection based on treble
      let fontFamily;
      if (serifAmount > 0.7) {
        fontFamily = 'Georgia, "Times New Roman", serif'; // High serif
      } else if (serifAmount > 0.4) {
        fontFamily = 'Georgia, serif'; // Medium serif
      } else if (serifAmount > 0.2) {
        fontFamily = 'Verdana, sans-serif'; // Low serif (soft sans)
      } else {
        fontFamily = 'Arial, sans-serif'; // Sans-serif
      }
      
      // Font size and weight based on emotional weight
      const baseFontSize = 48;
      const fontSize = baseFontSize + finalWeight * 72; // 48-120px range
      const fontWeight = 300 + Math.floor(finalWeight * 600); // 300-900 range
      
      // Color intensity based on emotional weight
      const colorIntensity = finalWeight;
      const textColor = `rgba(${40 + colorIntensity * 100}, ${30 - colorIntensity * 20}, ${20 - colorIntensity * 10}, ${0.6 + colorIntensity * 0.4})`;
      
      // Position - center of canvas
      const centerX = width / 2;
      const centerY = height / 2;
      
      // Text styling
      ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      // Add text shadow for depth (more shadow with higher weight)
      const shadowBlur = finalWeight * 20;
      ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
      ctx.shadowBlur = shadowBlur;
      ctx.shadowOffsetX = finalWeight * 3;
      ctx.shadowOffsetY = finalWeight * 3;
      
      // Draw outline (engraving style)
      ctx.strokeStyle = textColor;
      ctx.lineWidth = 1 + finalWeight * 2;
      ctx.strokeText(currentWord.word.toUpperCase(), centerX, centerY);
      
      // Draw fill with slight transparency
      ctx.fillStyle = textColor.replace(/[\d.]+\)$/, `${0.3 + colorIntensity * 0.4})`);
      ctx.fillText(currentWord.word.toUpperCase(), centerX, centerY);
      
      // Reset shadow
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
      
      // Add decorative elements for high treble (serifs)
      if (serifAmount > 0.6) {
        ctx.strokeStyle = `rgba(40, 30, 20, ${0.3 * serifAmount})`;
        ctx.lineWidth = 1;
        
        // Measure text for decoration placement
        const textMetrics = ctx.measureText(currentWord.word.toUpperCase());
        const textWidth = textMetrics.width;
        
        // Left flourish
        ctx.beginPath();
        ctx.moveTo(centerX - textWidth / 2 - 20, centerY);
        ctx.lineTo(centerX - textWidth / 2 - 40, centerY - 10);
        ctx.moveTo(centerX - textWidth / 2 - 20, centerY);
        ctx.lineTo(centerX - textWidth / 2 - 40, centerY + 10);
        ctx.stroke();
        
        // Right flourish
        ctx.beginPath();
        ctx.moveTo(centerX + textWidth / 2 + 20, centerY);
        ctx.lineTo(centerX + textWidth / 2 + 40, centerY - 10);
        ctx.moveTo(centerX + textWidth / 2 + 20, centerY);
        ctx.lineTo(centerX + textWidth / 2 + 40, centerY + 10);
        ctx.stroke();
      }
    };

    draw();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isListening]);

  useEffect(() => {
    return () => {
      stopListening();
    };
  }, []);

  // Restart word rotation when switching text sources
  useEffect(() => {
    if (isListening) {
      startWordRotation();
    }
  }, [useCustomText, customWords]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 p-4">
      <div className="max-w-4xl w-full">
        <h1 className="text-3xl font-serif text-amber-100 mb-2 text-center">
          Medieval Pastoral Music Visualizer
        </h1>
        <p className="text-amber-200 mb-6 text-center text-sm">
          Engraving-style scenes that respond to your microphone
        </p>
        
        <div className="relative mb-6">
          <canvas
            ref={canvasRef}
            width={800}
            height={600}
            className="w-full border-4 border-amber-800 rounded shadow-2xl bg-stone-100"
          />
        </div>

        {/* Text Source Selection */}
        <div className="mb-6 bg-gray-800 p-4 rounded-lg border border-amber-700">
          <h3 className="text-amber-100 font-medium mb-3">Word Source</h3>
          
          <div className="flex gap-2 mb-3">
            <button
              onClick={handleUseGrimm}
              className={`px-4 py-2 rounded transition-colors ${
                !useCustomText 
                  ? 'bg-amber-700 text-white' 
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Grimm's Fairy Tales
            </button>
            <button
              onClick={() => setUseCustomText(true)}
              className={`px-4 py-2 rounded transition-colors ${
                useCustomText 
                  ? 'bg-amber-700 text-white' 
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
              disabled={customWords.length === 0}
            >
              Custom Text {customWords.length > 0 && `(${customWords.length} words)`}
            </button>
          </div>

          <div className="space-y-2">
            <label className="text-amber-200 text-sm block">
              Paste your own text (any paragraph, story, or collection of words):
            </label>
            <textarea
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="Enter your text here... The visualizer will extract words and analyze their emotional weight."
              className="w-full h-24 px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-amber-500 focus:outline-none resize-none"
            />
            <button
              onClick={handleCustomTextSubmit}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded transition-colors"
            >
              Process Text
            </button>
          </div>
        </div>

        <div className="flex flex-col items-center gap-4">
          {!isListening ? (
            <button
              onClick={startListening}
              className="px-8 py-3 bg-amber-700 hover:bg-amber-600 text-white rounded-lg font-medium transition-colors shadow-lg"
            >
              Start Visualizer
            </button>
          ) : (
            <button
              onClick={stopListening}
              className="px-8 py-3 bg-red-700 hover:bg-red-600 text-white rounded-lg font-medium transition-colors shadow-lg"
            >
              Stop Visualizer
            </button>
          )}

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <p className="text-amber-300 text-sm text-center max-w-xl">
            The visualizer creates calming pastoral scenes with rolling hills, trees, clouds, and birds.
            Words from {useCustomText ? 'your custom text' : "Grimm's Fairy Tales"} appear with emotional weight analysis: bass frequencies 
            intensify the emotional weight (making words bolder and darker), while treble frequencies 
            add serif typography and decorative flourishes. Words change every 4 seconds.
          </p>
        </div>
      </div>
    </div>
  );
}

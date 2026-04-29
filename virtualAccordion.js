let temperamentBox = document.getElementById('just')
let pitchesInOctave

let attackTime
let decayTime
let sustainLevel
let releaseTime

let reference
let octave
let sustain
let volume
let oscillatorTypes
let oscillatorVolumes
let oscillatorPitches

let useVibrato;
let vibratoFrequency;
let vibratoAmount;

let usePolyphony
let glideTime

let notesPlaying = []
let notePlaying = false;

// Settings
function update() {
  usePolyphony = document.getElementById('use-polyphony').checked
  glideTime = document.getElementById('glide-time').value
  useVibrato = document.getElementById('use-vibrato').checked
  vibratoFrequency = document.getElementById('vib-frequency').value
  vibratoAmount = document.getElementById('vib-depth').value
  attackTime = parseFloat(document.getElementById('attack-time').value) ? parseFloat(document.getElementById('attack-time').value) : 0;
  decayTime = parseFloat(document.getElementById('decay-time').value) ? parseFloat(document.getElementById('decay-time').value) : 0;
  sustainLevel = parseFloat(document.getElementById('sustain-level').value) ? parseFloat(document.getElementById('sustain-level').value) : 0;
  releaseTime = parseFloat(document.getElementById('release-time').value) ? parseFloat(document.getElementById('release-time').value) : 0;
  reference = document.getElementsByName('reference')[0].value;
  octave = document.getElementsByName('main_octave')[0].value;
  sustain = document.getElementById('sustain').checked
  volume = document.getElementsByName('master')[0].value;
  pitchesInOctave = document.getElementById('equal-num').value
  oscillatorTypes = ['sine','sine','sine','sine','sine','sine','sine','sine','sine','sine'];
  oscillatorVolumes = [
    document.getElementsByName('1')[0].value,
    document.getElementsByName('2')[0].value,
    document.getElementsByName('3')[0].value,
    document.getElementsByName('4')[0].value,
    document.getElementsByName('5')[0].value,
    document.getElementsByName('6')[0].value,
    document.getElementsByName('7')[0].value,
    document.getElementsByName('8')[0].value,
    document.getElementsByName('9')[0].value,
    document.getElementsByName('10')[0].value];
  oscillatorPitches = [1,2,3,4,5,6,7,8,9,10];

  if (temperamentBox.checked) {
    document.getElementById('just-controls').hidden = false
    document.getElementById('equal-controls').hidden = true
  } else {
    document.getElementById('just-controls').hidden = true
    document.getElementById('equal-controls').hidden = false
  }
}


let key = 0
let tempKey = document.getElementById('temp-key')
tempKey.addEventListener('change', () => {
  key = tempKey.value
})


// Start code
update()
let context = new AudioContext();

document.addEventListener('change', () => {
  update()
})

class Key {
  constructor(pitch) {
    this.pitch = pitch;
  };
  sound(playTrue) {
    let pitch = this.pitch

    let oscillators = [
      context.createOscillator(),
      context.createOscillator(),
      context.createOscillator(),
      context.createOscillator(),
      context.createOscillator(),
      context.createOscillator(),
      context.createOscillator(),
      context.createOscillator(),
      context.createOscillator(),
      context.createOscillator()
    ];

    let oscillatorGains = []
    oscillators.forEach(function(i) {
      oscillatorGains.push(context.createGain());
    });
    oscillatorGains.forEach(function(item, index) {
      item.gain.value = 0
    });


    let envelopeGain = 0;
    let realeasing = false;

    let sustainInterval
    let currentTime = 0;
    let currentVibrato = 0;
    realeasing = false;
    sustainInterval = setInterval(function () {
      if (useVibrato) {
        currentVibrato = vibratoAmount*Math.sin((Math.PI*currentTime*vibratoFrequency)/500)
      } else {
        currentVibrato = 0;
      }


        oscillators.forEach(function(item, index) {
          item.type = oscillatorTypes[index];

          if (temperamentBox.checked) {

            let currentPitch = pitch - key

            let octavePitch = currentPitch%12;
            if (octavePitch < 0) octavePitch += 12;
            let octavePitchRatio = 0

            if (octavePitch === 1) {
              octavePitchRatio = 16/15
            } else if (octavePitch === 2) {
              octavePitchRatio = 9/8
            } else if (octavePitch === 3) {
              octavePitchRatio = 6/5
            } else if (octavePitch === 4) {
              octavePitchRatio = 5/4
            } else if (octavePitch === 5) {
              octavePitchRatio = 4/3
            } else if (octavePitch === 6) {
              octavePitchRatio = 64/45
            } else if (octavePitch === 7) {
              octavePitchRatio = 3/2
            } else if (octavePitch === 8) { // REVIEW:
              octavePitchRatio = 8/5
            } else if (octavePitch === 9) {
              octavePitchRatio = 5/3
            } else if (octavePitch === 10) {
              octavePitchRatio = 16/9
            } else if (octavePitch === 11) {
              octavePitchRatio = 15/8
            } else {
              octavePitchRatio = 1/1
            }

            item.frequency.value = (reference * Math.pow(Math.pow(2,1/12), key) * oscillatorPitches[index] * octavePitchRatio * (2**(((currentPitch-octavePitch)/12))) * Math.pow(2, octave))
          } else {
            item.frequency.value = reference * oscillatorPitches[index] * Math.pow(Math.pow(2,1/pitchesInOctave), usePolyphony?pitch:monoPitch) * Math.pow(Math.pow(2,1/12),octave*12);
          }
          item.frequency.value = item.frequency.value * Math.pow(Math.pow(2, 1/(pitchesInOctave*100)),currentVibrato)
        })



        if (realeasing) {
          // Do nothing
        } else if (currentTime < attackTime) {
          envelopeGain = (1/attackTime)*currentTime
        } else if (currentTime < attackTime+decayTime) {
          envelopeGain = ((sustainLevel-1)/decayTime)*(currentTime-attackTime)+1
        } else {
          envelopeGain = sustainLevel
        }

        oscillatorGains.forEach(function(item, index) {
          item.gain.value = oscillatorVolumes[index]*volume*envelopeGain;
        });
        currentTime ++
      }, 1);


    oscillators.forEach(function(item, index) {
      item.type = oscillatorTypes[index];

      if (temperamentBox.checked) {

        let currentPitch = pitch - key

        let octavePitch = currentPitch%12;
        if (octavePitch < 0) octavePitch += 12;
        let octavePitchRatio = 0

        if (octavePitch === 1) {
          octavePitchRatio = 16/15
        } else if (octavePitch === 2) {
          octavePitchRatio = 9/8
        } else if (octavePitch === 3) {
          octavePitchRatio = 6/5
        } else if (octavePitch === 4) {
          octavePitchRatio = 5/4
        } else if (octavePitch === 5) {
          octavePitchRatio = 4/3
        } else if (octavePitch === 6) { // REVIEW:
          octavePitchRatio = 729/512
        } else if (octavePitch === 7) {
          octavePitchRatio = 3/2
        } else if (octavePitch === 8) { // REVIEW:
          octavePitchRatio = 14/9
        } else if (octavePitch === 9) {
          octavePitchRatio = 5/3
        } else if (octavePitch === 10) {
          octavePitchRatio = 7/4
        } else if (octavePitch === 11) {
          octavePitchRatio = 15/8
        } else {
          octavePitchRatio = 1/1
        }

        item.frequency.value = (reference * Math.pow(Math.pow(2,1/12), key) * oscillatorPitches[index] * octavePitchRatio * (2**(((currentPitch-octavePitch)/12))) * Math.pow(2, octave))
      } else {
        item.frequency.value = reference * oscillatorPitches[index] * Math.pow(Math.pow(2,1/pitchesInOctave), usePolyphony?pitch:monoPitch) * Math.pow(Math.pow(2,1/12),octave*12);
      }

      item.connect(oscillatorGains[index]);
      oscillatorGains[index].connect(context.destination);
    })

    oscillators.forEach(function(item) {
      item.start()
      notePlaying = true;
    })

    let controller = new AbortController();
    document.addEventListener('keyup', function(e) {
      if (notesPlaying.includes(keyDict[e.code].pitch)) {
        notesPlaying.splice(notesPlaying.indexOf(keyDict[e.code].pitch),1)
      }
      if ((keyDict[e.code].pitch == pitch && usePolyphony) || (keyDict[e.code] && notesPlaying.length == 0)) {
        let currentReleaseTime = 0
        let tempStartReleaseLevel = envelopeGain
        let releaseInterval = setInterval(function () {
          if ((currentReleaseTime >= releaseTime && !sustain) || envelopeGain <= 0) {
            notePlaying = false
            clearInterval(sustainInterval)
            clearInterval(releaseInterval)
            oscillators.forEach(function(item) {
              item.stop();
            })
            controller.abort()
          } else if (!sustain) {

            realeasing = true;
            envelopeGain = ((-tempStartReleaseLevel)/releaseTime)*currentReleaseTime + tempStartReleaseLevel
          }
          currentReleaseTime ++
        }, 1);
      }
    }, {signal: controller.signal});
  };
};

const keyDict = {
  'Digit1' : new Key(-16),
  'Digit2' : new Key(-13),
  'Digit3' : new Key(-10),
  'Digit4' : new Key(-7),
  'Digit5' : new Key(-4),
  'Digit6' : new Key(-1),
  'Digit7' : new Key(2),
  'Digit8' : new Key(5),
  'Digit9' : new Key(8),
  'Digit0' : new Key(11),
  'Minus' : new Key(14),
  'Equal' : new Key(17),
  'KeyQ' : new Key(-15),
  'KeyW' : new Key(-12),
  'KeyE' : new Key(-9),
  'KeyR' : new Key(-6),
  'KeyT' : new Key(-3),
  'KeyY' : new Key(0),
  'KeyU' : new Key(3),
  'KeyI' : new Key(6),
  'KeyO' : new Key(9),
  'KeyP' : new Key(12),
  'BracketLeft' : new Key(15),
  'BracketRight' : new Key(18),
  'Backslash' : new Key(21),
  'KeyA' : new Key(-14),
  'KeyS' : new Key(-11),
  'KeyD' : new Key(-8),
  'KeyF' : new Key(-5),
  'KeyG' : new Key(-2),
  'KeyH' : new Key(1),
  'KeyJ' : new Key(4),
  'KeyK' : new Key(7),
  'KeyL' : new Key(10),
  'Semicolon' : new Key(13),
  'Quote' : new Key(16),
  'KeyZ' : new Key(-13),
  'KeyX' : new Key(-10),
  'KeyC' : new Key(-7),
  'KeyV' : new Key(-4),
  'KeyB' : new Key(-1),
  'KeyN' : new Key(2),
  'KeyM' : new Key(5),
  'Comma' : new Key(8),
  'Period' : new Key(11),
  'Slash' : new Key(14)
}

// monophony settings
let monoKey = new Key(0);
let monoPitch = null;
let prevMonoPitch = null;
let targetMonoPitch = null;
let glideElapsedTime = 0

// let monoNote = () => Math.max(...notesPlaying);
let monoNote = () => notesPlaying.slice(-1)[0];

let monoInterval = setInterval(function () {
  if (notePlaying || isFinite(monoNote())) {
    if (!targetMonoPitch && !prevMonoPitch) {
      monoPitch = monoNote();
    }
    if (isFinite(monoNote()) && targetMonoPitch != monoNote()) {
      prevMonoPitch = monoPitch;
      targetMonoPitch = monoNote();
      glideElapsedTime = 0;
    } else if (glideElapsedTime >= glideTime) {
      monoPitch = targetMonoPitch
    } else if (monoPitch != targetMonoPitch) {
      monoPitch = (((targetMonoPitch-prevMonoPitch)*glideElapsedTime)/glideTime) + prevMonoPitch
      // console.log(2);
      glideElapsedTime ++
    }
  } else {
    prevMonoPitch = null;
    targetMonoPitch = null;
    glideElapsedTime = 0;
  }
}, 1);

document.addEventListener('keydown', function(e) {

  if (e.repeat) {
    // Do nothing
  } else if (usePolyphony) {
    keyDict[e.code].sound(true);
  } else if (keyDict[e.code]){

    if (notesPlaying.length == 0) {
      monoKey.sound(true)
    }
  }
  if (!notesPlaying.includes(keyDict[e.code].pitch)) {
    notesPlaying.push(keyDict[e.code].pitch)
  }
});


document.getElementById('randomize-harmonics').addEventListener('click',()=>{
  document.getElementsByName('1')[0].value = Math.floor(Math.random() * 100)/100;
  document.getElementsByName('2')[0].value = Math.floor(Math.random() * 100)/100;
  document.getElementsByName('3')[0].value = Math.floor(Math.random() * 100)/100;
  document.getElementsByName('4')[0].value = Math.floor(Math.random() * 100)/100;
  document.getElementsByName('5')[0].value = Math.floor(Math.random() * 100)/100;
  document.getElementsByName('6')[0].value = Math.floor(Math.random() * 100)/100;
  document.getElementsByName('7')[0].value = Math.floor(Math.random() * 100)/100;
  document.getElementsByName('8')[0].value = Math.floor(Math.random() * 100)/100;
  document.getElementsByName('9')[0].value = Math.floor(Math.random() * 100)/100;
  document.getElementsByName('10')[0].value = Math.floor(Math.random() * 100)/100;
  update()
})

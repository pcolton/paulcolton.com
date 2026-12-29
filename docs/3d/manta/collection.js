// One entry per work. Cue times are seconds from the first frame.
// Optional cover and hero images keep the archive independent of the full-size stills.
const works = [
  {
    id: 'assembly', title: 'Assembly 07', group: 'Films', type: 'Short film',
    duration: '01:16', youtube: 'olpRp9uiobI', video: 'assembly.mp4?v=2', image: 'assembly.webp?v=2',
    cover: 'assembly-thumb.webp', hero: 'assembly-hero.jpg',
    alt: 'Manta stands on a circular platform in front of six more robots in numbered bays.',
    summary: 'A bare chassis rises through the floor. Robotic arms build Manta from the tracks up.',
    note: 'At 00:22, follow the orange mark on the driver. It makes five and three-quarter turns before the screw seats in the flange.',
    cues: [[0,'Underframe'],[220/24,'Track guards'],[376/24,'Spine'],[530/24,'Fasteners'],[604/24,'Breastplate'],[740/24,'Hand'],[934/24,'Projector'],[1058/24,'Shoulders'],[1148/24,'Sensor wing'],[1309/24,'Canopy'],[1507/24,'First motion'],[1606/24,'Dispatch']]
  },
  {
    id: 'leviathan', title: 'Leviathan', group: 'Films', type: 'Short film',
    duration: '01:00', youtube: 'GpXisanNL8g', video: 'leviathan.mp4', image: '01-over-the-desert.webp', cover: '01-over-the-desert-thumb.webp',
    alt: 'A crescent-shaped carrier hovers above thousands of robots in the desert.',
    summary: 'From a single berth, the camera dives through the ship to the desert below.',
    note: 'The nave alone holds 3,804 berths. As the camera clears the hull, look for the same curve as the sensor wing on each machine below.',
    cues: [[0,'Inside the berth'],[7,'The nave'],[26,'Launch well'],[36,'Below the hull'],[48,'Over the desert']]
  },
  {
    id: 'fog', title: 'Fog', group: 'Films', type: 'Short film',
    duration: '00:22', youtube: 'QE96OxhLvI8', video: 'fog.mp4', image: 'fog-still.webp', cover: 'fog-poster.webp',
    alt: 'Manta faces the camera in blue fog with a red glow inside the cannon.',
    summary: 'Manta rolls out of the fog and takes aim. Contains a bright flash.',
    note: 'The cannon flares, dims for a moment, then fires until the beam fills the frame. I made this film with Claude Opus using the model and rig from Wake.',
    cues: [[0,'Emerge'],[156/24,'Turn'],[246/24,'Raise'],[318/24,'Stance and fire']]
  },
  {
    id: 'wake', title: 'Wake', group: 'Films', type: 'Short film',
    duration: '00:40', youtube: '8sNTTd--RD0', video: 'manta.mp4', image: 'reveal.webp', cover: 'poster.webp', hero: 'look.jpg',
    alt: 'A tracked machine faces the camera, its wing-shaped head lit by amber eyes and its cannon glowing red.',
    summary: 'A hundred amber lights flicker on, two at a time. Manta wakes in the dark.',
    note: 'I wanted Manta to look alive before you could see the whole machine. The lights under the brow come on in pairs, starting in the middle and working out toward the tips.',
    cues: [[0,'Ignition'],[75/24,'Escapement'],[128/24,'Reduction'],[165/24,'Contact'],[195/24,'Compression'],[270/24,'Return'],[330/24,'Traverse'],[390/24,'Look'],[480/24,'Transfer'],[525/24,'Carpus'],[570/24,'Claw'],[630/24,'Chamber'],[690/24,'Critical'],[765/24,'Stalk']]
  },
  {
    id: 'nave', title: 'The Nave', group: 'Scenes', type: 'Leviathan · Scene',
    image: '09-nave.webp', cover: '09-nave-thumb.webp',
    alt: 'Tall walls of berths curve over a central aisle in a vast metal chamber.',
    summary: 'Inside Leviathan, four crossings span the nave. A launch well opens in the floor of each one.'
  },
  {
    id: 'fastening', title: 'Fastening', group: 'Takes', type: 'Assembly 07 · Insert',
    video: 'fastening.mp4', duration: '00:03', image: 'fastening.webp',
    alt: 'A driver seats a screw in the mounting flange.',
    summary: 'A close look at the drivers tightening the mounting screws at the base of the spine.'
  },
  {
    id: 'orbit', title: 'Orbit', group: 'Animation', type: 'Turntable · Silent',
    video: 'orbit.mp4', duration: '00:12', image: 'orbit.webp',
    alt: 'Studio view of the white tracked chassis and the curved sensor wing.',
    summary: 'A full turn around Manta in neutral light, from the front armor to the cables behind the spine.'
  },
  {
    id: 'first-cut', title: 'Leviathan, First Cut', group: 'Takes', type: 'Early cut · Silent',
    video: 'first-cut.mp4', duration: '00:30', image: 'first-cut.webp',
    alt: 'An early camera pass through the carrier.',
    summary: 'The first flight through Leviathan takes thirty seconds. The finished film gives the camera twice as long to get outside.'
  },
  {
    id: 'movement', title: 'Motion Study', group: 'Animation', type: 'Split screen · Silent',
    video: 'movement.mp4', duration: '00:57', image: 'movement.webp',
    alt: 'Manta’s full pose and a close-up of its mechanisms side by side.',
    summary: 'The same performance from two cameras. Follow the joints on the right as the whole body moves on the left.',
    note: 'Testing 153 moves between 18 poses turned up a problem with the hand. On nine moves the thumb clipped the index finger. Giving the thumb a head start of just one degree cleared it.'
  },
  {
    id: 'well', title: 'Launch Well', group: 'Scenes', type: 'Leviathan · Scene',
    image: '08-launch-well.webp', cover: '08-launch-well-thumb.webp',
    alt: 'Long cables descend from an illuminated circular opening beneath the carrier.',
    summary: 'A view up into the well. Each Manta stays on its own cradle all the way to the ground.'
  },
  {
    id: 'berths', title: 'Berths', group: 'Scenes', type: 'Leviathan · Scene',
    image: '11-berths.webp', cover: '11-berths-thumb.webp',
    alt: 'Robots wait in individual steel compartments lit from behind.',
    summary: 'One machine to a berth. Most of the ship’s storage is tucked into the side aisles, out of sight of the main camera.'
  },
  {
    id: 'turn', title: 'Turn', group: 'Stills', type: 'Studio still',
    image: 'turn.webp', cover: 'turn-thumb.webp',
    alt: 'Manta twists above the tracks, stretching one hand out as the cannon swings forward.',
    summary: 'The bearing in the chest lets Manta reach past the edge of the tracks while the chassis stays planted.'
  },
  {
    id: 'spine', title: 'Spine', group: 'Stills', type: 'Studio still',
    image: 'spine.webp', cover: 'spine-thumb.webp',
    alt: 'Curved metal ribs meet a segmented spine between bundles of orange and black cables.',
    summary: 'Each curved rib ends in a four-stage piston. As the torso leans, the piston slides and its base swivels on the deck.'
  },
  {
    id: 'elbow', title: 'Elbow', group: 'Stills', type: 'Studio still',
    image: 'elbow.webp', cover: 'elbow-thumb.webp',
    alt: 'A brass pinion meshes with a larger gear below the orange shoulder plate.',
    summary: 'As the cannon rises, the small brass pinion turns against the larger gear at the elbow.'
  },
  {
    id: 'braid', title: 'Braid', group: 'Stills', type: 'Studio still',
    image: 'braid.webp', cover: 'braid-thumb.webp',
    alt: 'A steel clamp holds two woven black hoses and three orange leads above a circular deck fitting.',
    summary: 'Each black sleeve has 48 interwoven strips, half winding in each direction. I modeled the weave so it would catch the light as the hose moved.'
  }
];
const features = ['assembly', 'wake', 'leviathan', 'fog'];

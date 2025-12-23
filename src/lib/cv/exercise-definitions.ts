
export type AngleDefinition = {
  name: string;
  points: [number, number, number];
  up?: [number, number];
  down?: [number, number];
  good?: [number, number];
  pull?: [number, number];
  release?: [number, number];
  raise?: [number, number];
  lower?: [number, number];
  hinge?: [number, number];
  stand?: [number, number];
  top?: [number, number];
  bottom?: [number, number];
  extend?: [number, number];
  bend?: [number, number];
  rotate?: [number, number];
  hang?: [number, number];
  push?: [number, number];
};

export type ExerciseDefinition = {
  angles: AngleDefinition[];
};

export const exerciseDefinitions: { [key: string]: ExerciseDefinition } = {
  "barbell-biceps-curl": {
    "angles": [
      {
        "name": "elbow_angle",
        "points": [11, 13, 15], // Using right arm for definition
        "up": [0, 45],
        "down": [160, 180]
      }
    ]
  },
  "hammer-curl": {
    "angles": [
      {
        "name": "elbow_angle",
        "points": [11, 13, 15],
        "up": [0, 45],
        "down": [160, 180]
      }
    ]
  },
  "bench-press": {
    "angles": [
      {
        "name": "elbow_angle",
        "points": [12, 14, 16],
        "up": [160, 180],
        "down": [70, 100]
      }
    ]
  },
  "incline-bench-press": {
    "angles": [
      {
        "name": "elbow_angle",
        "points": [12, 14, 16],
        "up": [160, 180],
        "down": [70, 100]
      }
    ]
  },
  "decline-bench-press": {
    "angles": [
      {
        "name": "elbow_angle",
        "points": [12, 14, 16],
        "up": [160, 180],
        "down": [70, 100]
      }
    ]
  },
  "chest-fly-machine": {
    "angles": [
      {
        "name": "shoulder_angle",
        "points": [13, 11, 23], // Right shoulder abduction
        "up": [70, 90], // Arms Open
        "down": [10, 30]  // Arms Closed
      }
    ]
  },
  "lat-pulldown": {
    "angles": [
      {
        "name": "elbow_angle",
        "points": [12, 14, 16],
        "pull": [30, 70],
        "release": [160, 180]
      }
    ]
  },
  "t-bar-row": {
    "angles": [
      {
        "name": "elbow_angle",
        "points": [12, 14, 16],
        "pull": [30, 70],
        "release": [140, 180]
      }
    ]
  },
  "shoulder-press": {
    "angles": [
      {
        "name": "elbow_angle",
        "points": [12, 14, 16],
        "up": [160, 180],
        "down": [70, 100]
      }
    ]
  },
  "lateral-raise": {
    "angles": [
      {
        "name": "shoulder_abduction",
        "points": [13, 11, 23], // Right shoulder abduction
        "raise": [80, 100],
        "lower": [0, 20]
      }
    ]
  },
  "deadlift": {
    "angles": [
      {
        "name": "hip_angle",
        "points": [12, 24, 26],
        "hinge": [100, 160], // User rule
        "stand": [170, 180] // Assuming stand is upright
      }
    ]
  },
  "romanian-deadlift": {
    "angles": [
      {
        "name": "hip_hinge",
        "points": [12, 24, 26],
        "hinge": [80, 120],
        "stand": [160, 180]
      }
    ]
  },
  "hip-thrust": {
    "angles": [
      {
        "name": "hip_extension",
        "points": [12, 24, 26],
        "top": [160, 180],
        "bottom": [90, 120]
      }
    ]
  },
  "squat": {
    "angles": [
      {
        "name": "knee_angle",
        "points": [24, 26, 28],
        "down": [70, 100],
        "up": [170, 180]
      }
    ]
  },
  "leg-extension": {
    "angles": [
      {
        "name": "knee_extension",
        "points": [24, 26, 28],
        "extend": [160, 180],
        "bend": [70, 100]
      }
    ]
  },
  "leg-raises": {
    "angles": [
      {
        "name": "hip_flexion",
        "points": [12, 24, 26],
        "raise": [30, 60],
        "lower": [90, 120]
      }
    ]
  },
  "plank": {
    "angles": [
      {
        "name": "body_alignment",
        "points": [12, 24, 28],
        "good": [165, 180]
      }
    ]
  },
  "pull-up": {
    "angles": [
      {
        "name": "elbow_angle",
        "points": [12, 14, 16],
        "pull": [30, 70],
        "hang": [160, 180]
      }
    ]
  },
  "push-up": {
    "angles": [
      {
        "name": "elbow_angle",
        "points": [12, 14, 16],
        "down": [70, 100],
        "up": [160, 180]
      },
      {
        "name": "body_alignment",
        "points": [12, 24, 28],
        "good": [160, 180]
      }
    ]
  },
  "tricep-dips": {
    "angles": [
      {
        "name": "elbow_angle",
        "points": [12, 14, 16],
        "down": [70, 100],
        "up": [160, 180]
      }
    ]
  },
  "tricep-pushdown": {
    "angles": [
      {
        "name": "elbow_extension",
        "points": [12, 14, 16],
        "push": [160, 180],
        "release": [50, 80]
      }
    ]
  },
  "russian-twist": {
    "angles": [
      {
        "name": "torso_rotation",
        "points": [11, 23, 12],
        "rotate": [30, 60]
      }
    ]
  }
};

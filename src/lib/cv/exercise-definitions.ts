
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
};

export type ExerciseDefinition = {
  angles: AngleDefinition[];
};

export const exerciseDefinitions: { [key: string]: ExerciseDefinition } = {
  "barbell-biceps-curl": {
    "angles": [
      {
        "name": "elbow_angle",
        "points": [11, 13, 15],
        "up": [30, 50],
        "down": [150, 180]
      }
    ]
  },

  "hammer-curl": {
    "angles": [
      {
        "name": "elbow_angle",
        "points": [11, 13, 15],
        "up": [30, 50],
        "down": [150, 180]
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
        "points": [13, 11, 23],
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
        "down": [30, 70],
        "up": [140, 180]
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
        "down": [80, 110]
      }
    ]
  },

  "lateral-raise": {
    "angles": [
      {
        "name": "shoulder_abduction",
        "points": [13, 11, 23],
        "raise": [70, 100],
        "lower": [10, 30]
      }
    ]
  },

  "deadlift": {
    "angles": [
      {
        "name": "hip_angle",
        "points": [12, 24, 26],
        "down": [70, 110],
        "up": [160, 180]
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
        "down": [60, 100],
        "up": [160, 180]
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
        "good": [165, 180]
      }
    ]
  },

  "tricep-dips": {
    "angles": [
      {
        "name": "elbow_angle",
        "points": [12, 14, 16],
        "down": [60, 90],
        "up": [150, 180]
      }
    ]
  },

  "tricep-pushdown": {
    "angles": [
      {
        "name": "elbow_extension",
        "points": [12, 14, 16],
        "push": [150, 180],
        "release": [60, 100]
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

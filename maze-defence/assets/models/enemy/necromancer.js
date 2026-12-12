// Purpose-built robed caster using shared articulated human rig.
enemyModels["necromancer"]={
 "specs": [
  {
   "name": "body",
   "parent": null,
   "pos": [
    0,
    0,
    0
   ],
   "parts": []
  },
  {
   "name": "pelvis",
   "parent": "body",
   "pos": [
    0,
    16,
    0
   ],
   "parts": [
    {
     "shape": "hips",
     "x": 0,
     "y": 0,
     "z": 0,
     "w": 2.7,
     "d": 3.4,
     "h": 4.1,
     "c": "#292632",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "cyl",
     "x": 0,
     "y": 0,
     "z": 1.4,
     "w": 2.9,
     "d": 3.45,
     "h": 0.8,
     "c": "#818d83",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": true
    },
    {
     "shape": "robe",
     "x": 0,
     "y": 0,
     "z": -5.5,
     "w": 3.35,
     "d": 4.05,
     "h": 12.5,
     "c": "#292632",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "foldedCape",
     "x": 2.75,
     "y": 0,
     "z": -5.3,
     "w": 0.75,
     "d": 1,
     "h": 12.1,
     "c": "#557d6a",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "cyl",
     "x": 0,
     "y": 0,
     "z": -10.8,
     "w": 3.25,
     "d": 3.92,
     "h": 0.45,
     "c": "#818d83",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": true
    }
   ]
  },
  {
   "name": "torso",
   "parent": "pelvis",
   "pos": [
    0,
    1.1,
    0
   ],
   "parts": [
    {
     "shape": "tunic",
     "x": 0,
     "y": 0,
     "z": 5.3,
     "w": 3.1,
     "d": 4.2,
     "h": 11.1,
     "c": "#292632",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "round",
     "x": 0,
     "y": 0,
     "z": 10.6,
     "w": 1.45,
     "d": 1.48,
     "h": 1.42,
     "c": "#b0ae99",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "round",
     "x": 0,
     "y": 0,
     "z": 9.1,
     "w": 3.04,
     "d": 4.25,
     "h": 1.1,
     "c": "#40384b",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "bevel",
     "x": 3.05,
     "y": -1.6,
     "z": 5.6,
     "w": 0.32,
     "d": 0.9,
     "h": 8.6,
     "c": "#557d6a",
     "rx": -0.08,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "bevel",
     "x": 3.05,
     "y": 1.6,
     "z": 5.6,
     "w": 0.32,
     "d": 0.9,
     "h": 8.6,
     "c": "#557d6a",
     "rx": 0.08,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "gem",
     "x": 3.35,
     "y": 0,
     "z": 7.6,
     "w": 0.45,
     "d": 0.85,
     "h": 0.85,
     "c": "#818d83",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": true
    },
    {
     "shape": "bevel",
     "x": 3.26,
     "y": 0,
     "z": 5.9,
     "w": 0.3,
     "d": 0.4,
     "h": 2.4,
     "c": "#818d83",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": true
    },
    {
     "shape": "bevel",
     "x": 3.27,
     "y": 0,
     "z": 6.5,
     "w": 0.32,
     "d": 1.65,
     "h": 0.37,
     "c": "#818d83",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": true
    }
   ]
  },
  {
   "name": "head",
   "parent": "torso",
   "pos": [
    0,
    11.4,
    0
   ],
   "parts": [
    {
     "shape": "face",
     "x": 0.46,
     "y": 0,
     "z": 2.27,
     "w": 1.91,
     "d": 1.72,
     "h": 4.65,
     "c": "#b0ae99",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "round",
     "x": 2.21,
     "y": -0.65,
     "z": 2.66,
     "w": 0.14,
     "d": 0.34,
     "h": 0.14,
     "c": "#312b27",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "bevel",
     "x": 2.2,
     "y": -0.65,
     "z": 2.91,
     "w": 0.18,
     "d": 0.53,
     "h": 0.16,
     "c": "#624837",
     "rx": -0.1,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "round",
     "x": 1.92,
     "y": -0.95,
     "z": 2.05,
     "w": 0.31,
     "d": 0.39,
     "h": 0.35,
     "c": "#b18a6d",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "round",
     "x": 2.21,
     "y": 0.65,
     "z": 2.66,
     "w": 0.14,
     "d": 0.34,
     "h": 0.14,
     "c": "#312b27",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "bevel",
     "x": 2.2,
     "y": 0.65,
     "z": 2.91,
     "w": 0.18,
     "d": 0.53,
     "h": 0.16,
     "c": "#624837",
     "rx": 0.1,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "round",
     "x": 1.92,
     "y": 0.95,
     "z": 2.05,
     "w": 0.31,
     "d": 0.39,
     "h": 0.35,
     "c": "#b18a6d",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "gem",
     "x": 2.37,
     "y": 0,
     "z": 2.12,
     "w": 0.36,
     "d": 0.34,
     "h": 0.58,
     "c": "#b0ae99",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "bevel",
     "x": 2.07,
     "y": 0,
     "z": 1.38,
     "w": 0.14,
     "d": 0.74,
     "h": 0.13,
     "c": "#76523c",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "helm",
     "x": -0.57,
     "y": 0,
     "z": 2.65,
     "w": 2.24,
     "d": 2.04,
     "h": 5.22,
     "c": "#40384b",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "bevel",
     "x": 1.42,
     "y": 0,
     "z": 3.38,
     "w": 0.8,
     "d": 3.3,
     "h": 0.48,
     "c": "#292632",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "cyl",
     "x": 0,
     "y": 0,
     "z": 0.2,
     "w": 1.9,
     "d": 1.9,
     "h": 0.65,
     "c": "#557d6a",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    }
   ]
  },
  {
   "name": "legL",
   "parent": "body",
   "pos": [
    0,
    16,
    -2.15
   ],
   "parts": [
    {
     "shape": "thigh",
     "x": 0,
     "y": 0,
     "z": -3.75,
     "w": 1.728,
     "d": 1.749,
     "h": 8.36,
     "c": "#40384b",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    }
   ]
  },
  {
   "name": "shinL",
   "parent": "legL",
   "pos": [
    0,
    -7.5,
    0
   ],
   "parts": [
    {
     "shape": "round",
     "x": 0.1,
     "y": 0,
     "z": 0,
     "w": 1.44,
     "d": 1.3984,
     "h": 1.44,
     "c": "#40384b",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "calf",
     "x": 0,
     "y": 0,
     "z": -3.63,
     "w": 1.25,
     "d": 1.28,
     "h": 8.1,
     "c": "#40384b",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "cyl",
     "x": 0,
     "y": 0,
     "z": -5.2,
     "w": 1.28,
     "d": 1.3,
     "h": 0.7,
     "c": "#40384b",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "cyl",
     "x": 0,
     "y": 0,
     "z": -2.1,
     "w": 1.38,
     "d": 1.37,
     "h": 0.55,
     "c": "#40384b",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    }
   ]
  },
  {
   "name": "footL",
   "parent": "shinL",
   "pos": [
    0,
    -7.5,
    0
   ],
   "parts": [
    {
     "shape": "boot",
     "x": 0.7,
     "y": 0,
     "z": -0.05,
     "w": 2,
     "d": 1.18,
     "h": 2.1,
     "c": "#292b31",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "bevel",
     "x": 0.72,
     "y": 0,
     "z": -0.82,
     "w": 3.85,
     "d": 2.32,
     "h": 0.4,
     "c": "#292b31",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    }
   ]
  },
  {
   "name": "armL",
   "parent": "torso",
   "pos": [
    0,
    9.2,
    -4.5
   ],
   "parts": [
    {
     "shape": "pauldron",
     "x": 0,
     "y": 0,
     "z": -0.5,
     "w": 1.87,
     "d": 1.65,
     "h": 3.5,
     "c": "#40384b",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "upperarm",
     "x": 0,
     "y": 0,
     "z": -3.1,
     "w": 1.52,
     "d": 1.42,
     "h": 6.3,
     "c": "#292632",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    }
   ]
  },
  {
   "name": "foreL",
   "parent": "armL",
   "pos": [
    0,
    -5.7,
    0
   ],
   "parts": [
    {
     "shape": "round",
     "x": 0,
     "y": 0,
     "z": 0,
     "w": 1.35,
     "d": 1.27,
     "h": 1.2,
     "c": "#292632",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "forearm",
     "x": 0.08,
     "y": 0,
     "z": -2.1,
     "w": 1.42,
     "d": 1.45,
     "h": 5.3,
     "c": "#292632",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "cyl",
     "x": 0.1,
     "y": 0,
     "z": -3.9,
     "w": 1.22,
     "d": 1.28,
     "h": 0.55,
     "c": "#818d83",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": true
    },
    {
     "shape": "round",
     "x": 0.28,
     "y": 0,
     "z": -5.1,
     "w": 0.96,
     "d": 0.94,
     "h": 1.28,
     "c": "#b0ae99",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    }
   ]
  },
  {
   "name": "weapon",
   "parent": "foreL",
   "pos": [
    0.4,
    -5,
    0
   ],
   "parts": [
    {
     "shape": "cyl",
     "x": 0,
     "y": 0,
     "z": 2.1,
     "w": 0.36,
     "d": 0.36,
     "h": 24.6,
     "c": "#463e3d",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "cyl",
     "x": 0,
     "y": 0,
     "z": 13.7,
     "w": 0.61,
     "d": 0.61,
     "h": 1.5,
     "c": "#818d83",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": true
    },
    {
     "shape": "cyl",
     "x": 0,
     "y": 0,
     "z": 7.9,
     "w": 0.48,
     "d": 0.48,
     "h": 1.2,
     "c": "#818d83",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": true
    },
    {
     "shape": "gem",
     "x": 0,
     "y": 0,
     "z": 15,
     "w": 1.2,
     "d": 1.2,
     "h": 1.6,
     "c": "#66bf94",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "cyl",
     "x": 0,
     "y": 0,
     "z": -9.8,
     "w": 0.44,
     "d": 0.44,
     "h": 1,
     "c": "#818d83",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": true
    },
    {
     "shape": "cone",
     "x": 0,
     "y": -1.04,
     "z": 15.3,
     "w": 0.5,
     "d": 0.5,
     "h": 2.8,
     "c": "#818d83",
     "rx": 0.32,
     "ry": 0,
     "rz": 0,
     "metal": true
    },
    {
     "shape": "cone",
     "x": 0,
     "y": 1.04,
     "z": 15.3,
     "w": 0.5,
     "d": 0.5,
     "h": 2.8,
     "c": "#818d83",
     "rx": -0.32,
     "ry": 0,
     "rz": 0,
     "metal": true
    }
   ]
  },
  {
   "name": "legR",
   "parent": "body",
   "pos": [
    0,
    16,
    2.15
   ],
   "parts": [
    {
     "shape": "thigh",
     "x": 0,
     "y": 0,
     "z": -3.75,
     "w": 1.728,
     "d": 1.749,
     "h": 8.36,
     "c": "#40384b",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    }
   ]
  },
  {
   "name": "shinR",
   "parent": "legR",
   "pos": [
    0,
    -7.5,
    0
   ],
   "parts": [
    {
     "shape": "round",
     "x": 0.1,
     "y": 0,
     "z": 0,
     "w": 1.44,
     "d": 1.3984,
     "h": 1.44,
     "c": "#40384b",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "calf",
     "x": 0,
     "y": 0,
     "z": -3.63,
     "w": 1.25,
     "d": 1.28,
     "h": 8.1,
     "c": "#40384b",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "cyl",
     "x": 0,
     "y": 0,
     "z": -5.2,
     "w": 1.28,
     "d": 1.3,
     "h": 0.7,
     "c": "#40384b",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "cyl",
     "x": 0,
     "y": 0,
     "z": -2.1,
     "w": 1.38,
     "d": 1.37,
     "h": 0.55,
     "c": "#40384b",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    }
   ]
  },
  {
   "name": "footR",
   "parent": "shinR",
   "pos": [
    0,
    -7.5,
    0
   ],
   "parts": [
    {
     "shape": "boot",
     "x": 0.7,
     "y": 0,
     "z": -0.05,
     "w": 2,
     "d": 1.18,
     "h": 2.1,
     "c": "#292b31",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "bevel",
     "x": 0.72,
     "y": 0,
     "z": -0.82,
     "w": 3.85,
     "d": 2.32,
     "h": 0.4,
     "c": "#292b31",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    }
   ]
  },
  {
   "name": "armR",
   "parent": "torso",
   "pos": [
    0,
    9.2,
    4.5
   ],
   "parts": [
    {
     "shape": "pauldron",
     "x": 0,
     "y": 0,
     "z": -0.5,
     "w": 1.87,
     "d": 1.65,
     "h": 3.5,
     "c": "#40384b",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "upperarm",
     "x": 0,
     "y": 0,
     "z": -3.1,
     "w": 1.52,
     "d": 1.42,
     "h": 6.3,
     "c": "#292632",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    }
   ]
  },
  {
   "name": "foreR",
   "parent": "armR",
   "pos": [
    0,
    -5.7,
    0
   ],
   "parts": [
    {
     "shape": "round",
     "x": 0,
     "y": 0,
     "z": 0,
     "w": 1.35,
     "d": 1.27,
     "h": 1.2,
     "c": "#292632",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "forearm",
     "x": 0.08,
     "y": 0,
     "z": -2.1,
     "w": 1.42,
     "d": 1.45,
     "h": 5.3,
     "c": "#292632",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    },
    {
     "shape": "cyl",
     "x": 0.1,
     "y": 0,
     "z": -3.9,
     "w": 1.22,
     "d": 1.28,
     "h": 0.55,
     "c": "#818d83",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": true
    },
    {
     "shape": "round",
     "x": 0.28,
     "y": 0,
     "z": -5.1,
     "w": 0.96,
     "d": 0.94,
     "h": 1.28,
     "c": "#b0ae99",
     "rx": 0,
     "ry": 0,
     "rz": 0,
     "metal": false
    }
   ]
  }
 ],
 "isBug": false,
 "floating": false,
 "human": true
};

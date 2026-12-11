// Joint hierarchy, local transforms and geometry for swarm.
enemyModels["swarm"]={
 "specs": [
  {
   "name": "body",
   "parent": null,
   "pos": [
    0,
    0,
    0
   ],
   "parts": [
    {
     "shape": "round",
     "x": -4,
     "y": 0,
     "z": 9,
     "w": 11,
     "d": 7,
     "h": 7,
     "c": "#79634a",
     "rx": 0,
     "ry": 0,
     "rz": 0
    },
    {
     "shape": "round",
     "x": 5,
     "y": 0,
     "z": 9,
     "w": 6,
     "d": 5,
     "h": 5,
     "c": "#343c30",
     "rx": 0,
     "ry": 0,
     "rz": 0
    },
    {
     "shape": "round",
     "x": -8,
     "y": 0,
     "z": 12,
     "w": 3,
     "d": 6.5,
     "h": 3,
     "c": "#ad9363",
     "rx": 0,
     "ry": 0,
     "rz": 0
    },
    {
     "shape": "round",
     "x": -5,
     "y": 0,
     "z": 12,
     "w": 3,
     "d": 6.2,
     "h": 3,
     "c": "#79634a",
     "rx": 0,
     "ry": 0,
     "rz": 0
    },
    {
     "shape": "round",
     "x": -2,
     "y": 0,
     "z": 12,
     "w": 3,
     "d": 5.9,
     "h": 3,
     "c": "#ad9363",
     "rx": 0,
     "ry": 0,
     "rz": 0
    },
    {
     "shape": "round",
     "x": 1,
     "y": 0,
     "z": 12,
     "w": 3,
     "d": 5.6,
     "h": 3,
     "c": "#79634a",
     "rx": 0,
     "ry": 0,
     "rz": 0
    },
    {
     "shape": "round",
     "x": 4,
     "y": 0,
     "z": 12,
     "w": 3,
     "d": 5.3,
     "h": 3,
     "c": "#ad9363",
     "rx": 0,
     "ry": 0,
     "rz": 0
    }
   ]
  },
  {
   "name": "head",
   "parent": "body",
   "pos": [
    9,
    9,
    0
   ],
   "parts": [
    {
     "shape": "round",
     "x": 1,
     "y": 0,
     "z": 0,
     "w": 4,
     "d": 4,
     "h": 4,
     "c": "#79634a",
     "rx": 0,
     "ry": 0,
     "rz": 0
    },
    {
     "shape": "round",
     "x": 3,
     "y": -2.7,
     "z": 1,
     "w": 1.15,
     "d": 1.15,
     "h": 1.15,
     "c": "#f7cc67",
     "rx": 0,
     "ry": 0,
     "rz": 0
    },
    {
     "shape": "cone",
     "x": 5,
     "y": -2.8,
     "z": -1,
     "w": 2,
     "d": 2,
     "h": 6,
     "c": "#ad9363",
     "rx": 0,
     "ry": 0,
     "rz": -1.5707963267948966
    },
    {
     "shape": "round",
     "x": 3,
     "y": 2.7,
     "z": 1,
     "w": 1.15,
     "d": 1.15,
     "h": 1.15,
     "c": "#f7cc67",
     "rx": 0,
     "ry": 0,
     "rz": 0
    },
    {
     "shape": "cone",
     "x": 5,
     "y": 2.8,
     "z": -1,
     "w": 2,
     "d": 2,
     "h": 6,
     "c": "#ad9363",
     "rx": 0,
     "ry": 0,
     "rz": -1.5707963267948966
    },
    {
     "shape": "cone",
     "x": 4,
     "y": -4,
     "z": 3,
     "w": 1.1,
     "d": 1.1,
     "h": 7,
     "c": "#cfba87",
     "rx": -0.55,
     "ry": 0,
     "rz": -0.85
    },
    {
     "shape": "cone",
     "x": 4,
     "y": 4,
     "z": 3,
     "w": 1.1,
     "d": 1.1,
     "h": 7,
     "c": "#cfba87",
     "rx": 0.55,
     "ry": 0,
     "rz": -0.85
    }
   ]
  },
  {
   "name": "legL0",
   "parent": "body",
   "pos": [
    5,
    10,
    -4.2
   ],
   "parts": [
    {
     "shape": "round",
     "x": 1,
     "y": -3,
     "z": -1,
     "w": 2.4,
     "d": 5.3,
     "h": 2.1,
     "c": "#79634a",
     "rx": -0.2,
     "ry": 0,
     "rz": 0
    }
   ]
  },
  {
   "name": "footL0",
   "parent": "legL0",
   "pos": [
    0,
    -2,
    -7
   ],
   "parts": [
    {
     "shape": "round",
     "x": 0,
     "y": -1,
     "z": -3,
     "w": 1.7,
     "d": 2.2,
     "h": 4.4,
     "c": "#ad9363",
     "rx": 0,
     "ry": 0,
     "rz": 0
    },
    {
     "shape": "cone",
     "x": 1,
     "y": -2,
     "z": -6,
     "w": 1.4,
     "d": 1.4,
     "h": 3,
     "c": "#343c30",
     "rx": 0,
     "ry": 0,
     "rz": 1.4
    }
   ]
  },
  {
   "name": "legR0",
   "parent": "body",
   "pos": [
    5,
    10,
    4.2
   ],
   "parts": [
    {
     "shape": "round",
     "x": 1,
     "y": 3,
     "z": -1,
     "w": 2.4,
     "d": 5.3,
     "h": 2.1,
     "c": "#79634a",
     "rx": 0.2,
     "ry": 0,
     "rz": 0
    }
   ]
  },
  {
   "name": "footR0",
   "parent": "legR0",
   "pos": [
    0,
    -2,
    7
   ],
   "parts": [
    {
     "shape": "round",
     "x": 0,
     "y": 1,
     "z": -3,
     "w": 1.7,
     "d": 2.2,
     "h": 4.4,
     "c": "#ad9363",
     "rx": 0,
     "ry": 0,
     "rz": 0
    },
    {
     "shape": "cone",
     "x": 1,
     "y": 2,
     "z": -6,
     "w": 1.4,
     "d": 1.4,
     "h": 3,
     "c": "#343c30",
     "rx": 0,
     "ry": 0,
     "rz": 1.4
    }
   ]
  },
  {
   "name": "legL1",
   "parent": "body",
   "pos": [
    0,
    10,
    -4.2
   ],
   "parts": [
    {
     "shape": "round",
     "x": 1,
     "y": -3,
     "z": -1,
     "w": 2.4,
     "d": 5.3,
     "h": 2.1,
     "c": "#79634a",
     "rx": -0.2,
     "ry": 0,
     "rz": 0
    }
   ]
  },
  {
   "name": "footL1",
   "parent": "legL1",
   "pos": [
    0,
    -2,
    -7
   ],
   "parts": [
    {
     "shape": "round",
     "x": 0,
     "y": -1,
     "z": -3,
     "w": 1.7,
     "d": 2.2,
     "h": 4.4,
     "c": "#ad9363",
     "rx": 0,
     "ry": 0,
     "rz": 0
    },
    {
     "shape": "cone",
     "x": 1,
     "y": -2,
     "z": -6,
     "w": 1.4,
     "d": 1.4,
     "h": 3,
     "c": "#343c30",
     "rx": 0,
     "ry": 0,
     "rz": 1.4
    }
   ]
  },
  {
   "name": "legR1",
   "parent": "body",
   "pos": [
    0,
    10,
    4.2
   ],
   "parts": [
    {
     "shape": "round",
     "x": 1,
     "y": 3,
     "z": -1,
     "w": 2.4,
     "d": 5.3,
     "h": 2.1,
     "c": "#79634a",
     "rx": 0.2,
     "ry": 0,
     "rz": 0
    }
   ]
  },
  {
   "name": "footR1",
   "parent": "legR1",
   "pos": [
    0,
    -2,
    7
   ],
   "parts": [
    {
     "shape": "round",
     "x": 0,
     "y": 1,
     "z": -3,
     "w": 1.7,
     "d": 2.2,
     "h": 4.4,
     "c": "#ad9363",
     "rx": 0,
     "ry": 0,
     "rz": 0
    },
    {
     "shape": "cone",
     "x": 1,
     "y": 2,
     "z": -6,
     "w": 1.4,
     "d": 1.4,
     "h": 3,
     "c": "#343c30",
     "rx": 0,
     "ry": 0,
     "rz": 1.4
    }
   ]
  },
  {
   "name": "legL2",
   "parent": "body",
   "pos": [
    -5,
    10,
    -4.2
   ],
   "parts": [
    {
     "shape": "round",
     "x": 1,
     "y": -3,
     "z": -1,
     "w": 2.4,
     "d": 5.3,
     "h": 2.1,
     "c": "#79634a",
     "rx": -0.2,
     "ry": 0,
     "rz": 0
    }
   ]
  },
  {
   "name": "footL2",
   "parent": "legL2",
   "pos": [
    0,
    -2,
    -7
   ],
   "parts": [
    {
     "shape": "round",
     "x": 0,
     "y": -1,
     "z": -3,
     "w": 1.7,
     "d": 2.2,
     "h": 4.4,
     "c": "#ad9363",
     "rx": 0,
     "ry": 0,
     "rz": 0
    },
    {
     "shape": "cone",
     "x": 1,
     "y": -2,
     "z": -6,
     "w": 1.4,
     "d": 1.4,
     "h": 3,
     "c": "#343c30",
     "rx": 0,
     "ry": 0,
     "rz": 1.4
    }
   ]
  },
  {
   "name": "legR2",
   "parent": "body",
   "pos": [
    -5,
    10,
    4.2
   ],
   "parts": [
    {
     "shape": "round",
     "x": 1,
     "y": 3,
     "z": -1,
     "w": 2.4,
     "d": 5.3,
     "h": 2.1,
     "c": "#79634a",
     "rx": 0.2,
     "ry": 0,
     "rz": 0
    }
   ]
  },
  {
   "name": "footR2",
   "parent": "legR2",
   "pos": [
    0,
    -2,
    7
   ],
   "parts": [
    {
     "shape": "round",
     "x": 0,
     "y": 1,
     "z": -3,
     "w": 1.7,
     "d": 2.2,
     "h": 4.4,
     "c": "#ad9363",
     "rx": 0,
     "ry": 0,
     "rz": 0
    },
    {
     "shape": "cone",
     "x": 1,
     "y": 2,
     "z": -6,
     "w": 1.4,
     "d": 1.4,
     "h": 3,
     "c": "#343c30",
     "rx": 0,
     "ry": 0,
     "rz": 1.4
    }
   ]
  }
 ],
 "isBug": true,
 "floating": false
};

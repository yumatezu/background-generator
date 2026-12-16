/** Prism artwork in 1000 × 1000 units, extracted from the supplied artwork. */
export const ART_SIZE = 1000;
export const ART_RADIUS = 440;
export const SHAPES = {
  filled: [
    {"type": "path", "d": "M 500 180 C 555 180, 595 210, 625 268 L 795 620 C 845 725, 775 815, 675 815 L 325 815 C 225 815, 155 725, 205 620 L 375 268 C 405 210, 445 180, 500 180 Z", "fill": "@color"},
    {"type": "polyline", "fill": "none", "stroke-width": "6.5", "stroke-linecap": "butt", "stroke-linejoin": "miter", "points": "331,358 668,358 806,220", "stroke": "#FF0000"},
    {"type": "polyline", "fill": "none", "stroke-width": "6.5", "stroke-linecap": "butt", "stroke-linejoin": "miter", "points": "328,364 671,364 811,224", "stroke": "#FF8800"},
    {"type": "polyline", "fill": "none", "stroke-width": "6.5", "stroke-linecap": "butt", "stroke-linejoin": "miter", "points": "325,370 674,370 816,228", "stroke": "#FFEE00"},
    {"type": "polyline", "fill": "none", "stroke-width": "6.5", "stroke-linecap": "butt", "stroke-linejoin": "miter", "points": "322,376 677,376 821,232", "stroke": "#00DD00"},
    {"type": "polyline", "fill": "none", "stroke-width": "6.5", "stroke-linecap": "butt", "stroke-linejoin": "miter", "points": "319,382 680,382 826,236", "stroke": "#0088FF"},
    {"type": "polyline", "fill": "none", "stroke-width": "6.5", "stroke-linecap": "butt", "stroke-linejoin": "miter", "points": "316,388 683,388 831,240", "stroke": "#D400FF"},
    {"type": "circle", "cx": "392", "cy": "558", "r": "24", "fill": "#000000"},
    {"type": "circle", "cx": "608", "cy": "558", "r": "24", "fill": "#000000"},
    {"type": "path", "d": "M 425 716 Q 500 778 575 716", "fill": "none", "stroke": "#000000", "stroke-width": "18", "stroke-linecap": "round"},
    {"type": "path", "d": "M 215 600 Q 185 582 162 565", "fill": "none", "stroke": "#000000", "stroke-width": "14", "stroke-linecap": "round"},
    {"type": "ellipse", "cx": "138", "cy": "558", "rx": "30", "ry": "18", "fill": "none", "stroke": "#000000", "stroke-width": "14"},
    {"type": "path", "d": "M 785 600 Q 815 582 838 565", "fill": "none", "stroke": "#000000", "stroke-width": "14", "stroke-linecap": "round"},
    {"type": "ellipse", "cx": "862", "cy": "558", "rx": "30", "ry": "18", "fill": "none", "stroke": "#000000", "stroke-width": "14"},
    {"type": "path", "d": "M 382 815 L 382 872 C 382 918, 306 922, 306 888 C 306 854, 366 854, 366 890 C 366 912, 336 918, 322 912", "fill": "none", "stroke": "#000000", "stroke-width": "14", "stroke-linecap": "round"},
    {"type": "path", "d": "M 618 815 L 618 872 C 618 918, 694 922, 694 888 C 694 854, 634 854, 634 890 C 634 912, 664 918, 678 912", "fill": "none", "stroke": "#000000", "stroke-width": "14", "stroke-linecap": "round"},
  ],
  outline: [
    {"type": "line", "x1": "180", "y1": "180", "x2": "324", "y2": "324", "stroke": "@color", "stroke-width": "34", "stroke-linecap": "butt"},
    {"type": "line", "x1": "676", "y1": "324", "x2": "820", "y2": "180", "stroke": "@color", "stroke-width": "34", "stroke-linecap": "butt"},
    {"type": "path", "d": "M 500 140 C 562 140, 606 174, 638 238 L 814 606 C 868 720, 792 818, 684 818 L 316 818 C 208 818, 132 720, 186 606 L 362 238 C 394 174, 438 140, 500 140 Z", "fill": "none", "stroke": "@color", "stroke-width": "26", "stroke-linejoin": "round"},
    {"type": "line", "x1": "322", "y1": "324", "x2": "678", "y2": "324", "stroke": "@color", "stroke-width": "28", "stroke-linecap": "butt"},
    {"type": "circle", "cx": "386", "cy": "542", "r": "24", "fill": "@color"},
    {"type": "circle", "cx": "614", "cy": "542", "r": "24", "fill": "@color"},
    {"type": "path", "d": "M 424 704 Q 500 768 576 704", "fill": "none", "stroke": "@color", "stroke-width": "20", "stroke-linecap": "round"},
    {"type": "path", "d": "M 196 588 L 154 556", "fill": "none", "stroke": "@color", "stroke-width": "18", "stroke-linecap": "round"},
    {"type": "ellipse", "cx": "130", "cy": "542", "rx": "32", "ry": "20", "fill": "none", "stroke": "@color", "stroke-width": "18"},
    {"type": "path", "d": "M 804 588 L 846 556", "fill": "none", "stroke": "@color", "stroke-width": "18", "stroke-linecap": "round"},
    {"type": "ellipse", "cx": "870", "cy": "542", "rx": "32", "ry": "20", "fill": "none", "stroke": "@color", "stroke-width": "18"},
    {"type": "path", "d": "M 376 818 L 376 876 C 376 924, 300 928, 300 892 C 300 856, 362 856, 362 894 C 362 916, 330 922, 316 916", "fill": "none", "stroke": "@color", "stroke-width": "18", "stroke-linecap": "round"},
    {"type": "path", "d": "M 624 818 L 624 876 C 624 924, 700 928, 700 892 C 700 856, 638 856, 638 894 C 638 916, 670 922, 684 916", "fill": "none", "stroke": "@color", "stroke-width": "18", "stroke-linecap": "round"},
  ],
  circles: [
    {"type": "circle", "cx": "500", "cy": "500", "r": "440", "fill": "@color"},
  ],
};

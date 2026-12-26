const config = {
  movement: { transitionDuration: 0.42, introDuration: 1.6, swipeThreshold: 24 },
  cutscene: { flightDuration: 1.4, dropDuration: 1.7, roofDuration: 1.2, chimneyDuration: 1.9 },
  stealth: { childWakeRate: 0.5, wakeMeterDecay: 0.14, wakeMeterMax: 1.0, wakeWarningThreshold: 0.55 },
  perspective: { horizonRatio: 0.34, nearHalfWidthRatio: 0.66, farHalfWidthRatio: 0.26, nearBottomRatio: 0.96, farBottomRatio: 0.62, ceilingLiftRatio: 0.5, objectBaseSizeRatio: 0.3 },
  hud: { warningTime: 20, minimapSize: 92, minimapMargin: 12 },
  visuals: {
    particleCap: 120, ambientSparkleRate: 0.5,
    wallColorTop: "#5a2a66", wallColorBottom: "#2c1638", ceilingColor: "#241233",
    floorColorNear: "#6b3f27", floorColorFar: "#3a2118",
    rugColor: "rgba(150, 34, 52, 0.75)", rugTrimColor: "rgba(255, 214, 130, 0.7)",
    garlandColor: "#1f7a44", garlandLightColors: ["#ffd166", "#ff6b8a", "#6ee7ff", "#ff9f43"],
    doorGlowColor: "rgba(255, 210, 120, 0.85)",
    wakeBarColor: "#ff5a5a", wakeBarSafeColor: "#7fd18a", wakeBarBg: "rgba(0, 0, 0, 0.6)",
    minimapVisited: "rgba(255, 220, 150, 0.85)", minimapCurrent: "#ff7a59",
    minimapUnknown: "rgba(255, 255, 255, 0.18)", minimapTree: "#6ee7a0",
    sparkleColors: ["#ffd166", "#ff6b8a", "#6ee7ff", "#9dff8a", "#c9a7ff", "#ff9f43"],
    pickupColors: ["#ffd166", "#fff0b3", "#ffb347"],
    dustColor: "rgba(210, 230, 255, 0.65)"
  },
  levels: [2, 3, 3, 4, 5].map(function (children, i) {
    return { gridCols: 4, gridRows: 4, timeLimit: 90, children: children, presents: 5 };
  })
};

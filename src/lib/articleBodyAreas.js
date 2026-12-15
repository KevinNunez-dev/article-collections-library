const areaPatterns = {
  head: /\b(?:headaches?|migraines?|tmj|jaw)\b/i,
  neck: /\b(?:neck|cervical)\b/i,
  shoulders: /\b(?:shoulder|shoulders)\b/i,
  arms: /\b(?:arm|arms|elbow|elbows|forearm|forearms)\b/i,
  hands: /\b(?:hand|hands|wrist|wrists|carpal tunnel)\b/i,
  back: /\b(?:back|spine|spinal|scoliosis|disc|sciatica|sciatic|piriformis|lumbar|tailbone|coccyx)\b/i,
  hips: /\b(?:hip|hips|groin|glute|glutes|gluteal|buttock|buttocks|sacroiliac|piriformis|tailbone|coccyx)\b/i,
  knees: /\b(?:knee|knees)\b/i,
  legs: /\b(?:leg|legs|calf|shin|sciatica|sciatic)\b/i,
  feet: /\b(?:foot|feet|heel|ankle|achilles|plantar|bunion|bunions)\b/i,
};

export function articleBodyAreas(title) {
  return Object.entries(areaPatterns).filter(([, pattern]) => pattern.test(title)).map(([area]) => area);
}

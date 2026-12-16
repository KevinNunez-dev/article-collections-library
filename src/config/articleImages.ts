const creditedThumbnails: Record<string, {
  src: string;
  author: string;
  authorUrl?: string;
  source: string;
  license: string;
  licenseUrl?: string;
}> = {
  "back-pain-after-slipping-on-ice": {
    src: "/health/images/articles/snowy-sidewalk-dallas.jpg",
    author: "Matthew T Rader",
    authorUrl: "https://matthewtrader.com",
    source: "https://commons.wikimedia.org/wiki/File:Deep_Ellum_sidewalk_covered_with_snow_in_Dallas_snow_storm_2021.jpg",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  "back-pain-holiday-decorating": {
    src: "/health/images/articles/decorating-capitol-christmas-tree.jpg",
    author: "USCapitol",
    source: "https://commons.wikimedia.org/wiki/File:Decorating_the_2022_Capitol_Christmas_Tree_(52530234000).jpg",
    license: "Public domain",
  },
  "bulging-disc-flare-up-during-holidays": {
    src: "/health/images/articles/skeleton-model.jpg",
    author: "Hans-Jürgen Neubert",
    source: "https://commons.wikimedia.org/wiki/File:Skeleton_Model_5579_HaJN.jpg",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  },
};

const imageByArticleId: Record<string, string> = {
  "back-pain": "/health/images/Back/backpain.jpg",
  "lower-back-pain": "/health/images/Back/backpain.jpg",
  "upper-back-pain": "/health/images/Back/backpain-1.jpg",
  "left-side-back-pain": "/health/images/Back/backpain-1.jpg",
  "right-side-back-pain": "/health/images/Back/backpain.jpg",
  "how-to-relieve-back-pain-from-sitting": "/health/images/Back/backpain-1.jpg",
  "robotic-precision-therapy-cost-insurance-questions":
    "/health/images/rpt-clinic-treatment-2.jpg",
  "does-rpt-clinic-accept-insurance":
    "/health/images/rpt-clinic-treatment-2.jpg",
  "nerve-pain-treatment-troy-mi": "/health/images/Back/backpain-1.jpg",
  "top-5-ways-to-reduce-back-pain": "/health/images/Back/backpain.jpg",
  "top-10-fastest-ways-to-relieve-back-pain":
    "/health/images/Back/backpain-1.jpg",
  "top-10-fastest-ways-to-relieve-back-pain-troy-mi":
    "/health/images/Back/backpain.jpg",
  "top-10-fastest-ways-to-relieve-back-pain-detroit-mi":
    "/health/images/Back/backpain-1.jpg",
  "top-10-fastest-ways-to-relieve-back-pain-rochester-mi":
    "/health/images/Back/backpain.jpg",
  "top-10-fastest-ways-to-relieve-back-pain-rochester-hills-mi":
    "/health/images/Back/backpain-1.jpg",
  "top-10-fastest-ways-to-relieve-back-pain-clarkston-mi":
    "/health/images/Back/backpain.jpg",
  "bulging-disc": "/health/images/Back/backpain-1.jpg",
  "bulging-disc-rpt": "/health/images/Back/backpain-1.jpg",
  "herniated-disc": "/health/images/Back/backpain.jpg",
  sciatica: "/health/images/Back/backpain-1.jpg",
  "how-to-relieve-sciatica-pain": "/health/images/Back/backpain-1.jpg",
  "sciatica-treatment-troy-mi": "/health/images/Back/backpain-1.jpg",
  "sciatica-treatment-detroit-mi": "/health/images/Back/backpain.jpg",
  "sciatica-treatment-rochester-mi": "/health/images/Back/backpain-1.jpg",
  "sciatica-treatment-rochester-hills-mi": "/health/images/Back/backpain.jpg",
  "sciatica-treatment-clarkston-mi": "/health/images/Back/backpain-1.jpg",
  "sacroiliac-joint-pain": "/health/images/Back/backpain.jpg",
  scoliosis: "/health/images/Back/backpain-1.jpg",
  "scoliosis-rpt": "/health/images/Back/backpain-1.jpg",
  "tailbone-pain": "/health/images/Back/backpain.jpg",
  "spinal-stenosis": "/health/images/Back/backpain-1.jpg",
  "spinal-stenosis-rpt": "/health/images/Back/backpain-1.jpg",
  "neck-pain": "/health/images/Shoulder/neckpain.jpg",
  "base-of-neck-pain": "/health/images/Shoulder/lower neckpain.jpg",
  "how-to-fix-neck-pain-from-sleeping": "/health/images/Shoulder/neckpain.jpg",
  "shoulder-pain": "/health/images/Sports/tennis-sports.jpg",
  "shoulder-blade-pain": "/health/images/Sports/tennis.jpg",
  "how-to-relieve-neck-and-shoulder-tension":
    "/health/images/Sports/stretch.jpg",
  "tennis-elbow": "/health/images/Sports/tennis.jpg",
  "tennis-elbow-rpt": "/health/images/Sports/tennis-sports.jpg",
  "sports-injuries": "/health/images/Sports/stretch.jpg",
  "sports-injuries-rpt": "/health/images/Sports/stretch.jpg",
  "sports-performance": "/health/images/Sports/mobility.jpg",
  "golf-swing": "/health/images/Sports/mobility-2.jpg",
  "golf-swing-rpt": "/health/images/Sports/mobility-2.jpg",
  "carpal-tunnel-syndrome": "/health/images/Sports/mobility-2.jpg",
  "elbow-pain": "/health/images/Sports/tennis-2.jpg",
  "forearm-pain": "/health/images/Sports/stretch.jpg",
  "golfers-elbow": "/health/images/Sports/mobility-2.jpg",
  "golfers-elbow-rpt": "/health/images/Sports/mobility-2.jpg",
  "hand-pain": "/health/images/Sports/tennis-sports.jpg",
  "how-to-improve-posture": "/health/images/Sports/mobility.jpg",
  "limited-range-of-motion": "/health/images/Sports/mobility-2.jpg",
  "muscle-spasms": "/health/images/Sports/stretch.jpg",
  "muscle-stiffness": "/health/images/Sports/stretch.jpg",
  "muscle-strain": "/health/images/Sports/runner-stretching.jpg",
  "muscle-tightness": "/health/images/Sports/stretch.jpg",
  "muscle-weakness": "/health/images/Sports/mobility.jpg",
  "top-5-ways-to-reduce-muscle-soreness": "/health/images/Sports/stretch.jpg",
  "when-to-see-a-doctor-for-joint-pain": "/health/images/Sports/mobility.jpg",
  "wrist-pain": "/health/images/Sports/tennis-2.jpg",
  "runners-knee": "/health/images/Sports/runner-stretching.jpg",
  "runners-knee-rpt": "/health/images/Sports/runner-stretching.jpg",
  "how-to-reduce-knee-pain-when-running":
    "/health/images/Sports/runner-stretching.jpg",
  "knee-pain": "/health/images/Sports/runner-stretching.jpg",
  "shin-splints": "/health/images/Leg/lower-leg-treatment.webp",
  "shin-splints-rpt": "/health/images/Leg/lower-leg-treatment.webp",
  "calf-pain": "/health/images/Leg/calf-treatment.webp",
  "achilles-tendon-pain": "/health/images/Leg/calf-treatment.webp",
  "plantar-fasciitis": "/health/images/Leg/calf-treatment.webp",
  "ankle-pain": "/health/images/Leg/lower-leg-treatment.webp",
  "foot-pain": "/health/images/Leg/lower-leg-treatment.webp",
  "heel-pain": "/health/images/Leg/calf-treatment.webp",
};

const arm = (n: number) => `/health/images/Arm/carpal-tunnel-${n}.jpg`;
const knee = (n: number) => `/health/images/Leg/knee-pain-${n}.jpg`;
const foot = (n: number) => `/health/images/Leg/foot-${n}.jpg`;

// Condition-specific photos, spread across matching articles.
const photoByArticleId: Record<string, { src: string; alt: string }> = {
  "carpal-tunnel-syndrome": {
    src: arm(1),
    alt: "Person holding their wrist with an open palm, showing carpal tunnel discomfort",
  },
  "best-carpal-tunnel-treatment-near-detroit": {
    src: arm(2),
    alt: "Person with hand and wrist pain from carpal tunnel syndrome",
  },
  "wrist-pain": { src: arm(3), alt: "Person gripping a painful wrist" },
  "hand-pain": { src: arm(1), alt: "Person holding a sore wrist and hand" },
  "forearm-pain": {
    src: arm(2),
    alt: "Person with forearm and wrist discomfort",
  },
  "knee-pain": {
    src: knee(1),
    alt: "Person holding their knee with both hands",
  },
  "knee-pain-treatment-near-detroit-rpt": {
    src: knee(2),
    alt: "Person with knee pain during activity",
  },
  "runners-knee": { src: knee(3), alt: "Runner pausing with knee pain" },
  "runners-knee-rpt": { src: knee(1), alt: "Runner holding a painful knee" },
  "inner-knee-pain": { src: knee(2), alt: "Person with inner knee pain" },
  "outer-knee-pain": { src: knee(3), alt: "Person with outer knee pain" },
  "how-to-reduce-knee-pain-when-running": {
    src: knee(1),
    alt: "Runner holding a sore knee",
  },
  "top-5-ways-to-reduce-knee-pain": {
    src: knee(2),
    alt: "Person easing knee pain",
  },
  "foot-pain": {
    src: foot(1),
    alt: "Person massaging the sole and toes of a sore foot",
  },
  bunions: { src: foot(2), alt: "Person with bunion and big toe pain" },
  "bunions-rpt": { src: foot(3), alt: "Person with bunion and forefoot pain" },
  "bunion-pain-treatment-near-detroit-rpt": {
    src: foot(1),
    alt: "Person holding a painful foot and big toe",
  },
  "heel-pain": { src: foot(2), alt: "Person with heel and foot pain" },
  "how-to-avoid-lower-back-pain-when-running": {
    src: "/health/images/Sports/running-man-morning-run.jpg",
    alt: "Runner on a morning run",
  },
  "how-to-avoid-lower-back-pain-when-playing-golf": {
    src: "/health/images/Sports/golfer-swing.jpg",
    alt: "Golfer taking a swing",
  },
  "how-to-avoid-lower-back-pain-when-skiing": {
    src: "/health/images/Sports/skiing-down-the-mountain.jpg",
    alt: "Skier heading down the mountain",
  },
  "how-to-avoid-lower-back-pain-when-snowboarding": {
    src: "/health/images/Sports/snowboarding-down-the-mountain.jpg",
    alt: "Snowboarder riding down the mountain",
  },
  "how-to-avoid-lower-back-pain-when-walking": {
    src: "/health/images/Sports/walking-in-the-morning.jpg",
    alt: "Person walking outdoors in the morning",
  },
  "how-to-avoid-lower-back-pain-when-working-out": {
    src: "/health/images/Sports/working-out-on-the-bench-arms.jpg",
    alt: "Person training at the gym",
  },
  ...Object.fromEntries(
    (
      [
        [
          "non-surgical-disc-nerve-pain-relief-michigan",
          "Back/backpain-clinician-assessing-lower-back",
          "Clinician assessing a person's lower back",
        ],
        [
          "non-surgical-sciatica-pain-relief-michigan",
          "Back/backpain-clinician-hand-on-hip",
          "Clinician placing a hand on a person's hip and lower back",
        ],
        [
          "non-surgical-back-pain-relief-michigan",
          "Back/backpain-hand-on-lower-back-after-workout",
          "Person resting a hand on their lower back",
        ],
        [
          "lower-back-pain-specialist-detroit",
          "Back/backpain-clinician-evaluating-seated-patient",
          "Clinician assessing a seated person's back",
        ],
        [
          "carpal-tunnel-specialist-detroit",
          "Arm/carpal-tunnel-2",
          "Person holding a painful wrist",
        ],
        [
          "knee-pain-specialist-detroit",
          "Leg/knee-pain-1",
          "Person experiencing knee discomfort",
        ],
        [
          "neck-pain-specialist-detroit",
          "Shoulder/neckpain",
          "Person experiencing neck discomfort",
        ],
        [
          "shoulder-pain-specialist-detroit",
          "Shoulder/shoulder pain",
          "Person experiencing shoulder discomfort",
        ],
        [
          "hip-pain-specialist-detroit",
          "Back/backpain-sciatica-hand-on-hip",
          "Person holding their hip and lower back",
        ],
        [
          "herniated-disc-specialist-detroit",
          "Back/backpain-clinician-assessing-lower-back",
          "Clinician assessing a person's lower back",
        ],
        [
          "spinal-stenosis-specialist-detroit",
          "Back/backpain-hands-on-lower-back-outdoors-1",
          "Person holding their lower back outdoors",
        ],
        [
          "piriformis-syndrome-specialist-detroit",
          "Back/backpain-knees-to-chest-stretch",
          "Person lying on their back with knees drawn toward their chest",
        ],
        [
          "plantar-fasciitis-specialist-detroit",
          "Leg/foot-1",
          "Person holding the sole of their foot",
        ],
        [
          "foot-heel-pain-specialist-detroit",
          "Leg/foot-2",
          "Clinician holding a person's foot",
        ],
        [
          "tennis-elbow-specialist-detroit",
          "Sports/tennis-2",
          "Person holding a tennis racket and ball",
        ],
        [
          "golfers-elbow-specialist-detroit",
          "Sports/golfer-swing",
          "Person swinging a golf club",
        ],
        [
          "tmj-specialist-detroit",
          "rpt-clinic-treatment",
          "RPT Clinic treatment session",
        ],
        [
          "lower-back-pain-physical-therapy-cost",
          "Back/backpain-therapist-hands-assessing-back",
          "Hands assessing a person's lower back",
        ],
        [
          "sciatica-physical-therapy-insurance",
          "Back/backpain-sciatica-hand-on-hip",
          "Person holding their hip and lower back",
        ],
        [
          "sciatica-treatment-cost-copay-vs-cash",
          "Back/backpain-hand-on-lower-back-after-workout",
          "Person resting a hand on their lower back",
        ],
        [
          "cost-of-waiting-lower-back-pain",
          "Back/backpain-hands-on-lower-back-outdoors-1",
          "Person holding their lower back outdoors",
        ],
        [
          "massage-vs-physical-therapy-lower-back-pain",
          "Back/backpain-therapist-treating-lower-back",
          "Hands-on treatment for a person's lower back",
        ],
        [
          "sciatica-therapy-vs-surgery-cost-recovery",
          "Back/backpain-clinician-hand-on-hip",
          "Clinician placing a hand on a person's hip and lower back",
        ],
        [
          "how-many-physical-therapy-visits-lower-back-pain",
          "Back/backpain-clinician-evaluating-seated-patient",
          "Clinician assessing a seated person's back",
        ],
        [
          "questions-before-paying-for-sciatica-treatment",
          "Back/backpain-clinician-assessing-lower-back",
          "Clinician assessing a person's lower back",
        ],
        [
          "lower-back-pain-therapy-insurance-questions",
          "Back/backpain-arching-back-on-sofa",
          "Person stretching their back on a sofa",
        ],
        [
          "back-pain",
          "Back/backpain-hand-on-lower-back-after-workout",
          "Hand resting on the lower back after exercise",
        ],
        [
          "back-pain-specialist-near-me-troy-mi",
          "Back/backpain-clinician-assessing-lower-back",
          "Clinician assessing a patient’s lower back",
        ],
        [
          "back-pain-treatment-near-detroit-rpt",
          "Back/backpain-therapist-treating-lower-back",
          "Therapist working on a patient’s lower back",
        ],
        [
          "best-exercises-for-sciatica",
          "Back/backpain-knees-to-chest-stretch",
          "Person hugging knees to chest on a mat",
        ],
        [
          "chronic-sciatica-treatment",
          "Back/backpain-clinician-hand-on-hip",
          "Clinician’s hand on a patient’s hip and lower back",
        ],
        [
          "choose-lower-back-pain-provider-troy-michigan",
          "Back/backpain-clinician-evaluating-seated-patient",
          "Clinician evaluating a seated patient’s back",
        ],
        [
          "bulging-disc",
          "Back/backpain-hands-on-lower-back-outdoors-1",
          "Person with hands on the lower back",
        ],
        [
          "bulging-disc-rpt",
          "Back/backpain-therapist-hands-assessing-back",
          "Therapist hands assessing a patient’s back",
        ],
        ["herniated-disc", "Back/backpain", "Person holding their lower back"],
        [
          "herniated-disc-treatment-near-detroit-rpt",
          "Back/backpain-clinician-assessing-lower-back",
          "Clinician assessing a patient’s lower back",
        ],
        [
          "how-to-fix-your-sciatica",
          "Back/backpain-knees-to-chest-stretch",
          "Person stretching on a mat",
        ],
        [
          "how-to-relieve-back-pain-from-sitting",
          "Back/backpain-seated-stretch-on-mat",
          "Person stretching their arms while seated",
        ],
        [
          "how-to-relieve-sciatica-pain",
          "Back/backpain-sciatica-hand-on-hip",
          "Person with a hand on the hip and lower back",
        ],
        [
          "how-to-tell-sciatica-from-piriformis-pain",
          "Back/backpain-clinician-hand-on-hip",
          "Clinician’s hand on a patient’s hip",
        ],
        [
          "left-side-back-pain",
          "Back/backpain-1",
          "Person holding the side of the lower back",
        ],
        [
          "right-side-back-pain",
          "Back/backpain-hands-on-lower-back-outdoors-1",
          "Person with hands on the lower back",
        ],
        [
          "lower-back-pain",
          "Back/backpain-hands-on-lower-back-outdoors-1",
          "Person with hands on the lower back",
        ],
        [
          "lower-back-pain-treatment-costs-michigan",
          "Back/backpain-therapist-hands-assessing-back",
          "Therapist hands assessing a patient’s back",
        ],
        [
          "lower-back-pain-treatment-michigan-troy",
          "Back/backpain-therapist-treating-lower-back",
          "Therapist working on a patient’s lower back",
        ],
        [
          "massage-for-chronic-back-pain-detroit",
          "Back/backpain-therapist-treating-lower-back",
          "Hands-on treatment for the lower back",
        ],
        [
          "nonsurgical-lower-back-pain-treatment-metro-detroit",
          "Back/backpain-clinician-evaluating-seated-patient",
          "Clinician evaluating a seated patient’s back",
        ],
        [
          "physical-therapy-vs-robotic-precision-therapy-lower-back-pain",
          "Back/backpain-clinician-hand-on-hip",
          "Clinician’s hand on a patient’s hip and lower back",
        ],
        [
          "piriformis-syndrome-vs-sciatica",
          "Back/backpain-sciatica-hand-on-hip",
          "Person with a hand on the hip",
        ],
        [
          "sacroiliac-joint-pain",
          "Back/backpain-clinician-hand-on-hip",
          "Clinician’s hand on a patient’s hip and pelvis",
        ],
        [
          "sciatic-nerve-pain-in-leg",
          "Back/backpain-sciatica-hand-on-hip",
          "Person with a hand on the hip and leg pain",
        ],
        [
          "sciatica",
          "Back/backpain-sciatica-hand-on-hip",
          "Person with a hand on the hip and lower back",
        ],
        [
          "sciatica-from-sitting",
          "Back/backpain-seated-stretch-on-mat",
          "Person stretching their arms while seated",
        ],
        [
          "sciatica-pain-treatment",
          "Back/backpain-clinician-assessing-lower-back",
          "Clinician assessing a patient’s lower back",
        ],
        [
          "sciatica-relief-near-detroit-rpt",
          "Back/backpain-knees-to-chest-stretch",
          "Person stretching their hips and back on a mat",
        ],
        [
          "sciatica-specialist-detroit",
          "Back/backpain-therapist-hands-assessing-back",
          "Therapist hands assessing a patient’s back",
        ],
        [
          "sciatica-treatment-without-surgery",
          "Back/backpain-therapist-treating-lower-back",
          "Therapist working on a patient’s lower back",
        ],
        [
          "scoliosis",
          "Back/backpain-standing-posture-stretch",
          "Person standing with hands clasped behind the back",
        ],
        [
          "scoliosis-rpt",
          "Back/backpain-therapist-hands-assessing-back",
          "Therapist hands assessing a patient’s back",
        ],
        [
          "spinal-stenosis",
          "Back/backpain-arching-back-on-sofa",
          "Person arching their back on a sofa",
        ],
        [
          "spinal-stenosis-rpt",
          "Back/backpain-clinician-evaluating-seated-patient",
          "Clinician evaluating a seated patient’s back",
        ],
        [
          "tailbone-pain",
          "Back/backpain-hands-on-lower-back-outdoors-1",
          "Person with hands at the base of the back",
        ],
        [
          "top-5-ways-to-reduce-back-pain",
          "Back/backpain-standing-posture-stretch",
          "Person standing tall with arms behind the back",
        ],
        [
          "understanding-lower-back-pain",
          "Back/backpain-1",
          "Person holding their lower back",
        ],
        [
          "understanding-lower-back-pain-rpt",
          "Back/backpain-clinician-assessing-lower-back",
          "Clinician assessing a patient’s lower back",
        ],
        [
          "upper-back-pain",
          "Back/backpain-gym-seated-cable-row",
          "Woman doing a seated cable row",
        ],
        [
          "what-to-do-for-sciatic-nerve-pain-flare-up",
          "Back/backpain-knees-to-chest-stretch",
          "Person easing tension on a mat",
        ],
        [
          "when-to-see-a-doctor-for-back-pain",
          "Back/backpain-clinician-assessing-lower-back",
          "Clinician assessing a patient’s lower back",
        ],
        [
          "when-to-see-a-doctor-for-sciatic-nerve-pain",
          "Back/backpain-clinician-hand-on-hip",
          "Clinician’s hand on a patient’s hip and lower back",
        ],
        [
          "when-to-see-doctor-sciatica",
          "Back/backpain-clinician-evaluating-seated-patient",
          "Clinician evaluating a seated patient’s back",
        ],
        [
          "why-does-my-back-pain-keep-coming-back",
          "Back/backpain-hand-on-lower-back-after-workout",
          "Hand resting on the lower back",
        ],
        [
          "top-10-fastest-ways-to-relieve-back-pain",
          "Back/backpain",
          "Person holding their lower back",
        ],
        [
          "top-10-fastest-ways-to-relieve-back-pain-troy-mi",
          "Back/backpain-therapist-hands-assessing-back",
          "Therapist hands assessing a patient’s back",
        ],
        [
          "top-10-fastest-ways-to-relieve-back-pain-detroit-mi",
          "Back/backpain-therapist-treating-lower-back",
          "Therapist working on a patient’s lower back",
        ],
        [
          "top-10-fastest-ways-to-relieve-back-pain-rochester-mi",
          "Back/backpain-seated-stretch-on-mat",
          "Person stretching on a mat",
        ],
        [
          "top-10-fastest-ways-to-relieve-back-pain-rochester-hills-mi",
          "Back/backpain-standing-posture-stretch",
          "Person standing tall with arms behind the back",
        ],
        [
          "top-10-fastest-ways-to-relieve-back-pain-clarkston-mi",
          "Back/backpain-hand-on-lower-back-after-workout",
          "Hand resting on the lower back",
        ],
        [
          "sciatica-treatment-troy-mi",
          "Back/backpain-clinician-hand-on-hip",
          "Clinician’s hand on a patient’s hip and lower back",
        ],
        [
          "sciatica-treatment-detroit-mi",
          "Back/backpain-sciatica-hand-on-hip",
          "Person with a hand on the hip and lower back",
        ],
        [
          "sciatica-treatment-rochester-mi",
          "Back/backpain-knees-to-chest-stretch",
          "Person hugging knees to chest on a mat",
        ],
        [
          "sciatica-treatment-rochester-hills-mi",
          "Back/backpain-clinician-assessing-lower-back",
          "Clinician assessing a patient’s lower back",
        ],
        [
          "sciatica-treatment-clarkston-mi",
          "Back/backpain-clinician-evaluating-seated-patient",
          "Clinician evaluating a seated patient’s back",
        ],
        [
          "tried-everything-still-low-back-pain-rx2600",
          "Back/backpain-hand-on-lower-back-after-workout",
          "Person holding their lower back after a workout",
        ],
        [
          "tried-everything-still-herniated-disc-rx2600",
          "Back/backpain-clinician-assessing-lower-back",
          "Clinician assessing a patient’s lower back",
        ],
        [
          "tried-everything-still-sciatica-flare-ups-rx2600",
          "Back/backpain-sciatica-hand-on-hip",
          "Person holding their hip and lower back",
        ],
        [
          "tried-everything-still-back-pain-every-day-rx2600",
          "Back/backpain-arching-back-on-sofa",
          "Person stretching their back on a sofa",
        ],
        [
          "tried-everything-still-piriformis-syndrome-rx2600",
          "Back/backpain-clinician-hand-on-hip",
          "Clinician assessing a patient’s hip and lower back",
        ],
        [
          "tried-everything-still-scoliosis-pain-rx2600",
          "Back/backpain-standing-posture-stretch",
          "Person standing with hands behind their back",
        ],
      ] as const
    ).map(([id, file, alt]) => [
      id,
      { src: `/health/images/${file}.jpg`, alt },
    ]),
  ),
  "plantar-fasciitis": { src: foot(3), alt: "Person with plantar foot pain" },
  "ankle-pain": { src: foot(1), alt: "Person with ankle and foot pain" },
};

export function getArticlePhoto(articleId: string) {
  return photoByArticleId[articleId];
}

export function getArticleThumbnailCredit(articleId: string) {
  return creditedThumbnails[articleId];
}

const defaultImages = [
  "/health/images/rpt-clinic-treatment.jpg",
  "/health/images/rpt-clinic-treatment-2.jpg",
];

export function getArticleThumbnail(
  articleId: string,
  fallback?: string,
  title = "",
  category = "",
) {
  const searchableText = `${articleId} ${title} ${category}`.toLowerCase();

  if (creditedThumbnails[articleId]) return creditedThumbnails[articleId].src;
  if (photoByArticleId[articleId]) return photoByArticleId[articleId].src;
  if (imageByArticleId[articleId]) return imageByArticleId[articleId];
  if (fallback) return fallback;
  if (/\bback\b|spine|sciatica|disc/.test(searchableText))
    return "/health/images/Back/backpain.jpg";
  if (/\bneck\b|shoulder/.test(searchableText))
    return "/health/images/Shoulder/neckpain.jpg";
  if (
    /\bknee\b|calf|ankle|foot|heel|shin|achilles|plantar/.test(searchableText)
  )
    return "/health/images/Leg/lower-leg-treatment.webp";
  if (/\bsport|elbow|wrist|hand|muscle|mobility|posture/.test(searchableText))
    return "/health/images/Sports/mobility.jpg";

  // Alternate the two therapist shots deterministically so cards never render blank.
  let hash = 0;
  for (const char of articleId) hash = (hash + char.charCodeAt(0)) % 2;
  return defaultImages[hash];
}

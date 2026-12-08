import { Vector3 } from 'three'

export function generateBrainPoints(count = 5000) {
  const points: Vector3[] = []

  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(2 * Math.random() - 1)

    const hemisphere = i % 2 === 0 ? -1 : 1

    if (i >= Math.ceil(count * 0.8)) {
      // The cerebellum sits under the rear hemispheres with tightly spaced folds.
      const fold = 1 + 0.06 * Math.cos(phi * 32)

      points.push(
        new Vector3(
          hemisphere * 0.22 + 0.38 * Math.sin(phi) * Math.cos(theta) * fold,
          -0.85 + 0.3 * Math.cos(phi) * fold,
          -0.55 + 0.4 * Math.sin(phi) * Math.sin(theta) * fold,
        ),
      )
      continue
    }

    const fold =
      1 +
      0.07 * Math.sin(theta * 12 + phi * 8) +
      0.05 * Math.cos(phi * 18 - theta * 4)

    const x =
      hemisphere * (0.54 + 0.49 * Math.sin(phi) * Math.cos(theta) * fold)

    const y = 0.85 * Math.cos(phi) * fold

    const z = 1.15 * Math.sin(phi) * Math.sin(theta) * fold

    points.push(new Vector3(x, y, z))
  }

  return points
}

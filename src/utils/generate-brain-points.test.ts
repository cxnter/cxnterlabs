import assert from 'node:assert/strict'
import { test } from 'node:test'
import { generateBrainPoints } from './generate-brain-points.ts'

test('includes a compact cerebellum beneath the rear of the brain', () => {
  const points = generateBrainPoints(3500)

  assert.equal(points.length, 3500)
  assert.ok(points.every((point) => point.toArray().every(Number.isFinite)))

  const cerebellum = points.slice(2800)

  assert.equal(cerebellum.length, 700)
  assert.ok(
    cerebellum.every(
      ({ x, y, z }) =>
        Math.abs(x) <= 0.623 &&
        y >= -1.168 &&
        y <= -0.532 &&
        z >= -0.974 &&
        z <= -0.126,
    ),
  )
  assert.ok(cerebellum.some(({ y }) => y < -1))
})

test('preserves empty and single-point requests', () => {
  assert.deepEqual(generateBrainPoints(0), [])
  assert.equal(generateBrainPoints(1).length, 1)
})

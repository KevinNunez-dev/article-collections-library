import test from 'node:test';
import assert from 'node:assert/strict';
import { articleBodyAreas } from '../src/lib/articleBodyAreas.js';

test('maps sciatica to back and legs and permits multiple relevant areas', () => {
  assert.deepEqual(articleBodyAreas('Sciatica Pain: Symptoms and Treatment'), ['back', 'legs']);
  assert.deepEqual(articleBodyAreas('Hip Pain vs. Groin Pain'), ['hips']);
  assert.deepEqual(articleBodyAreas('Wrist and Hand Pain'), ['hands']);
  assert.deepEqual(articleBodyAreas('How to Relieve Neck and Shoulder Tension'), ['neck', 'shoulders']);
});

test('does not infer an area for general treatments or unrelated words', () => {
  assert.deepEqual(articleBodyAreas('What Is Robotic Precision Therapy?'), []);
  assert.deepEqual(articleBodyAreas('Heart Healthy Habits'), []);
  assert.deepEqual(articleBodyAreas('Pulled Muscle vs. Muscle Strain vs. Tear'), []);
  assert.deepEqual(articleBodyAreas('A migraineur reads about glazing'), []);
});

test('recognizes common anatomical terms and plurals without inventing a location', () => {
  assert.deepEqual(articleBodyAreas('Gluteal Pain: Causes, Symptoms, Relief & When to See a PT'), ['hips']);
  assert.deepEqual(articleBodyAreas('Pain in the buttocks'), ['hips']);
  assert.deepEqual(articleBodyAreas('Migraines: Symptoms, Triggers and Treatment Options'), ['head']);
  assert.deepEqual(articleBodyAreas('Headaches and jaw pain'), ['head']);
  assert.deepEqual(articleBodyAreas('Tailbone Pain: Causes, Symptoms and RPT Care'), ['back', 'hips']);
  assert.deepEqual(articleBodyAreas('Coccyx Pain'), ['back', 'hips']);
});

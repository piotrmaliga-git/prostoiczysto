import assert from 'node:assert/strict'
import test from 'node:test'
import {Schema} from '@sanity/schema'
import {builtinTypes} from '@sanity/schema/_internal'
import {validateDocument} from '@sanity/validation'
import {faqEntry, landingPage, machineContent} from '../schemaTypes/landingPage.ts'
import {localizedImage, localizedString, localizedText} from '../schemaTypes/localized.ts'

const schema = Schema.compile({
  name: 'studio',
  types: [...builtinTypes, localizedString, localizedText, localizedImage, machineContent, faqEntry, landingPage],
})

const translated = {_type: 'localizedString', pl: '[PLACEHOLDER] Polski', en: '[PLACEHOLDER] English'}
const text = {...translated, _type: 'localizedText'}
const image = {
  _type: 'localizedImage',
  asset: {_type: 'reference', _ref: 'image-abc123-100x100-jpg'},
  alt: translated,
}
const machine = {_type: 'machineContent', description: text, image}
const document = {
  _id: 'landingPage',
  _type: 'landingPage',
  _createdAt: '2026-01-01T00:00:00Z',
  _updatedAt: '2026-01-01T00:00:00Z',
  _rev: 'test',
  heroTitle: translated,
  heroText: text,
  aboutText: text,
  aboutImage: image,
  machines: {nova: machine, dispenser: machine, orb: machine},
  gallery: [{...image, _key: 'image-1'}],
  prices: {cleaning: 5, flattening: 30},
  faq: Array.from({length: 6}, (_, i) => ({
    _key: `faq-${i}`,
    _type: 'faqEntry',
    question: translated,
    answer: text,
  })),
}

async function validate(value) {
  return validateDocument({
    document: value,
    schema,
    customValidation: true,
    getDocumentExists: async () => true,
    validateReferenceTypes: false,
  })
}

test('accepts a complete bilingual landing page', async () => {
  const result = await validate(document)
  assert.equal(result.complete, true)
  assert.deepEqual(result.markers, [])
})

test('rejects missing translations, alt text, negative prices and incomplete FAQ', async () => {
  const invalid = structuredClone(document)
  delete invalid.heroTitle.pl
  delete invalid.aboutImage.alt.en
  invalid.prices.cleaning = -1
  invalid.faq.pop()
  const result = await validate(invalid)
  const paths = result.markers.map((marker) => marker.path.join('.'))
  assert.ok(paths.includes('heroTitle.pl'))
  assert.ok(paths.includes('aboutImage.alt.en'))
  assert.ok(paths.includes('prices.cleaning'))
  assert.ok(paths.includes('faq'))
})

test('rejects whitespace-only localized strings and text', async () => {
  const invalid = structuredClone(document)
  invalid.heroTitle.pl = '   '
  invalid.heroText.en = '\n\t'
  invalid.aboutImage.alt.pl = '  '
  const result = await validate(invalid)
  const paths = result.markers.map((marker) => marker.path.join('.'))
  assert.equal(result.status, 'failed')
  assert.ok(paths.includes('heroTitle.pl'))
  assert.ok(paths.includes('heroText.en'))
  assert.ok(paths.includes('aboutImage.alt.pl'))
})

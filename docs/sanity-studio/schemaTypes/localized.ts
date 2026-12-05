import {defineField, defineType} from 'sanity'

const nonWhitespace = (value: unknown) =>
  (typeof value === 'string' && value.trim().length > 0) || 'Enter non-whitespace text.'

export const localizedString = defineType({
  name: 'localizedString',
  title: 'Translations',
  type: 'object',
  fields: [
    defineField({name: 'pl', title: 'Polish', type: 'string', validation: (rule) => rule.required().custom(nonWhitespace)}),
    defineField({name: 'en', title: 'English', type: 'string', validation: (rule) => rule.required().custom(nonWhitespace)}),
  ],
})

export const localizedText = defineType({
  name: 'localizedText',
  title: 'Translations',
  type: 'object',
  fields: [
    defineField({name: 'pl', title: 'Polish', type: 'text', validation: (rule) => rule.required().custom(nonWhitespace)}),
    defineField({name: 'en', title: 'English', type: 'text', validation: (rule) => rule.required().custom(nonWhitespace)}),
  ],
})

export const localizedImage = defineType({
  name: 'localizedImage',
  title: 'Image',
  type: 'image',
  options: {hotspot: true},
  fields: [
    defineField({
      name: 'alt',
      title: 'Alternative text',
      type: 'localizedString',
      validation: (rule) => rule.required(),
    }),
  ],
})

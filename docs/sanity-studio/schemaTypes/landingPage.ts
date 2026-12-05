import {defineArrayMember, defineField, defineType} from 'sanity'

export const landingPage = defineType({
  name: 'landingPage',
  title: 'Landing page',
  type: 'document',
  initialValue: {
    prices: {cleaning: 5, flattening: 30},
  },
  fields: [
    defineField({
      name: 'heroTitle',
      title: 'Hero title',
      type: 'localizedString',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'heroText',
      title: 'Hero text',
      type: 'localizedText',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'aboutText',
      title: 'About me',
      type: 'localizedText',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'aboutImage',
      title: 'About photo',
      type: 'localizedImage',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'machines',
      title: 'Machine descriptions and photos',
      type: 'object',
      fields: [
        defineField({name: 'nova', title: 'HumminGuru NOVA', type: 'machineContent', validation: (rule) => rule.required()}),
        defineField({name: 'dispenser', title: 'HumminGuru Water Dispenser', type: 'machineContent', validation: (rule) => rule.required()}),
        defineField({name: 'orb', title: 'ORB DF-01iA+', type: 'machineContent', validation: (rule) => rule.required()}),
      ],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'gallery',
      title: 'Gallery',
      type: 'array',
      of: [defineArrayMember({type: 'localizedImage'})],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: 'prices',
      title: 'Prices per record (PLN)',
      type: 'object',
      fields: [
        defineField({name: 'cleaning', title: 'Cleaning', type: 'number', validation: (rule) => rule.required().min(0)}),
        defineField({name: 'flattening', title: 'Flattening', type: 'number', validation: (rule) => rule.required().min(0)}),
      ],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'faq',
      title: 'FAQ',
      type: 'array',
      of: [defineArrayMember({type: 'faqEntry'})],
      validation: (rule) => rule.required().min(6).max(6),
    }),
  ],
})

export const machineContent = defineType({
  name: 'machineContent',
  title: 'Machine content',
  type: 'object',
  fields: [
    defineField({name: 'description', title: 'Description', type: 'localizedText', validation: (rule) => rule.required()}),
    defineField({name: 'image', title: 'Photo', type: 'localizedImage', validation: (rule) => rule.required()}),
  ],
})

export const faqEntry = defineType({
  name: 'faqEntry',
  title: 'FAQ entry',
  type: 'object',
  fields: [
    defineField({name: 'question', title: 'Question', type: 'localizedString', validation: (rule) => rule.required()}),
    defineField({name: 'answer', title: 'Answer', type: 'localizedText', validation: (rule) => rule.required()}),
  ],
  preview: {select: {title: 'question.pl'}},
})

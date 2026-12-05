import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {schemaTypes} from './schemaTypes'

const projectId = process.env.SANITY_STUDIO_PROJECT_ID
const dataset = process.env.SANITY_STUDIO_DATASET

if (!projectId || !dataset) {
  throw new Error('Set SANITY_STUDIO_PROJECT_ID and SANITY_STUDIO_DATASET before starting the Studio.')
}

export default defineConfig({
  name: 'prosto-i-czysto',
  title: 'Prosto i Czysto',
  projectId,
  dataset,
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Content')
          .items([
            S.listItem()
              .title('Landing page')
              .child(S.document().schemaType('landingPage').documentId('landingPage')),
          ]),
    }),
  ],
  schema: {types: schemaTypes},
})

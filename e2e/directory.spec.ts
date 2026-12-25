import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { backend } from '../playwright.config'

const read = (path: string): unknown => JSON.parse(readFileSync(path, 'utf8'))

// Here and not in the unit tests, which must also run without the API's repository.
test('the bundled doctor list matches the data the backend starts with', () => {
  expect(read('src/content/directory.json')).toEqual(read(`${backend}/data/directory.json`))
})

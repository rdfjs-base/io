import { deepStrictEqual, strictEqual } from 'node:assert'
import DataFactory from '@rdfjs/data-model/Factory.js'
import DatasetFactory from '@rdfjs/dataset/Factory.js'
import Environment from '@rdfjs/environment'
import FormatsFactory from '@rdfjs/formats/Factory.js'
import { describe, it } from 'mocha'
import { datasetEqual } from 'rdf-test/assert.js'
import { Readable } from 'readable-stream'
import { decode } from 'stream-chunks'
import chunks from 'stream-chunks/chunks.js'
import Factory from '../Factory.js'
import example from './support/example.js'

function createFactory () {
  return new Environment([
    DataFactory,
    DatasetFactory,
    FormatsFactory,
    Factory
  ])
}

describe('Factory', () => {
  describe('dataset', () => {
    it('should implement the dataset interface', () => {
      const factory = new Factory()
      factory.init()

      strictEqual(typeof factory.io.dataset.fromText, 'function')
      strictEqual(typeof factory.io.dataset.fromURL, 'function')
      strictEqual(typeof factory.io.dataset.toText, 'function')
      strictEqual(typeof factory.io.dataset.toURL, 'function')
    })

    it('should forward all arguments of fromText', async () => {
      let actualArgs
      let actualInput
      const factory = createFactory()

      factory.formats.parsers.set('text/turtle', {
        import: (stream, args) => {
          actualArgs = args
          actualInput = stream

          return example.stream()
        }
      })

      const result = await factory.io.dataset.fromText('text/turtle', example.ttl, { a: 'b' })

      deepStrictEqual(actualArgs, { a: 'b' })
      strictEqual(await decode(actualInput, 'utf-8'), example.ttl)
      datasetEqual(result, example.dataset)
    })

    it('should forward all arguments of fromURL', async () => {
      let actualArgs
      let actualUrl
      const factory = createFactory()

      factory.fetch = async (url, { method, ...args }) => {
        actualArgs = args
        actualUrl = url

        return {
          dataset: async () => example.dataset,
          ok: true
        }
      }

      const result = await factory.io.dataset.fromURL('http://example.org/resource', { a: 'b' })

      deepStrictEqual(actualArgs, { a: 'b' })
      strictEqual(actualUrl, 'http://example.org/resource')
      datasetEqual(result, example.dataset)
    })

    it('should forward all arguments of toText', async () => {
      let actualArgs
      let actualInput
      const factory = createFactory()

      factory.formats.serializers.set('text/turtle', {
        import: (stream, { prefixes, ...args }) => {
          actualArgs = args
          actualInput = stream

          return Readable.from([example.ttl])
        }
      })

      const result = await factory.io.dataset.toText('text/turtle', example.dataset, { a: 'b' })

      deepStrictEqual(actualArgs, { a: 'b' })
      datasetEqual(await chunks(actualInput), example.dataset)
      strictEqual(result, example.ttl)
    })

    it('should forward all arguments of toURL', async () => {
      let actualArgs
      let actualBody
      let actualUrl
      const factory = new Factory()
      factory.init()

      factory.fetch = async (url, { a, body }) => {
        actualArgs = { a }
        actualBody = await chunks(body)
        actualUrl = url

        return {
          ok: true
        }
      }

      await factory.io.dataset.toURL('http://example.org/resource', example.dataset, { a: 'b' })

      strictEqual(actualUrl, 'http://example.org/resource')
      strictEqual(actualArgs.a, 'b')
      datasetEqual(actualBody, example.dataset)
    })
  })

  describe('stream', () => {
    it('should implement the stream interface', () => {
      const factory = new Factory()
      factory.init()

      strictEqual(typeof factory.io.stream.fromText, 'function')
      strictEqual(typeof factory.io.stream.fromURL, 'function')
      strictEqual(typeof factory.io.stream.toText, 'function')
      strictEqual(typeof factory.io.stream.toURL, 'function')
    })

    it('should forward all arguments of fromText', async () => {
      let actualArgs
      let actualInput
      const factory = createFactory()

      factory.formats.parsers.set('text/turtle', {
        import: (stream, args) => {
          actualArgs = args
          actualInput = stream

          return example.stream()
        }
      })

      const result = await chunks(factory.io.stream.fromText('text/turtle', example.ttl, { a: 'b' }))

      deepStrictEqual(actualArgs, { a: 'b' })
      strictEqual(await decode(actualInput, 'utf-8'), example.ttl)
      datasetEqual(result, example.dataset)
    })

    it('should forward all arguments of fromURL', async () => {
      let actualArgs
      let actualUrl
      const factory = createFactory()

      factory.fetch = async (url, { method, ...args }) => {
        actualArgs = args
        actualUrl = url

        return {
          ok: true,
          quadStream: async () => example.stream()
        }
      }

      const result = await chunks(factory.io.stream.fromURL('http://example.org/resource', { a: 'b' }))

      deepStrictEqual(actualArgs, { a: 'b' })
      strictEqual(actualUrl, 'http://example.org/resource')
      datasetEqual(result, example.dataset)
    })

    it('should forward all arguments of toText', async () => {
      let actualArgs
      let actualInput
      const factory = createFactory()

      factory.formats.serializers.set('text/turtle', {
        import: (stream, { prefixes, ...args }) => {
          actualArgs = args
          actualInput = stream

          return Readable.from([example.ttl])
        }
      })

      const result = await factory.io.stream.toText('text/turtle', example.stream(), { a: 'b' })

      deepStrictEqual(actualArgs, { a: 'b' })
      datasetEqual(await chunks(actualInput), example.dataset)
      strictEqual(result, example.ttl)
    })

    it('should forward all arguments of toURL', async () => {
      let actualArgs
      let actualBody
      let actualUrl
      const factory = new Factory()
      factory.init()

      factory.fetch = async (url, { a, body }) => {
        actualArgs = { a }
        actualBody = await chunks(body)
        actualUrl = url

        return {
          ok: true
        }
      }

      await factory.io.stream.toURL('http://example.org/resource', example.stream(), { a: 'b' })

      strictEqual(actualUrl, 'http://example.org/resource')
      strictEqual(actualArgs.a, 'b')
      datasetEqual(actualBody, example.dataset)
    })
  })
})

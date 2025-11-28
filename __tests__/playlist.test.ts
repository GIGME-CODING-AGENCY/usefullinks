import Playlist from '@/models/Playlist'

describe('Playlist model', () => {
  test('has expected schema fields', () => {
    const schemaPaths = Object.keys((Playlist as any).schema.paths)
    expect(schemaPaths).toEqual(expect.arrayContaining(['title', 'description', 'userId', 'items', 'isPublic']))
  })
})

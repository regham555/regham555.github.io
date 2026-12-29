function withThumb(photo) {
  const file = photo.src.replace(/^\/photos\//, '').replace(/\.jpe?g$/i, '')
  return { ...photo, thumb: `/photos/thumbs/${file}.webp` }
}

// `wide` and `tall` list which photos share the screen on landscape and portrait
// screens: tall photos sit side by side on one, wide photos stack on the other.
// Every photo of an album belongs in both.
//
// `grid` arranges the same photos around the cover as each album opens, as
// [photo, left, top, width, height] in percent. The cover has the middle: 40% of
// both sides, from 30 to 70, so it has the shape of the screen it grows to fill.
const t = (n) => `/photos/trek${n}.jpg`
const y = (n) => `/photos/yosemite${n}.jpg`

export const albums = [
  {
    slug: 'langtang-and-gosaikunda',
    title: 'Langtang and Gosaikunda',
    date: '2025',
    cover: t(2),
    wide: [[t(1), t(3), t(5)], [t(2)], [t(4)], [t(7)], [t(8)]],
    tall: [[t(1)], [t(3)], [t(5)], [t(2), t(4), t(7), t(8)]],
    grid: {
      wide: [
        [t(1), 0, 0, 30, 64],
        [t(8), 0, 64, 30, 36],
        [t(4), 30, 0, 40, 30],
        [t(7), 30, 70, 40, 30],
        [t(5), 70, 0, 30, 48],
        [t(3), 70, 48, 30, 52],
      ],
      tall: [
        [t(4), 0, 0, 62, 30],
        [t(3), 62, 0, 38, 30],
        [t(1), 0, 30, 30, 40],
        [t(5), 70, 30, 30, 40],
        [t(8), 0, 70, 48, 30],
        [t(7), 48, 70, 52, 30],
      ],
    },
    topics: ['Nature', 'Nepal'],
    summary:
      'Sneak peek of 9-day trek from Kathmandu to Langtang and Gosaikunda lake',
    photos: [
      {
        src: '/photos/trek1.jpg',
        place: 'Langtang Valley',
        caption:
          'On the way to Langtang Valley: a sneak peek of the mountains along the trail, and pink rhododendrons.',
      },
      {
        src: '/photos/trek2.jpg',
        place: 'Tserko Ri',
        caption: 'On the way to Tserko Ri peak, 5,000 m.',
      },
      {
        src: '/photos/trek3.jpg',
        place: 'Tserko Ri',
        caption: 'Descent from Tserko Ri peak.',
      },
      {
        src: '/photos/trek4.jpg',
        place: 'Tserko Ri',
        caption: 'Continuing the descent from Tserko Ri.',
      },
      {
        src: '/photos/trek5.jpg',
        place: 'Tserko Ri',
        caption: 'Still descending from Tserko Ri.',
      },
      {
        src: '/photos/trek7.jpg',
        place: 'Gosaikunda',
        caption: 'Gosaikunda Lake.',
      },
      {
        src: '/photos/trek8.jpg',
        place: 'Himalayan goat',
        caption: 'A Himalayan goat looking from the edge.',
      },
    ],
  },
  {
    slug: 'yosemite-and-tahoe',
    title: 'Yosemite and Tahoe',
    date: '2024',
    cover: y(1),
    wide: [[y(3)], [y(2), y(4), y(6)], [y(5)], [y(7), y(8), y(10)], [y(9)], [y(1)]],
    tall: [[y(2)], [y(3), y(5)], [y(4)], [y(6)], [y(7)], [y(8)], [y(10)], [y(9), y(1)]],
    grid: {
      wide: [
        [y(4), 0, 0, 15, 56],
        [y(8), 15, 0, 15, 56],
        [y(5), 0, 56, 30, 44],
        [y(9), 30, 0, 40, 30],
        [y(3), 30, 70, 40, 30],
        [y(6), 70, 0, 15, 48],
        [y(10), 85, 0, 15, 48],
        [y(2), 70, 48, 15, 52],
        [y(7), 85, 48, 15, 52],
      ],
      tall: [
        [y(6), 0, 0, 28, 30],
        [y(9), 28, 0, 44, 30],
        [y(2), 72, 0, 28, 30],
        [y(8), 0, 30, 30, 40],
        [y(10), 70, 30, 30, 40],
        [y(4), 0, 70, 28, 30],
        [y(3), 28, 70, 44, 15],
        [y(5), 28, 85, 44, 15],
        [y(7), 72, 70, 28, 30],
      ],
    },
    topics: ['Nature', 'California'],
    summary: 'Personal photos from Yosemite and Tahoe.',
    photos: [
      {
        src: '/photos/yosemite1.jpg',
        place: 'Tahoe',
        caption: 'Sunset over Tahoe.',
      },
      {
        src: '/photos/yosemite2.jpg',
        place: 'On the road',
        caption: 'A lenticular cloud hanging over the highway.',
      },
      {
        src: '/photos/yosemite3.jpg',
        place: 'Donner Lake',
        caption: 'Donner Lake from the top of the hill.',
      },
      {
        src: '/photos/yosemite4.jpg',
        place: 'Yosemite',
        caption: 'The river running through the valley.',
      },
      {
        src: '/photos/yosemite5.jpg',
        place: 'Yosemite',
        caption: 'On the trail among tall pines.',
      },
      {
        src: '/photos/yosemite6.jpg',
        place: 'Yosemite',
        caption: 'Looking down the granite valley.',
      },
      {
        src: '/photos/yosemite7.jpg',
        place: 'Yosemite',
        caption: 'A boulder field below the cliffs.',
      },
      {
        src: '/photos/yosemite8.jpg',
        place: 'Yosemite Falls',
        caption: 'Yosemite Falls.',
      },
      {
        src: '/photos/yosemite9.jpg',
        place: 'On the road',
        caption: 'The reservoir and bridge on the drive.',
      },
      {
        src: '/photos/yosemite10.jpg',
        place: 'El Capitan',
        caption: 'El Capitan from the valley floor.',
      },
    ],
  },
].map((album) => ({
  ...album,
  photos: album.photos.map(withThumb),
}))

export function getAlbum(slug) {
  return albums.find((album) => album.slug === slug)
}

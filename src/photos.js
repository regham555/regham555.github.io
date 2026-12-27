function withThumb(photo) {
  const file = photo.src.replace(/^\/photos\//, '').replace(/\.jpe?g$/i, '')
  return { ...photo, thumb: `/photos/thumbs/${file}.webp` }
}

// `wide` and `tall` list which photos share the screen on landscape and portrait
// screens: tall photos sit side by side on one, wide photos stack on the other.
// Every photo of an album belongs in both.
const t = (n) => `/photos/trek${n}.jpg`
const y = (n) => `/photos/yosemite${n}.jpg`

export const albums = [
  {
    slug: 'langtang-and-gosaikunda',
    title: 'Langtang and Gosaikunda',
    date: 'April 2025',
    cover: t(2),
    wide: [[t(1), t(3), t(5)], [t(2)], [t(4)], [t(7)], [t(8)]],
    tall: [[t(1)], [t(3)], [t(5)], [t(2), t(4), t(7), t(8)]],
    topics: ['Nature', 'Nepal'],
    summary:
      'Sneak peek of 9-day trek from Kathmandu to Langtang and Gosaikunda lake',
    photos: [
      {
        src: '/photos/trek1.jpg',
        place: 'Langtang Valley',
        date: 'April 2025',
        caption:
          'On the way to Langtang Valley: a sneak peek of the mountains along the trail, and pink rhododendrons.',
      },
      {
        src: '/photos/trek2.jpg',
        place: 'Tserko Ri',
        date: 'April 2, 2025',
        caption: 'On the way to Tserko Ri peak, 5,000 m.',
      },
      {
        src: '/photos/trek3.jpg',
        place: 'Tserko Ri',
        date: 'April 2, 2025',
        caption: 'Descent from Tserko Ri peak.',
      },
      {
        src: '/photos/trek4.jpg',
        place: 'Tserko Ri',
        date: 'April 2, 2025',
        caption: 'Continuing the descent from Tserko Ri.',
      },
      {
        src: '/photos/trek5.jpg',
        place: 'Tserko Ri',
        date: 'April 2, 2025',
        caption: 'Still descending from Tserko Ri.',
      },
      {
        src: '/photos/trek7.jpg',
        place: 'Gosaikunda',
        date: 'April 6, 2025',
        caption: 'Gosaikunda Lake.',
      },
      {
        src: '/photos/trek8.jpg',
        place: 'Himalayan goat',
        date: 'April 7, 2025',
        caption: 'A Himalayan goat looking from the edge.',
      },
    ],
  },
  {
    slug: 'yosemite-and-tahoe',
    title: 'Yosemite and Tahoe',
    date: 'February – March 2024',
    cover: y(1),
    wide: [[y(3)], [y(2), y(4), y(6)], [y(5)], [y(7), y(8), y(10)], [y(9)], [y(1)]],
    tall: [[y(2)], [y(3), y(5)], [y(4)], [y(6)], [y(7)], [y(8)], [y(10)], [y(9), y(1)]],
    topics: ['Nature', 'California'],
    summary: 'Personal photos from Yosemite and Tahoe.',
    photos: [
      {
        src: '/photos/yosemite1.jpg',
        place: 'Tahoe',
        date: 'February 23, 2024',
        caption: 'Sunset over Tahoe.',
      },
      {
        src: '/photos/yosemite2.jpg',
        place: 'On the road',
        date: 'March 4, 2024',
        caption: 'A lenticular cloud hanging over the highway.',
      },
      {
        src: '/photos/yosemite3.jpg',
        place: 'Donner Lake',
        date: 'March 12, 2024',
        caption: 'Donner Lake from the top of the hill.',
      },
      {
        src: '/photos/yosemite4.jpg',
        place: 'Yosemite',
        date: 'March 16, 2024',
        caption: 'The river running through the valley.',
      },
      {
        src: '/photos/yosemite5.jpg',
        place: 'Yosemite',
        date: 'March 16, 2024',
        caption: 'On the trail among tall pines.',
      },
      {
        src: '/photos/yosemite6.jpg',
        place: 'Yosemite',
        date: 'March 16, 2024',
        caption: 'Looking down the granite valley.',
      },
      {
        src: '/photos/yosemite7.jpg',
        place: 'Yosemite',
        date: 'March 17, 2024',
        caption: 'A boulder field below the cliffs.',
      },
      {
        src: '/photos/yosemite8.jpg',
        place: 'Yosemite Falls',
        date: 'March 17, 2024',
        caption: 'Yosemite Falls.',
      },
      {
        src: '/photos/yosemite9.jpg',
        place: 'On the road',
        date: 'March 17, 2024',
        caption: 'The reservoir and bridge on the drive.',
      },
      {
        src: '/photos/yosemite10.jpg',
        place: 'El Capitan',
        date: 'March 17, 2024',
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

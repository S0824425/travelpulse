import type { Destination, DestinationId } from '@/types'

const publicImage = (file: string) =>
  `${import.meta.env.BASE_URL}images/${file}`

export const destinations: Destination[] = [
  {
    id: 'paris',
    city: 'Париж',
    country: 'Франция',
    label: 'Франция, Париж',
    image: publicImage('paris.jpg'),
    imageAlt: 'Замок Диснейленда в Париже',
    description: 'Диснейленд · экскурсии · шопинг',
    rating: 4.7,
    priceFrom: 62_400,
  },
  {
    id: 'rome',
    city: 'Рим',
    country: 'Италия',
    label: 'Италия, Рим',
    image: publicImage('rome.jpg'),
    imageAlt: 'Колизей в Риме',
    description: 'Колизей · экскурсии · гастрономия',
    rating: 4.6,
    priceFrom: 48_900,
  },
  {
    id: 'bali',
    city: 'Бали',
    country: 'Индонезия',
    label: 'Индонезия, Бали',
    image: publicImage('bali.jpg'),
    imageAlt: 'Скала Тана Лот на острове Бали',
    description: 'Tanah-Lot · экскурсии · пляжи',
    rating: 4.8,
    priceFrom: 96_300,
  },
  {
    id: 'olkhon',
    city: 'Иркутск',
    country: 'Россия',
    label: 'Россия, Иркутск',
    image: publicImage('olkhon.jpg'),
    imageAlt: 'Скала на острове Ольхон, озеро Байкал',
    description: 'Ольхон · экскурсии · природа',
    rating: 4.5,
    priceFrom: 21_700,
  },
  {
    id: 'china',
    city: 'Китай',
    country: 'Азия',
    label: 'Китай',
    image: publicImage('china.jpg'),
    imageAlt: 'Великая Китайская стена',
    description: 'The Great Wall · экскурсии · история',
    rating: 4.4,
    priceFrom: 57_800,
  },
  {
    id: 'dubai',
    city: 'Дубай',
    country: 'ОАЭ',
    label: 'UAE, Дубай',
    image: publicImage('dubai.jpg'),
    imageAlt: 'Отель Burj Al Arab в Дубае',
    description: 'Burj Khalifa · экскурсии · шопинг',
    rating: 4.9,
    priceFrom: 73_500,
  },
]

export const destinationsById = new Map<DestinationId, Destination>(
  destinations.map((d) => [d.id, d]),
)

export function getDestination(id: DestinationId | null): Destination | null {
  return id ? (destinationsById.get(id) ?? null) : null
}

/** популярные направления для карусели */
export const featuredDestinationIds: DestinationId[] = [
  'paris',
  'rome',
  'bali',
  'olkhon',
]

/** города вылета, доступные в каталоге */
export const departureCities = [
  { id: 'moscow', name: 'Москва', code: 'MOW' },
  { id: 'irkutsk', name: 'Иркутск', code: 'IKT' },
  { id: 'spb', name: 'Санкт-Петербург', code: 'LED' },
  { id: 'kazan', name: 'Казань', code: 'KZN' },
  { id: 'novosibirsk', name: 'Новосибирск', code: 'OVB' },
  { id: 'ekaterinburg', name: 'Екатеринбург', code: 'SVX' },
]

export function getDepartureCity(id: string | null) {
  return id ? (departureCities.find((c) => c.id === id) ?? null) : null
}
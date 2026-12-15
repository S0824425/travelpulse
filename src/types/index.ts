export type DestinationId =
  | 'paris'
  | 'rome'
  | 'bali'
  | 'olkhon'
  | 'china'
  | 'dubai'

export type TransportMode = 'flight' | 'train' | 'bus'

export type MealPlanId = 'ro' | 'bb' | 'hb' | 'fb' | 'ai'

/** интервал доступности, ISO `YYYY-MM-DD`, границы включительно */
export interface DateRange {
  from: string
  to: string
}

export interface Destination {
  id: DestinationId
  /** город или регион как на карточке */
  city: string
  /** страна или регион для подписи на карточке */
  country: string
  /** подпись `country, city` для карточек и заголовков */
  label: string
  image: string
  /** alt-текст изображения */
  imageAlt: string
  description: string
  /** рейтинг 0-5 */
  rating: number
  /** цена от, за человека */
  priceFrom: number
}

export interface Hotel {
  id: string
  destinationId: DestinationId
  name: string
  /** звёздность */
  stars: number
  rating: number
  reviews: number
  shortDescription: string
  /** цена за ночь за человека */
  pricePerNight: number
  /** окна, когда отель принимает гостей */
  available: DateRange[]
  roomTypeIds: string[]
  mealPlanIds: MealPlanId[]
  amenities: string[]
}

export interface RoomType {
  id: string
  name: string
  description: string
  /** надбавка к цене отеля за ночь, за человека */
  priceDelta: number
  /** максимум гостей в номере */
  maxGuests: number
  /** площадь, м² */
  area: number
  features: string[]
}

export interface MealPlan {
  id: MealPlanId
  name: string
  description: string
  /** надбавка к проживанию за ночь, за человека */
  pricePerNight: number
}

export interface Flight {
  id: string
  destinationId: DestinationId
  mode: TransportMode
  airline: string
  flightNumber: string
  fromCity: string
  toCity: string
  departTime: string
  arriveTime: string
  /** длительность в минутах */
  durationMin: number
  baggage: string
  stops: number
  /** цена туда-обратно за человека */
  price: number
  available: DateRange[]
  note?: string
}

export interface DepartureCity {
  id: string
  name: string
  /** IATA-код или сокращение */
  code: string
}

export type TransferId = string

export interface ExtraService {
  id: string
  /** категория для группировки в интерфейсе */
  category: 'transfer' | 'excursion' | 'insurance'
  name: string
  description: string
  /** цена за человека при `perPerson`, иначе за группу */
  price: number
  perPerson: boolean
  /** `null` - услуга доступна в любом направлении */
  destinationIds: DestinationId[] | null
  /** `null` - услуга доступна в любые даты поездки */
  available: DateRange[] | null
  /** длительность экскурсии в часах */
  durationHours?: number
  /** минимальное число гостей для проведения */
  minGuests?: number
  /** подпись об ограничении дат в карточке */
  dateLabel?: string
}

export interface TripConfig {
  destinationId: DestinationId | null
  startDate: string
  endDate: string
  departureCityId: string | null
  guests: number
  budget: number | null
  flightId: string | null
  hotelId: string | null
  roomTypeId: string | null
  mealPlanId: string | null
  extraIds: string[]
  /**
   * Категории, подтверждённые пользователем явно. Даты и город вылета
   * предзаполнены, но идут в прогресс только после изменения; если поле
   * не задано (например, конфигурация пришла по ссылке), считаются все
   * заполненные значения.
   */
  confirmed?: CategoryKey[]
}

export type CategoryKey = 'destination' | 'dates' | 'departureCity' | 'transport' | 'hotel' | 'room'

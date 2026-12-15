import type {
  CategoryKey,
  DestinationId,
  ExtraService,
  Flight,
  Hotel,
  MealPlan,
  RoomType,
  TripConfig,
} from '@/types'
import { getDestination } from '@/data/destinations'
import { getFlight, getFlightsForDestination } from '@/data/transports'
import { getExtra, getExtrasForDestination } from '@/data/extras'
import { getHotel, getMealPlan, getRoomType, hotels, mealPlans, roomTypes } from '@/data/hotels'
import {
  configNights,
  daysBetween,
  formatDayMonth,
  formatFullDate,
  isValidISODate,
  nightsBetween,
  rangeContains,
  rangeCovers,
  todayISO,
} from './dates'

export type Status = 'available' | 'selected' | 'incompatible'

export type CategoryId =
  | 'destination'
  | 'dates'
  | 'departureCity'
  | 'transport'
  | 'hotel'
  | 'room'
  | 'extras'

// обязательные категории для прогресса заполнения
export const REQUIRED_CATEGORIES: CategoryId[] = [
  'destination',
  'dates',
  'departureCity',
  'transport',
  'hotel',
  'room',
]

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  destination: 'Направление',
  dates: 'Даты и продолжительность',
  departureCity: 'Город вылета',
  transport: 'Транспорт',
  hotel: 'Проживание',
  room: 'Номер и питание',
  extras: 'Дополнительные услуги',
}

export interface OptionState {
  status: Status
  /** причина недоступности или конфликта */
  reason?: string
}

export interface PriceLine {
  label: string
  /** пояснение расчёта, например "8 100 ₽ × 5 ночей × 2 гостя" */
  detail: string
  amount: number
}

export interface PriceBreakdown {
  lines: PriceLine[]
  /** цена за человека: групповые услуги вроде аренды авто делятся на всех гостей */
  perPerson: number
  /** итог за всех гостей */
  total: number
  currency: 'RUB'
}

export interface Conflict {
  id: string
  category: CategoryId
  /** что именно не так */
  message: string
  /** как выйти из конфликта */
  remedy: string
}

export interface TripSummary {
  destinationId: DestinationId | null
  hotel: Hotel | null
  flight: Flight | null
  room: RoomType | null
  mealPlan: MealPlan | null
  extras: ExtraService[]
  nights: number
  guests: number
  completedRequired: CategoryId[]
  missingRequired: CategoryId[]
  progress: { completed: number; total: number; percent: number }
  conflicts: Conflict[]
  prices: PriceBreakdown
  budget: number | null
  budgetExceeded: boolean
  budgetOverBy: number
  isComplete: boolean
}

function rowState(selected: boolean, reason?: string): OptionState {
  return selected ? { status: 'selected' } : reason ? { status: 'incompatible', reason } : { status: 'available' }
}

function dateWindowError(startDate: string, endDate: string): string | null {
  if (!startDate || !endDate) return 'Выберите даты поездки'
  if (!isValidISODate(startDate) || !isValidISODate(endDate)) return 'Некорректная дата'
  if (nightsBetween(startDate, endDate) === 0) return 'Дата выезда должна быть позже даты заезда'
  if (startDate < todayISO()) return 'Дата заезда уже прошла'
  return null
}

function windowText(startDate: string, endDate: string): string {
  if (startDate === endDate) return formatDayMonth(startDate)
  return `${formatDayMonth(startDate)} — ${formatDayMonth(endDate)}`
}

/** номер выбирается только внутри выбранного отеля */
export function evaluateRoom(config: TripConfig, roomId: string): OptionState {
  const room = getRoomType(roomId)
  if (!room) return { status: 'incompatible', reason: 'Номер недоступен' }

  if (!config.hotelId) {
    return {
      status: 'incompatible',
      reason: 'Сначала выберите отель — номера показываются для конкретного отеля',
    }
  }
  const hotel = getHotel(config.hotelId)
  if (!hotel) return { status: 'incompatible', reason: 'Отель не найден' }

  if (!hotel.roomTypeIds.includes(roomId)) {
    return {
      status: 'incompatible',
      reason: `В отеле «${hotel.name}» нет номеров такого типа`,
    }
  }
  if (config.guests > room.maxGuests) {
    return {
      status: 'incompatible',
      reason: `Номер рассчитан максимум на ${room.maxGuests} гостя — выберите больший номер`,
    }
  }
  return rowState(config.roomTypeId === roomId)
}

/** питание доступно только в выбранном отеле */
export function evaluateMealPlan(config: TripConfig, mealId: string): OptionState {
  const meal = getMealPlan(mealId)
  if (!meal) return { status: 'incompatible', reason: 'План питания недоступен' }

  if (!config.hotelId) {
    return {
      status: 'incompatible',
      reason: 'Сначала выберите отель — питание зависит от отеля',
    }
  }
  const hotel = getHotel(config.hotelId)
  if (!hotel) return { status: 'incompatible', reason: 'Отель не найден' }

  if (!hotel.mealPlanIds.includes(meal.id)) {
    return {
      status: 'incompatible',
      reason: `В отеле «${hotel.name}» не предоставляют этот план питания`,
    }
  }
  return rowState(config.mealPlanId === mealId)
}

/** отель принимает гостей весь период поездки */
export function evaluateHotel(config: TripConfig, hotel: Hotel): OptionState {
  const selected = config.hotelId === hotel.id
  if (hotel.destinationId !== config.destinationId) {
    return { status: 'incompatible', reason: 'Отель находится в другом направлении' }
  }
  const dateError = dateWindowError(config.startDate, config.endDate)
  if (dateError) {
    return { status: 'incompatible', reason: 'Выберите даты, чтобы проверить доступность отеля' }
  }
  if (!rangeCovers(hotel.available, config.startDate, config.endDate)) {
    const windows = hotel.available
      .map((r) => windowText(r.from, r.to))
      .join(', ')
    return {
      status: 'incompatible',
      reason: `Этот отель не принимает гостей на выбранные даты. Доступен: ${windows}`,
    }
  }
  if (selected) return { status: 'selected' }
  return { status: 'available' }
}

/** рейс выполняется в дату вылета */
export function evaluateFlight(config: TripConfig, flight: Flight): OptionState {
  const selected = config.flightId === flight.id
  if (flight.destinationId !== config.destinationId) {
    return { status: 'incompatible', reason: 'Рейс ведёт в другое направление' }
  }
  if (!config.startDate || !isValidISODate(config.startDate)) {
    return { status: 'incompatible', reason: 'Выберите дату вылета' }
  }
  if (!rangeContains(flight.available, config.startDate)) {
    return {
      status: 'incompatible',
      reason: `Этот рейс не выполняется ${formatFullDate(config.startDate)}`,
    }
  }
  if (selected) return { status: 'selected' }
  return { status: 'available' }
}

/** услуга проводится в направлении поездки и в её даты */
export function evaluateExtra(config: TripConfig, extra: ExtraService): OptionState {
  const selected = config.extraIds.includes(extra.id)

  if (extra.destinationIds && (!config.destinationId || !extra.destinationIds.includes(config.destinationId))) {
    return { status: 'incompatible', reason: 'Услуга не проводится в выбранном направлении' }
  }
  if (extra.available) {
    const dateError = dateWindowError(config.startDate, config.endDate)
    if (dateError) {
      return { status: 'incompatible', reason: 'Выберите даты, чтобы проверить услугу' }
    }
    // достаточно одного дня поездки внутри сезона услуги
    const days = daysBetween(config.startDate, config.endDate)
    const covered = Array.from({ length: days }, (_, i) => {
      const d = new Date(`${config.startDate}T00:00:00Z`)
      d.setUTCDate(d.getUTCDate() + i)
      return d.toISOString().slice(0, 10)
    }).some((day) => rangeContains(extra.available!, day))

    if (!covered) {
      const windows = extra.available.map((r) => windowText(r.from, r.to)).join(', ')
      return {
        status: 'incompatible',
        reason: `Экскурсия не проводится в ваши даты. Сезон: ${windows}`,
      }
    }
  }
  if (extra.minGuests && config.guests < extra.minGuests) {
    return { status: 'incompatible', reason: `Нужно минимум ${extra.minGuests} гостя` }
  }
  return rowState(selected)
}

export function availableHotels(config: TripConfig): Hotel[] {
  if (!config.destinationId) return []
  return hotels.filter((h) => h.destinationId === config.destinationId)
}

export function availableTransports(config: TripConfig): Flight[] {
  return getFlightsForDestination(config.destinationId)
}

export function availableExtras(config: TripConfig): ExtraService[] {
  return getExtrasForDestination(config.destinationId)
}

export function allRooms(): RoomType[] {
  return roomTypes
}

export function allMealPlans(): MealPlan[] {
  return mealPlans
}

/** проверяет зависимые выборы после смены направления или дат, конфигурацию не меняет */
export function findConflicts(config: TripConfig): Conflict[] {
  const conflicts: Conflict[] = []

  const hotel = getHotel(config.hotelId)
  if (config.hotelId) {
    if (!hotel || hotel.destinationId !== config.destinationId) {
      conflicts.push({
        id: 'hotel-destination',
        category: 'hotel',
        message: 'Выбранный отель не относится к текущему направлению.',
        remedy: 'Сбросить отель или выбрать другой.',
      })
    } else {
      const state = evaluateHotel(config, hotel)
      if (state.status === 'incompatible') {
        conflicts.push({
          id: 'hotel-dates',
          category: 'hotel',
          message: state.reason ?? 'Отель недоступен на выбранные даты.',
          remedy: 'Измените даты или выберите другой отель.',
        })
      }
    }
  }

  const flight = getFlight(config.flightId)
  if (config.flightId) {
    if (!flight || flight.destinationId !== config.destinationId) {
      conflicts.push({
        id: 'flight-destination',
        category: 'transport',
        message: 'Выбранный рейс не ведёт в текущее направление.',
        remedy: 'Сбросить рейс или выбрать другой.',
      })
    } else {
      const state = evaluateFlight(config, flight)
      if (state.status === 'incompatible') {
        conflicts.push({
          id: 'flight-dates',
          category: 'transport',
          message: state.reason ?? 'Рейс недоступен на выбранные даты.',
          remedy: 'Измените дату вылета или выберите другой рейс.',
        })
      }
    }
  }

  if (config.roomTypeId) {
    const state = evaluateRoom(config, config.roomTypeId)
    if (state.status === 'incompatible') {
      conflicts.push({
        id: 'room',
        category: 'room',
        message: state.reason ?? 'Тип номера недоступен.',
        remedy: 'Выберите другой тип номера или отель.',
      })
    }
  }

  if (config.mealPlanId) {
    const state = evaluateMealPlan(config, config.mealPlanId)
    if (state.status === 'incompatible') {
      conflicts.push({
        id: 'meal',
        category: 'room',
        message: state.reason ?? 'План питания недоступен.',
        remedy: 'Выберите другой план питания.',
      })
    }
  }

  for (const extraId of config.extraIds) {
    const extra = getExtra(extraId)
    if (!extra) continue
    const state = evaluateExtra(config, extra)
    if (state.status === 'incompatible') {
      conflicts.push({
        id: `extra-${extraId}`,
        category: 'extras',
        message: `«${extra.name}»: ${state.reason ?? 'услуга недоступна'}`,
        remedy: 'Уберите услугу или измените даты поездки.',
      })
    }
  }

  return conflicts
}

// отбрасывает только значения, которых нет в каталоге; несовместимые
// выборы остаются, чтобы пользователь увидел причину
export function sanitizeConfig(config: TripConfig): TripConfig {
  const next: TripConfig = { ...config, extraIds: [...config.extraIds] }

  if (next.destinationId && !getDestination(next.destinationId)) {
    next.destinationId = null
  }
  if (next.flightId && !getFlight(next.flightId)) next.flightId = null
  if (next.hotelId && !getHotel(next.hotelId)) next.hotelId = null
  if (next.roomTypeId && !getRoomType(next.roomTypeId)) next.roomTypeId = null
  if (next.mealPlanId && !getMealPlan(next.mealPlanId)) next.mealPlanId = null
  next.extraIds = next.extraIds.filter((id) => getExtra(id) !== null)
  next.extraIds = Array.from(new Set(next.extraIds))

  return next
}

// только по явному действию пользователя
export function resetDependentSelections(config: TripConfig): TripConfig {
  const next: TripConfig = { ...config, extraIds: [...config.extraIds] }
  const hotel = getHotel(next.hotelId)
  if (hotel && hotel.destinationId !== next.destinationId) {
    next.hotelId = null
    next.roomTypeId = null
    next.mealPlanId = null
  }
  const flight = getFlight(next.flightId)
  if (flight && flight.destinationId !== next.destinationId) {
    next.flightId = null
  }
  next.extraIds = next.extraIds.filter((id) => {
    const extra = getExtra(id)
    return extra && (!extra.destinationIds || extra.destinationIds.includes(next.destinationId as DestinationId))
  })
  return next
}

// цены каталога за человека, проживание - за ночь, перелёт - туда-обратно
export function calculatePrice(config: TripConfig): PriceBreakdown {
  const lines: PriceLine[] = []
  const nights = configNights(config)
  const guests = Math.max(1, config.guests)

  const flight = getFlight(config.flightId)
  if (flight) {
    const state = evaluateFlight(config, flight)
    if (state.status !== 'incompatible') {
      const amount = flight.price * guests
      lines.push({
        label: `Перелёт ${flight.fromCity} — ${flight.toCity}`,
        detail: `${money(flight.price)} × ${guests} чел. (туда-обратно)`,
        amount,
      })
    }
  }

  const hotel = getHotel(config.hotelId)
  if (hotel && nights > 0) {
    const state = evaluateHotel(config, hotel)
    if (state.status !== 'incompatible') {
      const room = getRoomType(config.roomTypeId)
      const meal = getMealPlan(config.mealPlanId)
      const perNight = hotel.pricePerNight + (room?.priceDelta ?? 0) + (meal?.pricePerNight ?? 0)
      const amount = perNight * nights * guests
      const parts = [money(hotel.pricePerNight)]
      if (room?.priceDelta) parts[0] += ` + номер ${money(room.priceDelta)}`
      if (meal?.pricePerNight) parts[0] += ` + питание ${money(meal.pricePerNight)}`
      lines.push({
        label: `Проживание: ${hotel.name}`,
        detail: `${parts[0]} × ${nights} ноч. × ${guests} чел.`,
        amount,
      })
    }
  }

  for (const extraId of config.extraIds) {
    const extra = getExtra(extraId)
    if (!extra) continue
    const state = evaluateExtra(config, extra)
    if (state.status === 'incompatible') continue
    const amount = extra.perPerson ? extra.price * guests : extra.price
    lines.push({
      label: extra.name,
      detail: extra.perPerson ? `${money(extra.price)} × ${guests} чел.` : `${money(extra.price)} за группу`,
      amount,
    })
  }

  const total = lines.reduce((sum, line) => sum + line.amount, 0)

  return {
    lines,
    perPerson: Math.round(total / guests),
    total,
    currency: 'RUB',
  }
}

function money(value: number): string {
  return `${value.toLocaleString('ru-RU').replace(/\u00a0/g, ' ')} ₽`
}

export function buildSummary(config: TripConfig): TripSummary {
  const hotel = getHotel(config.hotelId)
  const flight = getFlight(config.flightId)
  const room = getRoomType(config.roomTypeId)
  const meal = getMealPlan(config.mealPlanId)
  const extras = config.extraIds
    .map((id) => getExtra(id))
    .filter((e): e is ExtraService => Boolean(e))

  const completedRequired: CategoryId[] = []
  const confirmed = config.confirmed
  const isConfirmed = (key: CategoryId) => confirmed === undefined || confirmed.includes(key as CategoryKey)

  if (config.destinationId && isConfirmed('destination')) completedRequired.push('destination')
  if (
    config.startDate &&
    config.endDate &&
    nightsBetween(config.startDate, config.endDate) > 0 &&
    isConfirmed('dates')
  ) {
    completedRequired.push('dates')
  }
  if (config.departureCityId && isConfirmed('departureCity')) completedRequired.push('departureCity')
  if (config.flightId) completedRequired.push('transport')
  if (config.hotelId) completedRequired.push('hotel')
  if (config.roomTypeId && config.mealPlanId) completedRequired.push('room')

  const missingRequired = REQUIRED_CATEGORIES.filter((c) => !completedRequired.includes(c))
  const prices = calculatePrice(config)
  const budget = config.budget
  const budgetExceeded = budget !== null && prices.total > budget

  return {
    destinationId: config.destinationId,
    hotel,
    flight,
    room,
    mealPlan: meal,
    extras,
    nights: configNights(config),
    guests: config.guests,
    completedRequired,
    missingRequired,
    progress: {
      completed: completedRequired.length,
      total: REQUIRED_CATEGORIES.length,
      percent: Math.round((completedRequired.length / REQUIRED_CATEGORIES.length) * 100),
    },
    conflicts: findConflicts(config),
    prices,
    budget,
    budgetExceeded,
    budgetOverBy: budgetExceeded ? prices.total - (budget as number) : 0,
    isComplete: missingRequired.length === 0,
  }
}

/** стартовая конфигурация */
export function createEmptyConfig(): TripConfig {
  const start = addDaysISO(todayISO(), 30)
  return {
    destinationId: null,
    startDate: start,
    endDate: addDaysISO(start, 7),
    departureCityId: 'irkutsk',
    guests: 2,
    budget: 250_000,
    flightId: null,
    hotelId: null,
    roomTypeId: null,
    mealPlanId: null,
    extraIds: [],
    // значения по умолчанию не считаются выбором пользователя
    confirmed: [],
  }
}

/** отмечает категорию выбранной пользователем */
export function confirmCategory(config: TripConfig, category: CategoryKey): TripConfig {
  const current = config.confirmed ?? []
  if (current.includes(category)) return config
  return { ...config, confirmed: [...current, category] }
}

function addDaysISO(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

import type { DestinationId, ExtraService } from '@/types'

// цена за человека при perPerson, иначе за всю группу
export const extraServices: ExtraService[] = [
  {
    id: 'tr-airport-std',
    category: 'transfer',
    name: 'Трансфер аэропорт ↔ отель',
    description: 'Личный водитель на автомобиле бизнес-класса',
    price: 3_200,
    perPerson: true,
    destinationIds: ['paris', 'rome', 'bali', 'china', 'dubai'],
    available: null,
  },
  {
    id: 'tr-airport-olkhon',
    category: 'transfer',
    name: 'Трансфер Иркутск ↔ Ольхон',
    description: 'Микроавтобус с паромной переправой, 4 часа в пути',
    price: 4_800,
    perPerson: true,
    destinationIds: ['olkhon'],
    available: null,
  },
  {
    id: 'tr-car-rental',
    category: 'transfer',
    name: 'Аренда автомобиля',
    description: 'Класс «компакт», страховка и навигатор включены',
    price: 5_400,
    perPerson: false,
    destinationIds: ['paris', 'rome', 'bali', 'dubai'],
    available: [
      { from: '2026-11-01', to: '2027-12-31' },
    ],
  },

  {
    id: 'ex-paris-louvre',
    category: 'excursion',
    name: 'Лувр без очереди',
    description: 'Гид-искусствовед, входные билеты включены',
    price: 4_600,
    perPerson: true,
    destinationIds: ['paris'],
    available: [
      { from: '2026-11-01', to: '2027-12-31' },
    ],
    durationHours: 3,
  },
  {
    id: 'ex-paris-disneyland',
    category: 'excursion',
    name: 'Диснейленд, билет на день',
    description: 'Один парк на выбор, трансфер от отеля',
    price: 8_900,
    perPerson: true,
    destinationIds: ['paris'],
    available: [
      { from: '2027-03-01', to: '2027-12-31' },
    ],
    durationHours: 10,
    dateLabel: 'Доступно с 1 марта',
  },
  {
    id: 'ex-rome-colosseum',
    category: 'excursion',
    name: 'Колизей и Римский форум',
    description: 'Группа до 12 человек, наушники',
    price: 4_100,
    perPerson: true,
    destinationIds: ['rome'],
    available: [
      { from: '2026-11-01', to: '2027-12-31' },
    ],
    durationHours: 2.5,
  },
  {
    id: 'ex-rome-vatican',
    category: 'excursion',
    name: 'Ватиканские музеи',
    description: 'Сикстинская капелла с гидом',
    price: 5_300,
    perPerson: true,
    destinationIds: ['rome'],
    available: [
      { from: '2026-12-01', to: '2027-12-31' },
    ],
    durationHours: 3,
    dateLabel: 'Доступно с 1 декабря',
  },
  {
    id: 'ex-bali-temples',
    category: 'excursion',
    name: 'Храмы Танах Лот и Улувату',
    description: 'Закат у океана, ужин на пляже',
    price: 5_700,
    perPerson: true,
    destinationIds: ['bali'],
    available: [
      { from: '2026-11-01', to: '2027-12-31' },
    ],
    durationHours: 7,
  },
  {
    id: 'ex-bali-diving',
    category: 'excursion',
    name: 'Дайвинг у острова Менджанган',
    description: 'Два погружения с инструктором',
    price: 9_200,
    perPerson: true,
    destinationIds: ['bali'],
    available: [
      { from: '2027-04-01', to: '2027-11-30' },
    ],
    durationHours: 8,
    dateLabel: 'Сезон дайвинга с апреля',
  },
  {
    id: 'ex-olkhon-ice',
    category: 'excursion',
    name: 'Ледяные гроты Ольхона',
    description: 'Джип-тур по льду Байкала с фотографом',
    price: 6_500,
    perPerson: true,
    destinationIds: ['olkhon'],
    available: [
      { from: '2027-01-15', to: '2027-03-20' },
    ],
    durationHours: 9,
    dateLabel: 'Только с середины января по март',
  },
  {
    id: 'ex-china-wall',
    category: 'excursion',
    name: 'Великая Китайская стена',
    description: 'Участок Мутяньюй, канатная дорога и обед',
    price: 5_100,
    perPerson: true,
    destinationIds: ['china'],
    available: [
      { from: '2026-11-01', to: '2027-12-31' },
    ],
    durationHours: 6,
  },
  {
    id: 'ex-dubai-desert',
    category: 'excursion',
    name: 'Сафари в пустыне с ужином',
    description: 'Джипы, вечернее шоу и барбекю',
    price: 7_300,
    perPerson: true,
    destinationIds: ['dubai'],
    available: [
      { from: '2026-11-01', to: '2027-04-30' },
    ],
    durationHours: 6,
    dateLabel: 'Не проводится в летние месяцы',
  },
  {
    id: 'ex-dubai-burj',
    category: 'excursion',
    name: 'Burj Khalifa, смотровая площадка',
    description: '124-й этаж, гибкий вход в течение дня',
    price: 6_100,
    perPerson: true,
    destinationIds: ['dubai'],
    available: null,
    durationHours: 2,
    minGuests: 1,
  },

  {
    id: 'ins-medical',
    category: 'insurance',
    name: 'Медицинская страховка',
    description: 'Покрытие до 2 000 000 ₽, включая активный отдых',
    price: 1_900,
    perPerson: true,
    destinationIds: null,
    available: null,
  },
  {
    id: 'ins-cancel',
    category: 'insurance',
    name: 'Страховка от отмены поездки',
    description: 'Возврат до 90% стоимости при отмене',
    price: 2_600,
    perPerson: true,
    destinationIds: null,
    available: null,
  },
  {
    id: 'ins-luggage',
    category: 'insurance',
    name: 'Страхование багажа',
    description: 'Потеря и повреждение багажа, до 50 000 ₽',
    price: 950,
    perPerson: true,
    destinationIds: null,
    available: null,
  },
]

export function getExtra(id: string): ExtraService | null {
  return extraServices.find((e) => e.id === id) ?? null
}

/** все услуги по id без фильтра по направлению, для цены и восстановления из URL */
export function findExtrasByIds(ids: string[]): ExtraService[] {
  return ids.map((id) => getExtra(id)).filter((e): e is ExtraService => e !== null)
}

export function getExtrasForDestination(destinationId: DestinationId | null): ExtraService[] {
  return extraServices.filter(
    (e) => e.destinationIds === null || (destinationId !== null && e.destinationIds.includes(destinationId)),
  )
}

export const extraCategoryLabels: Record<ExtraService['category'], string> = {
  transfer: 'Трансфер',
  excursion: 'Экскурсии',
  insurance: 'Страховка',
}

export type HolidayKind = 'soon' | 'here'

export interface Holiday {
  kind: HolidayKind
  id: string
}

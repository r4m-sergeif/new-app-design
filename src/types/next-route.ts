/** A day chip of the week strip: weekday name and day of the month, e.g. [`Thu`, 12]. */
export type WeekDay = [name: string, day: number]

/** A day of the week strip with a marker for days that have routes, e.g. [`Thu`, 12, true]. */
export type MarkedWeekDay = [name: string, day: number, hasRoutes: boolean]

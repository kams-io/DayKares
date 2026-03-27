export type DaycareListItem = {
  id: string
  name: string
  description: string
  address: string
  city: string
  lat: number
  lng: number
  minAgeMonths: number
  maxAgeMonths: number
  pricePerDay: number
  type: string
  availability: string
  rating: number
  images: string[]
  distanceKm: number | null
}

export type Review = {
  author: string
  text: string
  stars: number
  date: string
}

export type DaycareDetail = {
  id: string
  name: string
  description: string
  address: string
  city: string
  lat: number
  lng: number
  minAgeMonths: number
  maxAgeMonths: number
  pricePerDay: number
  type: string
  availability: string
  rating: number
  images: string[]
  createdAt: string
  reviews: Review[]
}

export type SearchParams = {
  lat?: number
  lng?: number
  radius?: number
  maxAge?: number
  minPrice?: number
  maxPrice?: number
  type?: string
  availability?: string
  minRating?: number
  openNow?: boolean
  page?: number
  pageSize?: number
}

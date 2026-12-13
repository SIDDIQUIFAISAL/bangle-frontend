import React from 'react'
import CatalogPage from './CatalogPage'
import { menExtras } from '../data/departmentPages'
import {
  menCategories,
  menFilterOptions,
  menProducts,
  menPromo,
} from '../data/menData'

const menConfig = {
  ...menExtras,
  breadcrumb: 'Men',
  collectionTitle: 'All menswear',
  intro: 'Suits and blazers, shirts, denim, knitwear and jackets. Sizes S to XXL.',
  categories: menCategories,
  filterOptions: menFilterOptions,
  products: menProducts,
  promo: menPromo,
}

const MenPage = () => <CatalogPage config={menConfig} />

export default MenPage

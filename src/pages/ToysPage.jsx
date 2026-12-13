import React from 'react'
import CatalogPage from './CatalogPage'
import { toysExtras } from '../data/departmentPages'
import {
  toyCategories,
  toyFilterOptions,
  toyProducts,
  toyPromo,
} from '../data/toysData'

const toysConfig = {
  ...toysExtras,
  breadcrumb: 'Toys',
  collectionTitle: 'All toys',
  intro: 'Wooden toys, soft toys, building sets and board games, sorted by age from newborn to nine and up.',
  categories: toyCategories,
  filterOptions: toyFilterOptions,
  products: toyProducts,
  promo: toyPromo,
}

const ToysPage = () => <CatalogPage config={toysConfig} />

export default ToysPage

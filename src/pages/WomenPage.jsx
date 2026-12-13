import React from 'react'
import CatalogPage from './CatalogPage'
import { womenCategories, womenFilterOptions, womenProducts } from '../data/womenData'
import { womenPage } from '../data/departmentPages'

const womenConfig = {
  breadcrumb: 'Women',
  collectionTitle: 'All womenswear',
  ...womenPage,
  categories: womenCategories,
  filterOptions: womenFilterOptions,
  products: womenProducts,
}

const WomenPage = () => <CatalogPage config={womenConfig} />

export default WomenPage

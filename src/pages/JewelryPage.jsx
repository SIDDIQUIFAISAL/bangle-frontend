import React from 'react'
import CatalogPage from './CatalogPage'
import { jewelryCategories, filterOptions, jewelryProducts } from '../data/jewelryData'
import { jewelryPage } from '../data/departmentPages'

const jewelryConfig = {
  breadcrumb: 'Jewelry',
  collectionTitle: 'All jewelry',
  ...jewelryPage,
  categories: jewelryCategories,
  filterOptions,
  products: jewelryProducts,
}

const JewelryPage = () => <CatalogPage config={jewelryConfig} />

export default JewelryPage

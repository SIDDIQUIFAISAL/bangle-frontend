import React from 'react'
import CatalogPage from './CatalogPage'
import { collectionsCategories, collectionsFilterOptions, collectionsProducts } from '../data/collectionsData'
import { collectionsPage } from '../data/departmentPages'

const collectionsConfig = {
  breadcrumb: 'Collections',
  collectionTitle: 'All collections',
  ...collectionsPage,
  categories: collectionsCategories.filter((c) => !c.isGridIcon),
  filterOptions: collectionsFilterOptions,
  products: collectionsProducts,
}

const CollectionsPage = () => <CatalogPage config={collectionsConfig} />

export default CollectionsPage

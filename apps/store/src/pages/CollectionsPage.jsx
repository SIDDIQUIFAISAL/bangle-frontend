import CatalogPage from './CatalogPage'
import { collectionsFilterOptions } from '../data/collectionsData'
import { collectionsPage } from '../data/departmentPages'
import { DEPARTMENT } from '../services/catalog'

const collectionsConfig = {
  department: DEPARTMENT.collections,
  breadcrumb: 'Collections',
  collectionTitle: 'All collections',
  ...collectionsPage,
  filterOptions: collectionsFilterOptions,
}

const CollectionsPage = () => <CatalogPage config={collectionsConfig} />

export default CollectionsPage

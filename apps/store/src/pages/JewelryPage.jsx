import CatalogPage from './CatalogPage'
import { filterOptions } from '../data/jewelryData'
import { jewelryPage } from '../data/departmentPages'
import { DEPARTMENT } from '../services/catalog'

const jewelryConfig = {
  department: DEPARTMENT.jewelry,
  breadcrumb: 'Jewelry',
  collectionTitle: 'All jewelry',
  ...jewelryPage,
  filterOptions,
}

const JewelryPage = () => <CatalogPage config={jewelryConfig} />

export default JewelryPage

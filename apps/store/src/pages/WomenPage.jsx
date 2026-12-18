import CatalogPage from './CatalogPage'
import { womenFilterOptions } from '../data/womenData'
import { womenPage } from '../data/departmentPages'
import { DEPARTMENT } from '../services/catalog'

const womenConfig = {
  department: DEPARTMENT.women,
  breadcrumb: 'Women',
  collectionTitle: 'All womenswear',
  ...womenPage,
  filterOptions: womenFilterOptions,
}

const WomenPage = () => <CatalogPage config={womenConfig} />

export default WomenPage

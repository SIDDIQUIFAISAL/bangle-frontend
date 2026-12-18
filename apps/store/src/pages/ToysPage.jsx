import CatalogPage from './CatalogPage'
import { toysExtras } from '../data/departmentPages'
import { toyFilterOptions, toyPromo } from '../data/toysData'
import { DEPARTMENT } from '../services/catalog'

const toysConfig = {
  ...toysExtras,
  department: DEPARTMENT.toys,
  breadcrumb: 'Toys',
  collectionTitle: 'All toys',
  filterOptions: toyFilterOptions,
  promo: toyPromo,
}

const ToysPage = () => <CatalogPage config={toysConfig} />

export default ToysPage

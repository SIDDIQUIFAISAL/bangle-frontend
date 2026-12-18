import CatalogPage from './CatalogPage'
import { menExtras } from '../data/departmentPages'
import { menFilterOptions, menPromo } from '../data/menData'
import { DEPARTMENT } from '../services/catalog'

const menConfig = {
  ...menExtras,
  department: DEPARTMENT.men,
  breadcrumb: 'Men',
  collectionTitle: 'All menswear',
  filterOptions: menFilterOptions,
  promo: menPromo,
}

const MenPage = () => <CatalogPage config={menConfig} />

export default MenPage
